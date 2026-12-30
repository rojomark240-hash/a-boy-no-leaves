const {chromium}=require('playwright');const fs=require('fs');const cp=require('child_process');
const [mode,W,H,fps,a,b,out]=process.argv.slice(2);
(async()=>{const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:+W,height:+H}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.setContent(`<body style="margin:0"><script>window.W=${W};window.H=${H};window.VD=${fs.existsSync('voice.json')?fs.readFileSync('voice.json','utf8'):'null'}</script></body>`);await pg.addScriptTag({content:fs.readFileSync('bundle.js','utf8')});
 if(errs.length){console.log(errs);process.exit(1)}
 const total=await pg.evaluate(()=>window.TOTAL),beats=await pg.evaluate(()=>window.BEATS);fs.writeFileSync('beats.json',JSON.stringify(beats));
 const shot=async T=>Buffer.from((await pg.evaluate(T=>window.renderFrame(T),T)).split(',')[1],'base64');
 const t0=Date.now();
 if(mode==='stills'){fs.mkdirSync('st',{recursive:true});for(const s of beats){let k=0;for(const f of a.split(',')){await fs.promises.writeFile(`st/${String(s.i).padStart(2,'0')}${k++||''}.jpg`,await shot(s.start+s.dur*+f))}}}
 else if(mode==='frames'){const D=process.env.F||'f';fs.mkdirSync(D,{recursive:true});const n=Math.ceil(total*+fps);let f=0,done=0;
  for(;f<n;f++){const p=`${D}/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(p))continue;if(Date.now()-t0>272000)break;fs.writeFileSync(p,await shot(f/+fps));done++}
  console.log('rendered',done,'next',f,'of',n)}
 else{const n=Math.ceil(total*+fps),from=+a,to=Math.min(n,+b);const ff=cp.spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
  for(let f=from;f<to;f++){const buf=await shot(f/+fps);if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('frames',from,to,'of',n)}
 console.log('total',total.toFixed(1),'sec',((Date.now()-t0)/1000).toFixed(1),errs.slice(0,5));await br.close()})();
