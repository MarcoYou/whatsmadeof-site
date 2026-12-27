// Surface detail for the existing SOCAMM2 projection. Positions, layer counts,
// pad counts and the cut corner come from data/pages/socamm/draw.js.
// The silicon finish is illustrative. It is not a mask or a wiring diagram.
const round = x => +x.toFixed(3)
const row = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('')
const project = (x, y, z) => [round((x-y)*Math.sqrt(3)/2+309), round(600+(x+y)/2-z)]
const iso = (x,y,z) => 'matrix(.8660254 .5 -.8660254 .5 '+project(x,y,z).join(' ')+')'
const paint = name => 'url(#scmem-'+name+')'
const use = (name, tr) => '<use href="#scmem-'+name+'" transform="'+tr+'"/>'
const group = (name, content) => '<g id="scmem-'+name+'">'+content+'</g>'
const ramp = (name, colours, end = 'x2="1" y2=".28"') =>
  '<linearGradient id="scmem-'+name+'" '+end+'>'+colours.map(([at,c,o=1])=>'<stop offset="'+at+'" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>'
const path = (d,c,w,o=1) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`
const rect = (x,y,w,h,fill,o=1,r=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" fill-opacity="${o}"/>`
const bead = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const shine = 'x1=".15" y1=".02" x2=".91" y2=".87"'
const bases = [32,100,196.4,266.4]
const materials = () =>
  ramp('passivation',[[0,'#50687d'],[.22,'#8392a4'],[.45,'#495a70'],[.68,'#6a758d'],[1,'#394758']],shine)+
  ramp('wafer',[[0,'#40576a'],[.23,'#637a8d'],[.55,'#526279'],[.9,'#344455'],[1,'#32465a']],shine)+
  ramp('glaze',[[0,'#afeaf0',.16],[.23,'#fff5d2',.27],[.37,'#f5e3ed',.18],[.6,'#b999d2',.01],[.78,'#97caca',.14],[1,'#546c89',.12]],'x1=".2" y1=".03" x2=".62" y2=".99"')+
  ramp('board-edge',[[0,'#8e6726'],[.17,'#c7a257'],[.48,'#ae843c'],[.74,'#cbac65'],[1,'#8a672f']],
    'gradientUnits="userSpaceOnUse" x1="262" x2="589" y1="628" y2="782"')+
  ramp('plating',[[0,'#af772a'],[.26,'#f5cf71'],[.5,'#fff2ae'],[.68,'#e8ba57'],[1,'#a07027']],shine)+
  ramp('solder-mask',[[0,'#366e53'],[.41,'#408466'],[.85,'#276246'],[1,'#215540']],shine)+
  ramp('die-attach',[[0,'#56816c'],[.43,'#3c745b'],[1,'#285e48']],shine)+
  ramp('mold',[[0,'#4b4f56'],[.39,'#393c41'],[.62,'#32353b'],[.88,'#303338'],[1,'#292b30']],shine)+
  ramp('dimple',[[0,'#171a20'],[.56,'#2c3035'],[1,'#7c8083']], 'x2=".35" y2=".8"')+
  ramp('chip-west',[[0,'#292b2f'],[.1,'#41454b'],[.78,'#32353a'],[1,'#292c31']],'x2="1" y2="0"')+
  ramp('chip-east',[[0,'#1f2328'],[.52,'#26292d'],[1,'#2d3035']],'x2="1" y2="0"')+
  ramp('tin',[[0,'#adb7bd'],[.34,'#f5f6f3'],[.64,'#b6bbbd'],[1,'#d6dcdd']])+
  ramp('laser',[[0,'#b6b5ab'],[.5,'#ccc9bf'],[1,'#a5a69e']])+
  // Fine stipple for mineral-filled black encapsulant. Use one local tile
  // instead of a full-size raster or a noise filter on every part.
  '<pattern id="scmem-grain" patternUnits="userSpaceOnUse" width="5.7" height="5.1">'+
    row(3,j=>path(row(40,i=>{
      const n=1+i+j*43
      return 'M'+round((n*2.3787+n*n*.136)%5.7)+' '+round((n*1.523+n*n*.717)%5.1)+'h.03'
    }),j===1?'#02050c':'#d3d1c4',[.14,.18,.23][j],[.14,.24,.08][j]))+'</pattern>'

// Follow the four-by-two fields and the twelve peripheral pads already
// drawn on the top die. Fine lines are material shading within each field.
function die(width, pads) {
  const left=pads?2.65:.86, step=(width-left-.72)/4
  const fields=row(8,i=>{
    const x=round(left+i%4*step), y=i<4?1.15:20.05, w=round(step-.52), h=17.2
    const ruled=row(19,j=>'M'+round(x+.32)+' '+round(y+.5+j*.89)+'h'+round(w-.65))
    return rect(x,y,w,h,paint('wafer'))+
      rect(x,y,w,h,['#859ca5','#576693','#9f8bb0','#8f9d9a'][i%4],.12)+
      path(ruled,'#b8cee0',.11,.34)+
      path(`M${x} ${y+h}v-${h}h${w}`,'#c9d8dd',.135,.64)+
      path(`M${x} ${y+h}h${w}v-${h}`,'#24384a',.19,.73)+
      path(`M${x} ${round(y+8.6)}h${w}`,'#283c53',.25,.68)
  })
  const edges=`M.55 37.85V.55H${width-.55}V37.85Z`
  return rect(.13,.13,width-.26,38.14,paint('passivation'))+
    path(edges,'#273a46',.55)+path(edges,'#c8c5b0',.18,.9)+
    fields+path(`M${left} 18.94H${width-1.4}M${left} 19.43H${width-1.4}`,'#c8ced8',.14,.94)+
    rect(.48,.48,width-.96,37.44,paint('glaze'))+
    (pads?row(12,i=>{
      const y=round(2.4+i*3)
      return rect(.58,y,1.47,1.62,'#614e33')+rect(.68,round(y+.09),1.27,1.4,paint('plating'))
    }):'')
}

function substrate() {
  // Both gold edge rows share the existing 24-pad pitch. Keep the central
  // die-attach field and the nine existing short exposed fingers on the right.
  return rect(-1,-1,62,51.6,paint('solder-mask'))+
    path('M.56 49.04V.56H59.44V49.04Z','#a8bca3',.19,.65)+
    rect(6,5,44,39.6,paint('die-attach'))+rect(6,5,44,39.6,paint('grain'),.34)+
    path('M6 44.6V5H50V44.6Z','#234532',.33,.9)+
    path('M6.3 44.25V5.33H49.67V44.25Z','#a5b598',.18,.7)+
    path(row(9,i=>'M56.4 '+(4+i*5)+'H'+(51-i%3*.36)),'#98b7a3',.36,.78)+
    row(2,j=>row(24,i=>{
      const x=j?56.6:1.4,y=round(2.2+i*1.9)
      return rect(round(x-.14),round(y-.17),2.28,1.24,'#234233',.94,.12)+
        rect(x,y,2,.9,paint('plating'),1,.085)
    }))
}

// In the original projection the top of each mold crosses multiple
// fragments. A shared pattern in the projected plane keeps them aligned.
function shell(cut) {
  const outline=cut?'M.53 .53H59.47V21.47H26.47V49.07H.53Z':'M.53 .53H59.47V49.07H.53Z'
  const highlights=cut?'M.88 48.72V.88H59.12M26.12 48.72V21.12H59.12':'M.88 48.72V.88H59.12'
  return rect(-1,-1,62,51.6,paint('mold'))+rect(0,0,60,49.6,paint('grain'))+
    path(outline,'#25282c',.35,.93)+path(highlights,'#b0b0ac',.24,.39)+
    bead(4,4,1.4,'#707273')+bead(3.92,3.89,1.32,paint('dimple'))+
    (cut?'':'<text x="30" y="26.1" font-family="Arial, sans-serif" font-size="4.9" letter-spacing=".18" font-weight="600" text-anchor="middle" fill="'+paint('laser')+'">LPDDR5X</text>')
}
function capSurfaces() {
  let markup=group('case',shell(false))+group('corner',shell(true))
  for(const [frame,ids] of [[0,[24,26,34,39]],[1,[95,98,102,120]]]) {
    ids.forEach((id,i)=>{
      const tr=iso(bases[i],3.4,frame?13.7:21)
      markup+='<pattern id="scmem-emc'+id+'" patternUnits="userSpaceOnUse" width="63" height="53" patternTransform="'+tr+'">'+use(frame&&i===3?'corner':'case','translate(0 0)')+'</pattern>'
    })
  }
  return markup
}

// Original routing. The exporter split each projected bond into many
// fragments for depth sorting. Bend each slice of the same arc, without
// changing its pad, the count of wires or its place in the drawing order.
function bondSegments(){
  const pieces=[]
  for(const x of bases)for(let j=0;j<6;j++){
    const y=3.4+9+j*6.3, pin=k=>project(x+47+(7-k)*1.25-.6,y,11.6+k*2.35+2.1)
    for(let k=7;k>=0;k--){
      const a=pin(k), b=k?project(x+47+(7-k)*1.25+.9,y,11.6+k*2.35+1.4):project(x+56.6,y,12.5)
      const c=k?pin(k-1):project(x+57.6,y,10.4)
      const ctrl=[a[0]+(k?1.85:2.6),a[1]-(k?.48:.63)]
      for(const [start,end,t0] of [[a,b,0],[b,c,.5]]){
        const dx=end[0]-start[0],dy=end[1]-start[1],l2=dx*dx+dy*dy
        pieces.push({start,dx,dy,l2,a,c,ctrl,t0})
      }
    }
  }
  return pieces
}
function curve(d,segments){
  const xy=(p)=>p.map(round).join(' ')
  return d.replace(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g,(match,x,y,u,v)=>{
    let best=.03, selected
    for(const s of segments){
      const X=s.start[0], Y=s.start[1]
      if(Math.abs(X-x)>4||Math.abs(Y-y)>4)continue
      const distance=(x,y)=>{
        const f=Math.max(0,Math.min(1,((x-X)*s.dx+(y-Y)*s.dy)/s.l2))
        return [f*.5+s.t0,(X+f*s.dx-x)**2+(Y+f*s.dy-y)**2]
      }
      const [t,f]=distance(+x,+y), [w,g]=distance(+u,+v)
      if(f+g<best){best=f+g;selected=[s,t,w]}
    }
    if(!selected)return match
    const [{a,c,ctrl},t,w]=selected
    const at=q=>a.map((v,i)=>(1-q)**2*v+2*(1-q)*q*ctrl[i]+q*q*c[i])
    const p=at(t),end=at(w),mid=at((t+w)/2).map((v,i)=>2*v-(p[i]+end[i])/2)
    return 'M'+xy(p)+'Q'+xy(mid)+' '+xy(end)
  })
}
function wire(s,closed,segments){
  const d=s.match(/d="([^"]+)"/)[1],line=closed?d:curve(d,segments)
  const outline=path(line,'#2c2528',closed?.72:1.09,.85)
  const body=path(line,'#bf7033',closed?.46:.76)
  const shine=path(line,'#ffd68c',closed?.2:.32,.97)
  return outline+body+'<g transform="translate(-.096 -.067)">'+shine+'</g>'
}

// Keep each field as a few paths, including all 21 by 15 sphere centres.
// Offset reflections within their original silhouettes.
function solder(s,closed) {
  const [base,dome,point]=s.split('/>')
  const sheen=dome.replace('#abafb3','#c5cbd0')
    .replace(/stroke-width="[^"]+"/,'stroke-width="'+(closed?'1.53':'1.63')+'"')
  return base.replace('stroke-opacity="0.5"','stroke-opacity=".7"')+'/>'+
    dome.replace('#abafb3','#75808a')+'/>'+
    '<g transform="translate(-.12 -.14)">'+sheen+'/></g>'+
    point.replace('#fafafb','#fffefa')+'/>'
}
function controls(s,key){
  s=s.replace(/#(?:2b2d31|282a2e)/g,paint('chip-west')).replace(/#(?:25262a|222327)/g,paint('chip-east'))
    .replaceAll('#d7dade',paint('tin')).replaceAll('stroke-width="0.9"','stroke-width=".44"')
    .replaceAll('stroke-width="0.7"','stroke-width=".29"').replaceAll('stroke-width="0.5"','stroke-width=".19"')
    .replaceAll('stroke-width="0.8"','stroke-width=".21"')
  const spd=key==='L5-3'
  const mark=spd?'#323439':'#36383d'
  if(!s.includes('fill="'+mark+'"'))return s
  const dims=spd?[12.8,8.4]:[13.2,12.4]
  const [w,h]=dims
  const xy=s.match(new RegExp('<polygon points="([0-9.]+),([0-9.]+) [^"]*" fill="'+mark+'"'))
  if(!xy)return s
  const rim='M.38 .38H'+(w-.38)+'V'+(h-.38)+'H.38Z'
  return s+
    '<g transform="matrix(.8660254 .5 -.8660254 .5 '+xy[1]+' '+xy[2]+')">'+
    rect(.1,.1,w-.2,h-.2,paint('mold'))+'<g transform="scale(.5)">'+rect(.3,.3,w*2-.6,h*2-.6,paint('grain'),.53)+'</g>'+
    path(rim,'#898c8b',.112,.69)+bead(1.85,1.85,.9,'#939393')+bead(1.8,1.77,.86,paint('dimple'))+
    '<text x="'+(w*.53)+'" y="'+round(h*.59)+'" font-family="Arial, sans-serif" font-size="1.88" letter-spacing=".12" font-weight="600" fill="#b6b5ac" text-anchor="middle">'+(spd?'SPD':'PMIC')+'</text></g>'
}
function lamination(s,closed,i) {
  const t=s.replaceAll('#336c4e','#316149').replaceAll('#2b5b42','#1c4837')
  if(closed)return t.replaceAll('#e7c05e',paint('plating'))
  // One continuous solder-mask finish across independently sliced facets.
  const plane=t.replace(/#(?:3a865e|e7c05e)|url\(#u(?:57|61|73|81)\)/g,paint('bga'+i))
  if(!t.includes('fill="url('))return plane
  const rim=z=>{
    const edge=[[0,49.6],[60,49.6],[60,0]].map(([x,y])=>project(bases[i]+x,y+3.4,z))
    return 'M'+edge.map(p=>p.join(' ')).join('L')
  }
  return plane+path(rim(36.98),'#163c31',1.11)+
    path(rim(37.28),'#b49366',.24,.78)+path(rim(36.6),'#b49366',.23,.64)
}
const edgeInks={'#8d929d':'#718294','#777b85':'#495b70','#7c818d':'#63738b','#696d77':'#3d4b60'}
export function enhanceSocamm(model) {
  if(model.defs.includes('scmem-'))return model
  const opened=model.frames[0],closed=model.frames[1]
  const ids=(rows,k)=>rows.filter(r=>r[0]===k).map(r=>r[1])
  const dieTops=ids(opened,'L7-0').filter(i=>model.shapes[i].includes('#e9ecf2'))
  const basesTop=ids(opened,'L6-1').filter(i=>/fill="url\(#u(?:57|61|73|81)\)"/.test(model.shapes[i]))
  if(dieTops.length!==4||basesTop.length!==4||!model.defs.includes('id="u120"'))throw Error('Unexpected SOCAMM2 geometry')
  model.defs+=materials()+group('die',die(43,true))+group('die-closed',die(51,false))+
    group('etched',die(24.25,false))+group('sub',substrate())+capSurfaces()+
    row(4,i=>'<pattern id="scmem-bga'+i+'" patternUnits="userSpaceOnUse" width="63" height="53" patternTransform="'+iso(bases[i],3.4,38.5)+'">'+use('sub','translate(0 0)')+'</pattern>')
  const segments=bondSegments()
  for(const rows of [opened,closed]){
    const assembled=rows===closed
    for(const [key,index]of rows){
      let s=model.shapes[index]
      if(key==='L7-0'){
        s=s.replace(/#(?:8d929d|777b85|7c818d|696d77)/g,c=>edgeInks[c])
        if(!assembled)s=s.replaceAll('stroke-width="0.8"','stroke-width=".4"')
        const i=dieTops.indexOf(index)
        if(i>=0)s+=use('die',iso(bases[i]+12.75,9,48.85))
        if(assembled){
          const k=[94,97,101].findIndex(id=>s.includes('fill="url(#u'+id+')"'))
          if(k>=0)s+=use('die-closed',iso(bases[k]+4,9,13.3))
          if(s.includes('fill="url(#u111)"'))s+=use('die',iso(bases[3]+4,9,12.55))
          if(s.includes('fill="url(#u119)"'))s+=use('etched',iso(bases[3]+12.75,9,13.47))
        }
      }else if(key==='L7-1')s=wire(s,assembled,segments)
      else if(key==='L8-0'){
        // Replace the two bars on the old drawing with the package family.
        // There is no inferred vendor, capacity or serial number here.
        s=s.replace(/<(?:polygon|path) [^>]*fill="#(?:4c4f56|777b84)"[^>]*\/>/g,'')
        s=s.replace(/url\(#u(24|26|34|39|95|98|102|120)\)/g,(_,n)=>paint('emc'+n))
        s=s.replaceAll('stroke-width="0.8"','stroke-width=".46"')
      }else if(key==='L4-0')s=s.replaceAll('#b08f42',paint('board-edge'))
      else if(key==='L6-0')s=solder(s,assembled)
      else if(key==='L6-1'){
        const i=basesTop.findIndex(id=>index>=id-1&&index<id+10)
        if(!assembled&&i<0)throw Error('Unknown substrate fragment')
        s=lamination(s,assembled,i)
      }else if(key==='L5-0'||key==='L5-3')s=controls(s,key)
      model.shapes[index]=s
    }
  }
  return model
}
