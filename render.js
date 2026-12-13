// usage: node render.js <shard> <shards> [fps=30] [workers=2]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const shard=+process.argv[2]||0,shards=+process.argv[3]||1,fps=+(process.argv[4]||30),W=+(process.argv[5]||2);
const DUR=728.03,total=Math.round(DUR*fps),per=Math.ceil(total/shards),f0=shard*per,f1=Math.min(total,f0+per);
const out=path.join('frames',String(shard));fs.mkdirSync(out,{recursive:true});
const html='<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}</style></head><body>'+fs.readFileSync('index.html','utf8')+'</body></html>';
fs.writeFileSync('_render.html',html);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
let next=f0,done=0;const t0=Date.now();
async function worker(){const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});
 p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.goto('file://'+process.cwd()+'/_render.html?render=1');await p.waitForFunction('window.READY===true',null,{timeout:120000});
 while(true){const f=next++;if(f>=f1)break;
  await p.evaluate(t=>render(t),f/fps);
  await p.screenshot({path:path.join(out,String(f-f0).padStart(6,'0')+'.jpg'),type:'jpeg',quality:93});
  if(++done%200===0)console.log(`shard ${shard}: ${done}/${f1-f0} frames, ${((Date.now()-t0)/1000).toFixed(0)}s`)}
 await p.close()}
await Promise.all(Array.from({length:W},worker));
console.log(`shard ${shard} done ${f1-f0} frames in ${((Date.now()-t0)/1000).toFixed(0)}s`);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
