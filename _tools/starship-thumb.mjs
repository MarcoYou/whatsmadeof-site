// The card of Starship: the ship and the booster stand apart, one above the other, and lean like the other products.
// The front points down to the left, as the car and the LNG carrier do: all cards look at a product from above.
// It draws the solid exterior of the turning view, so both stages keep their true proportions and share one scale.
// node _tools/starship-thumb.mjs            writes assets/sage/supply/thumbs/space-starship.webp
import {createReadStream,existsSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {createRequire} from 'node:module'
import {extname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=resolve(fileURLToPath(new URL('..',import.meta.url)))
const out=process.argv[2]||join(root,'assets/sage/supply/thumbs/space-starship.webp')
const kinds={'.js':'text/javascript','.html':'text/html'}
const server=createServer((q,r)=>{
 const path=join(root,decodeURIComponent(new URL(q.url,'http://x').pathname))
 if(q.url==='/blank.html'){r.setHeader('content-type','text/html');return r.end('<!doctype html><title>blank</title>')}
 if(!path.startsWith(root)||!existsSync(path)){r.statusCode=404;return r.end()}
 r.setHeader('content-type',kinds[extname(path)]||'application/octet-stream')
 createReadStream(path).pipe(r)
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 await page.goto(`http://127.0.0.1:${server.address().port}/blank.html`)
 const data=await page.evaluate(async({joint,turn,apart,ahead})=>{
  await import('/vendor/three-r147.js')
  const T=globalThis.THREE
  const {partMesh}=await import('/assets/sage/desk/solid-mesh.js')
  const {starshipOrbit}=await import('/assets/sage/desk/starship-orbit.js')
  const rows=[],{material}=await starshipOrbit(T,rows,document.createElement('div'),()=>({}))
  // The stage lies on its side: the bright side of the standing drawing would come to lie below.
  if(!material.fragmentShader.includes('float t=N.x'))throw Error('The shading of the turning view has changed')
  material.fragmentShader=material.fragmentShader.replace('float t=N.x','float t=-N.x')
  const [key,offset,...shapes]=rows.find(r=>r[0]==='ref')
  // The hull of the ship reaches down into the ring of the booster. Its upper end tells whose it is, and it ends at the joint.
  const heights=([kind,,...v])=>kind==='p'||kind==='l'?v.slice(kind==='l'?1:0).filter((_,i)=>i%3===2):[v[2]]
  const ofShip=q=>Math.max(...heights(q))>joint+1||Math.min(...heights(q))>=joint
  const ended=([kind,paint,...v])=>{
   const at=kind==='l'?1:0
   return [kind,paint,...v.map((n,i)=>(kind==='p'||kind==='l')&&i>=at&&(i-at)%3===2?Math.max(n,joint):n)]
  }
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  const S=2600,span=290
  renderer.setSize(S,S)
  renderer.outputEncoding=T.sRGBEncoding
  // The same camera as the first view of the turning drawing.
  const view=new T.Vector3(-1,1,1).normalize()
  function stage(list){
   const mesh=partMesh(T,[key,offset,...list],material),scene=new T.Scene()
   scene.add(mesh)
   const middle=new T.Box3().setFromObject(mesh).getCenter(new T.Vector3())
   const camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,1,3000)
   camera.up.set(0,0,1)
   camera.position.copy(middle).addScaledVector(view,1200)
   camera.lookAt(middle)
   renderer.render(scene,camera)
   const copy=document.createElement('canvas')
   copy.width=copy.height=S
   copy.getContext('2d').drawImage(renderer.domElement,0,0)
   return copy
  }
  const ship=stage(shapes.filter(ofShip).map(ended)),booster=stage(shapes.filter(q=>!ofShip(q)))
  const sheet=document.createElement('canvas'),W=sheet.width=S*2,H=sheet.height=S*2,pen=sheet.getContext('2d',{willReadFrequently:true})
  const lay=(art,across,along)=>{
   pen.save();pen.translate(W/2,H/2);pen.rotate(turn*Math.PI/180)
   pen.drawImage(art,across*S/span-S/2,-along*S/span-S/2);pen.restore()
  }
  lay(ship,apart/2,ahead/2);lay(booster,-apart/2,-ahead/2)
  const px=pen.getImageData(0,0,W,H).data
  let l=W,t=H,r=0,b=0
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(px[(y*W+x)*4+3]>8){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}
  const w=r-l+1,h=b-t+1
  if(!(w>9&&h>9))throw Error('Empty product preview')
  // two steps down keep the thin lines clean
  let from=sheet,box=[l,t,w,h]
  for(const size of [1600,800]){
   const k=size/Math.max(w,h),c=document.createElement('canvas')
   c.width=Math.round(w*k);c.height=Math.round(h*k)
   const g=c.getContext('2d');g.imageSmoothingQuality='high'
   g.drawImage(from,...box,0,0,c.width,c.height)
   from=c;box=[0,0,c.width,c.height]
  }
  return from.toDataURL('image/webp',.94).split(',')[1]
 },{joint:174.8,turn:-120,apart:38,ahead:22})
 writeFileSync(out,Buffer.from(data,'base64'))
 console.log('Built',out)
}finally{await browser.close();server.close()}
