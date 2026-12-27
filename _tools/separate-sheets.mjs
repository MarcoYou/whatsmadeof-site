// A membrane and its support are separate leaves within one installation step.
// Keep the layer normal in the 3D model consistent with the drawing's vertical axis.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
for(const slug of ['lng-invar','lng-sus304l']){
 const file=kind=>new URL('../assets/sage/'+kind+'/'+slug+'.json',import.meta.url)
 function read(type){
  const data=JSON.parse(readFileSync(file(type)))
  return data.gzip?JSON.parse(gunzipSync(Buffer.from(data.gzip,'base64'))):data
 }
 function save(type,data){
  const gzip=gzipSync(JSON.stringify(data),{level:9}).toString('base64')
  writeFileSync(file(type),JSON.stringify({gzip}))
 }
 const art=read('models'),mesh=read('solids')
 const rise=238
 art.frames[0]=art.frames[1].map(row=>{
  const r=[...row]
  if(r[0]==='L0-1')r[3]-=rise
  return r
 })
 mesh.find(([k])=>k==='L0-1')[1]=[0,0,rise]
 save('models',art)
 save('solids',mesh)
}
