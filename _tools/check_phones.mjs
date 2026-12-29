// Test the shipped generator, metadata, output cameras and graph join together.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const desk=process.argv[2]?pathToFileURL(resolve(process.argv[2],'assets/sage/desk')+'/'):new URL('../assets/sage/desk/',import.meta.url)
const {layouts,phoneDrawing}=await import(new URL('phone-geometry.js',desk))
const {profiles,refs}=await import(new URL('item-evidence.js',desk))
const {items,documents}=profiles['electronics-phone/root']
const sizes={
 'iphone-18-pro':[71.9,150,8.75,3],'galaxy-s26':[71.7,149.6,7.2,3],'galaxy-s26-ultra':[78.1,163.6,7.9,4],
 'iphone-duo':[164.6,117.8,5.2,2],'galaxy-z-flip8':[75.4,166.9,6.1,2],'galaxy-z-fold8':[161.4,123.9,4.5,2],
 'iphone-16':[71.6,147.6,7.8,2],'iphone-16-plus':[77.8,160.9,7.8,2],'iphone-16-pro':[71.5,149.6,8.25,3],
 'galaxy-s25':[70.5,146.9,7.2,3],'galaxy-s25-plus':[75.8,158.4,7.3,3],'galaxy-s25-ultra':[77.6,162.8,8.2,4]
}
assert.deepEqual(Object.keys(layouts).sort(),items.map(m=>m.id).sort())
const thumbs=new Set(),cells=new Set(),guides=new Set()
for(const {id,name} of items){
 const layout=layouts[id]
 assert.deepEqual([...layout.size.slice(0,3),layout.lenses.length],sizes[id])
 const [guide]=documents.filter(d=>d.variant===id&&d.scope==='structure')
 assert.ok(guide.source.includes(name))
 guides.add(refs[guide.ref])
 if(layout.hinge){
  const horizontal=id==='galaxy-z-flip8'
  assert.equal(layout.hinge,horizontal?'horizontal':'vertical')
  const axis=horizontal?1:0,mid=layout.size[axis]/2
  const [first,second]=layout.cells
  assert.ok(first[axis+2]<mid&&second[axis]>mid)
  assert.equal(layout.usb,[123.4,37.7,41][['iphone-duo','galaxy-z-flip8','galaxy-z-fold8'].indexOf(id)])
  assert.equal(layout.lenses[0][0]===layout.lenses[1][0],id==='galaxy-z-fold8')
  assert.match(layout.labelsByKey['L0-1'],/힌지/)
 }
 const art=phoneDrawing(id)
 assert.equal(art.variant,id)
 assert.ok(art.alignedOrbit)
 // The one-piece body hides the inside, so it turns clear together with the glass.
 assert.deepEqual(art.skinKeys,id==='iphone-18-pro'?['L0-0','L0-1']:['L0-0'])
 assert.equal(!!art.hinge,!!layout.hinge)
 if(art.hinge){
  const {axis,mid,span,splitLeaves}=art.hinge
  assert.equal(axis,id==='galaxy-z-flip8'?1:0)
  assert.equal(mid,layout.size[axis]/2)
  assert.equal(span,layout.size[1-axis])
  const keys=[new Set(),new Set()]
  for(const row of art.solidRows){
   const halves=splitLeaves(row,art.hinge)
   for(const [side,[key,offset,...faces]] of halves.entries()){
    assert.equal(key,row[0])
    assert.deepEqual(offset,row[1])
    if(faces.length)keys[side].add(key)
    for(const [kind,paint,...points] of faces){
     const start=kind==='l'?1:0
     assert.ok(points.length>=(start?7:9)&&points.every(Number.isFinite))
     for(let i=start+axis;i<points.length;i+=3){
      assert.ok((points[i]-mid)*(side?1:-1)>=-1e-7,id+' crosses the hinge')
     }
    }
   }
  }
  for(const half of keys)for(const key of ['L0-0','L0-1','L1-2','L2-0','L2-1'])assert.ok(half.has(key),id+' '+key)
 }
 const [open,seated]=art.frames
 assert.deepEqual(new Set(seated.map(r=>r[0])),new Set(['L0-0','L0-1','L1-0','L1-1','L1-2','L1-3','L2-0','L2-1']))
 assert.equal(open.length,art.shapes.length)
 assert.equal(open.length,art.solidRows.length)
 for(const [i,[key,[x,y,z],...geometry]] of art.solidRows.entries()){
  assert.deepEqual(seated[i].slice(0,4),[key,i,0,0])
  assert.deepEqual(open[i].slice(0,2),[key,i])
  assert.ok(open[i].slice(2).every(Number.isFinite))
  assert.ok(Math.abs((x-y)*Math.SQRT1_2-open[i][2])<.001)
  assert.ok(Math.abs((x+y-2*z)/Math.sqrt(6)-open[i][3])<.001)
  assert.ok(art.shapes[i]&&!/NaN|undefined|Infinity/.test(art.shapes[i]))
  for(const [type,color,...xyz] of geometry){
   assert.match(color,/^#[a-f0-9]{6}$/i)
   assert.equal(xyz.length%3,type==='l'?1:0)
   assert.ok(xyz.every(Number.isFinite))
  }
 }
 // One battery per handset, whose lead may be a piece of its own.
 cells.add(art.solidRows.flatMap(([key],i)=>key==='L1-2'?[art.shapes[i]]:[]).join(''))
 const thumb=readFileSync(new URL('../phones/'+id+'.webp',desk))
 assert.equal(thumb.toString('ascii',8,12),'WEBP')
 thumbs.add(thumb.toString('base64'))
}
for(const unique of [thumbs,cells,guides])assert.equal(unique.size,items.length)
console.log('Handsets verified: '+items.length+' layouts, service references and thumbnails')
