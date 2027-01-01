// In _build run npm install and npm run build. Keep previous fingerprinted
// assets available for pages cached by browsers during a deployment.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {transformSync}=require('esbuild');
process.chdir(path.resolve(__dirname,'..'));
const css=require('./styles.json');
const read=p=>fs.readFileSync(p,'utf8');
const out='assets/fast';
fs.mkdirSync(out,{recursive:true});
function emit(name,loader,source){
  const result=transformSync(source,{loader,minify:true,charset:'utf8',legalComments:'inline',target:['chrome98','safari15.4','firefox99']});
  if(result.warnings.length)throw Error(JSON.stringify(result.warnings));
  const hash=crypto.createHash('sha256').update(result.code).digest('hex').slice(0,12);
  const file=out+'/'+name+'.'+hash+'.'+loader;
  fs.writeFileSync(file,result.code);
  return '/'+file;
}
const lab=emit('bench','js',read('assets/lab.js'));
const bundles=new Map();
function links(group){
  if(bundles.has(group))return bundles.get(group);
  const style=emit(group,'css',css[group].map(item=>typeof item==='string'?read(item):item.css).join('\n'));
  const main=group==='home', journal=group==='journal', commerce=group==='commerce';
  const js=commerce?['commerce','atlas']:journal?['../journal/journal','field','atlas']:['theme','edition','field','atlas'];
  js.push('interface','navigation');
  if(main)js.push('lab-loader');
  const code=js.map(k=>{
    let src=read('assets/'+k+'.js');
    // Static pages use only the still wave. Do not ship the hero's 3D
    // controls, animation, and orbit code to every research article.
    if(k==='field'&&!main){
      const a=src.indexOf('function orbit('),b=src.indexOf('// The field is generative'),c=src.indexOf('const stage=hero.');
      if(a<0||b<=a||c<=b)throw Error('Review the field split before rebuilding');
      src=src.slice(0,a)+src.slice(b,c)+'\n})();';
    }
    return src.replace('__LAB_SOURCE__',lab);
  }).join('\n;\n');
  const mainJs=emit(main?'home':journal?'journal':commerce?'commerce':'reading','js',code);
  // Keep the independently deployed, versioned account/navigation bridge.
  let tags='<link rel="stylesheet" href="'+style+'"><script defer src="'+mainJs+'"></script><script defer src="/assets/interface.js?bridge=site1"></script>';
  if(journal)tags+='<link rel="preload" href="./posts.json" as="fetch" crossorigin>';
  bundles.set(group,tags);
  return tags;
}
let count=0;
function visit(folder){
  for(const dirent of fs.readdirSync(folder,{withFileTypes:true})){
    if(/^[._]/.test(dirent.name)||dirent.name==='node_modules'||dirent.name==='assets')continue;
    const file=path.join(folder,dirent.name);
    if(dirent.isDirectory()){visit(file);continue}
    if(!file.endsWith('.html'))continue;
    const html=read(file).replace(/(<!--bundle:(\w+)-->)[\s\S]*?(<!--\/bundle-->)/,(_,a,group,b)=>{count++;return a+links(group)+b});
    fs.writeFileSync(file,html);
  }
}
visit('.');
console.log('Built',count,'pages in',bundles.size,'layouts');
