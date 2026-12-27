// Original axonometric street scenes. Every location and its label share the same coordinates.
const landscape = (() => {
  const slope = .47
  const project = (x,y,z=0) => [800+x-y, 491+(x+y)*slope-z]
  const n = a => +a.toFixed(2)
  const point = a => project(...a).map(n).join(',')
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('')
  const polygon = (fill,...pts) => '<polygon fill="'+fill+'" points="'+pts.map(point).join(' ')+'"/>'
  const line = (color,width,...pts) => '<polyline stroke="'+color+'" stroke-width="'+width+'" fill="none" points="'+pts.map(point).join(' ')+'"/>'
  const group = (body,attrs) => '<g '+attrs+'>'+body+'</g>'
  const at = (x,y,z,body,scale=1,flip=false) => group(body,'transform="translate('+point([x,y,z])+') scale('+(flip?-scale:scale)+' '+scale+')"')
  const use = (name,x,y,z=0,k=1,flip=false) => at(x,y,z,'<use href="#'+name+'"/>',k,flip)
  const top = (x,y,w,d,z,c) => polygon(c,[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z])
  const front = (x,y,w,z,h,c) => polygon(c,[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h])
  const right = (x,y,d,z,h,c) => polygon(c,[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h])
  const snow=['#f9fcff','#d2dfe9','#a3bacb'],steel=['#c9d9e5','#99afc0','#68869f'],
    blue=['#5d9fff','#337ee5','#2058ab'],slate=['#6a889e','#47627e','#2c465f'],
    dark=['#385069','#203953','#162940'],glass=['#91d3ea','#499bc0','#327399'],
    mint=['#5cd1bf','#30ac9e','#1d847f'],sun=['#ffd269','#ffae3a','#df7834']
  function box(x,y,w,d,z,h,p=snow) {
    return front(x,y+d,w,z,h,p[1])+right(x+w,y,d,z,h,p[2])+top(x,y,w,d,z+h,p[0])
  }
  function shade(x,y,w,d,h) {
    return polygon('#183e602f',[x,y],[x+w,y],[x+w+h*.19,y+h*.48],[x+w+h*.19,y+d+h*.48],[x+h*.19,y+d+h*.48],[x,y+d])
  }
  function volume(x,y,w,d,h,p) {return shade(x,y,w,d,h)+box(x,y,w,d,0,h,p)}
  const cyl=(x,y,r,z,h,c,side='url(#silver)')=>at(x,y,z,
    '<path d="M-'+r+' 0 a'+r+' '+r*slope+' 0 0 0 '+2*r+' 0v-'+h+'h-'+2*r+'Z" fill="'+side+'"/><ellipse cy="-'+h+'" rx="'+r+'" ry="'+r*slope+'" fill="'+c+'"/>')
  function label(x,y,z,size,word,color='#fff',face=false){
    return group('<text font-family="Arial,sans-serif" font-size="'+size+'" font-weight="bold" fill="'+color+'">'+word+'</text>',
      'transform="matrix(1 '+(face?-slope:slope)+' 0 1 '+project(x,y,z).map(n).join(' ')+')"')
  }
  // Build once per scene. Repeating objects use SVG symbols instead of duplicate paths.
  function symbol(id,body) {return '<g id="'+id+'">'+group(body,'transform="translate(-800 -491)"')+'</g>'}
  function symbols() {
    let s=`<linearGradient id="silver"><stop stop-color="#b3c9d8"/><stop offset=".28" stop-color="#f1f7fc"/><stop offset=".59" stop-color="#c4d4e2"/><stop offset=".92" stop-color="#8da6bb"/></linearGradient>
    <linearGradient id="lawn" x2=".5" y2="1"><stop stop-color="#c4e7c7"/><stop offset="1" stop-color="#acdcb7"/></linearGradient>
    <pattern id="floorGrid" width="72" height="33.84" patternUnits="userSpaceOnUse"><path d="M0 0H72V33.84H0Z" fill="#dbe8ef"/><path d="M0 16.92L36 0 72 16.92 36 33.84Z" fill="none" stroke="#d0dfe8" stroke-width=".8"/></pattern>
    <pattern id="mesh" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="#162c43"/></pattern>
    <g id="lamp"><path d="M0 0v-40l-9 -4" stroke="#4e6c80" stroke-width="2.2" fill="none"/><path d="M-7 -43l-7 -3" stroke="#fafafa" stroke-width="3.5" stroke-linecap="round"/></g>
    <g id="rotor"><circle r="20" fill="#2f475d"/><circle r="18.6" fill="none" stroke="#9cb4c7"/>
      <g class="spin">${repeat(8,i=>'<path transform="rotate('+45*i+')" fill="#8099aa" d="M0 3Q-3 12 1 17L10 13Q3 10 3 2Z"/>')}</g>
      <circle r="4" fill="#e1edf3"/><circle r="13" fill="none" stroke="#192c3d" stroke-width=".65"/></g>`
    const foliage=[['#bce68b','#7bc668','#47a174','#278069'],['#8edca7','#4bc099','#299e87','#147c77'],['#b3e295','#81c979','#45ac83','#29876f'],['#98dfcf','#5ec2ad','#3c9896','#1b7479']]
    for (const [i,p] of foliage.entries()) {
      const [hi,mid,low,deep]=p
      s+=`<g id="tree${i}"><ellipse cx="8" cy="1" rx="23" ry="10" fill="#284f6533" transform="rotate(-10)"/>
        <path d="M0 0V-27" stroke="#5a746c" stroke-width="5" stroke-linecap="round"/>
        <path d="M-18 -21L-15 -40 -6 -54 8 -52 18 -36 17 -21 6 -13 -10 -14Z" fill="${low}"/>
        <path d="M17 -21L6 -13 -10 -14 -3 -21 7 -24 16 -41Z" fill="${deep}"/>
        <path d="M-18 -21L-21 -30 -15 -43 -7 -53 7 -53 10 -40 3 -26 -8 -21Z" fill="${mid}"/>
        <path d="M-19 -34L-13 -48 -5 -55 7 -53 1 -42 -8 -41Z" fill="${hi}"/>
        <path d="M7 -53L17 -42 10 -34 0 -40Z" fill="${low}"/>
      </g>`
    }
    s+=`<g id="pine"><ellipse cx="8" rx="20" ry="9" fill="#22444728"/><path d="M0 0v-24" stroke="#5e7869" stroke-width="4"/>
    ${[0,14,26].map((h,i)=>'<g transform="translate(0 -'+h+') scale('+(1-i*.15)+')"><path d="M-18 -14L0 -50 18 -14 1 -5Z" fill="#32857c"/><path d="M-18 -14L0 -50 1 -5Z" fill="#61be91"/><path d="M-18 -14L0 -50 -6 -13Z" fill="#9adb99"/></g>').join('')}</g>`
    for(const [i,paint] of ['#fff','#227ce6','#f96845','#eef3f7','#f8be4e','#355578'].entries()){
      s+=`<g id="car${i}">
      <ellipse rx="31" ry="11" fill="#1a385555" transform="rotate(21)"/>
      <g transform="translate(-3 -8) skewY(25)">
       <path d="M-25 -1L-21 -9 -12 -14 7 -14 16 -9 25 -7 27 2 21 5 -20 5 -25 3Z" fill="${paint}"/>
       <path d="M-25 -1L-21 -9 -12 -14 7 -14 16 -9 25 -7 27 2 21 5 -20 5 -25 3Z" fill="#264763" opacity=".22"/>
       <path d="M-21 -8L-13 -15 5 -15 14 -8Z" fill="#284860"/>
       <path d="M-25 -7L-15 -16 3 -23 20 -23 26 -16 37 -14 37 -6 26 3 25 -6 15 -8 5 -15 -12 -15Z" fill="${paint}"/>
       <path d="M5 -15L20 -23 27 -16 15 -8Z" fill="#365d77"/>
       <path d="M25 -6L37 -14V-5L26 4Z" fill="#1e405654"/>
       <path d="M26 -4l9 -7M-25 -4h4" stroke="#fffce4" stroke-width="2"/>
       <path d="M26 0l10 -8" stroke="#24394f" stroke-width="2"/>
       <path d="M-7 -14v6" stroke="${paint}" stroke-width="2"/>
       ${[-15,15].map(x=>'<circle cx="'+x+'" cy="4" r="5.6" fill="#183247"/><circle cx="'+x+'" cy="4" r="2.8" fill="#adbecc"/>').join('')}
      </g></g>`
    }
    s+=symbol('cabinet',box(0,0,25,33,0,58,dark)+front(1,33,23,1,56,'#354c64')+
      repeat(10,i=>front(2,33,21,3+5*i,3.9,'#12283b')+front(4,33,9,4+5*i,.75,'#60798b')+front(18,33,2,4+5*i,1.3,i%3?'#50e3db':'#5aa9ff'))+
      front(1,33,23,54,2,'#4298ff')+top(2,4,21,25,58,'#2e4156')+right(25,5,23,4,50,'url(#mesh)'))
    s+=symbol('ac',box(0,0,44,40,0,23,snow)+front(3,40,38,3,17,'#7191a8')+
      repeat(5,i=>front(3,40,38,4+i*3,1,'#ccdae3'))+right(44,2,36,3,17,'#59788f')+
      at(22,20,24,'<g transform="scale(1 .47)"><use href="#rotor"/></g>',1.16))
    return '<defs>'+s+'</defs>'
  }

  // 풍경 화면은 주변을 덜어 낸다. 나무는 4분의 1, 도로는 연하게, 달리는 차·호수·사무실 건물은 뺀다. 다른 화면의 그림은 그대로다
  let calm=false
  // 풍경은 층으로 그린다. 땅과 길을 먼저 깔고, 서 있는 것은 put 으로 바닥 자리(x,y,w,d)와 함께 모은 뒤
  // 먼 것부터 그려 앞의 것이 뒤의 것을 가리게 한다. 불빛은 그 위의 마지막 층이다. 코드에 적힌 순서는 상관없다
  // solid 는 불빛을 가리는 몸통이다. 상자 [x,y,w,d,아래,위] 또는 원통 [x,y,r,아래,위], 가는 뼈대 {x,y,w,d,hi,width,pts}
  let standing=null
  const put=(x,y,w,d,art,solid=[],kind='thing')=>{
    if(!standing)return art
    standing.push({x,y,w,d,art,solid,kind})
    return ''
  }
  const behind=(a,b)=>a.x+a.w<=b.x+1||a.y+a.d<=b.y+1
  const meets=(a,b)=>a.x-a.y-a.d<b.x+b.w-b.y&&b.x-b.y-b.d<a.x+a.w-a.y
  // a 를 b 보다 먼저 그려야 하는가. 화면에서 세로로 겹치지 않거나 어느 쪽도 앞이 아니면 정하지 않는다
  const before=(a,b)=>meets(a,b)&&(a.kind==='tree'&&b.kind==='tree'?a.x+a.y+a.w<b.x+b.y+b.w:behind(a,b)&&!behind(b,a))
  function inDepth(items){
    // 가로등 기둥과 바닥 불빛 자리에는 나무를 심지 않는다
    const lamps=items.filter(a=>a.kind==='lamp').map(a=>project(a.x+a.w/2,a.y+a.d/2,0))
    items=items.filter(a=>{
      if(a.kind!=='tree')return true
      const [X,Y]=project(a.x+a.w/2,a.y+a.d/2,0),h=a.w*5
      return !lamps.some(([x,y])=>Math.abs(X-x+12)<62&&Y>y-52&&Y-h<y+32)
    })
    const n=items.length,wait=Array(n).fill(0),next=items.map(()=>[]),out=[],done=Array(n).fill(false)
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const a=items[i],b=items[j]
      if(!meets(a,b))continue
      // 바닥이 겹치는 것(배 위의 크레인, 승강장 위의 사람)은 적은 순서가 위아래다
      const [p,q]=before(a,b)?[i,j]:before(b,a)?[j,i]:!behind(a,b)&&!behind(b,a)?[i,j]:[]
      if(p!==undefined){next[p].push(q);wait[q]++}
    }
    while(out.length<n){
      let i=done.findIndex((d,k)=>!d&&!wait[k])
      if(i<0)i=done.indexOf(false)
      done[i]=true;out.push(items[i]);for(const j of next[i])wait[j]--
    }
    return out
  }
  const ground=color=>'<rect x="-450" y="-400" width="2500" height="1700" '+(calm?'style="fill:var(--lawn,#e6f2e6)"':'fill="'+color+'"')+'/>'
  function grove(x,y,w,d,density=1) {
    if(calm)density*=.26
    let seed=(x*347+y*1481+1234567)>>>0
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    const trees=[]
    for(let i=0;i<Math.ceil(w*d*density/1150);i++) {
      const a=x+rand()*w,b=y+rand()*d
      if(Math.abs(a-b)>1090||Math.abs(a+b)>1450)continue
      const type=rand()<.27?'pine':'tree'+Math.floor(rand()*4)
      const k=.5+rand()*.9
      trees.push([a+b,put(a-7*k,b-7*k,14*k,14*k,use(type,a,b,0,k,rand()<.5),[],'tree')])
    }
    return trees.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('')
  }
  function road(x,y,length,width,across=false) {
    if(calm){
      const paint=(b,w,name,color)=>(across?top(x+b,y,w,length,0,color):top(x,y+b,length,w,0,color)).replace('fill="'+color+'"','style="fill:var(--'+name+','+color+')"')
      return paint(-5,width+10,'curb','#dfe6e9')+paint(0,width,'road','#ccd6dc')+
        repeat(Math.floor(length/34),i=>(across?top(x+width/2,y+i*34,1.8,17,0,'#fff'):top(x+i*34,y+width/2,17,1.8,0,'#fff')).replace('fill="#fff"','style="fill:var(--lane,#fff)"'))
    }
    const strip=(a,b,w,d,color)=>across?top(x+b,y+a,d,w,0,color):top(x+a,y+b,w,d,0,color)
    return strip(0,-9,length,width+18,'#dee5e8')+strip(0,-3,length,width+6,'#b2c3cc')+
      strip(0,0,length,width,'#8196a8')+strip(0,2,length,width-4,'#8b9faf')+
      [4,width-5].map(b=>strip(0,b,length,1.2,'#eef2ed')).join('')+
      repeat(Math.floor(length/26),i=>strip(i*26,width/2,13,1.6,'#eaf0f1'))
  }
  function crossing(x,y,across=false){
    return repeat(8,i=>across?top(x+i*6,y,3,13,0,'#f1f3ee'):top(x,y+i*6,13,3,0,'#f1f3ee'))
  }
  function traffic(x,y,dist,across,car,duration,delay,k=.68){
    if(calm)return ''
    const dx=across?-dist:dist
    // The lane and the duration are fixed so a vehicle never turns in mid-road.
    return group(use('car'+car,x,y,0,k,across),'class="drive" style="--dx:'+dx+'px;--dy:'+n(dist*slope)+'px;--delay:-'+delay+'s;--time:'+duration+'s"')
  }
  function pad(x,y,w,d) {
    return top(x-6,y-6,w+12,d+12,0,'#9bbaad')+box(x,y,w,d,0,3,['#dce4e9','#fff','#b2c4ce'])+
      top(x+7,y+7,w-14,d-14,3,'#c8d5df')
  }
  function fence(x,y,length,side=false) {
    const p=(a,z)=>side?[x,y+a,z]:[x+a,y,z]
    return repeat(3,i=>line('#829ba9',1,p(0,i*6+3),p(length,i*6+3)))+
      repeat(Math.ceil(length/14)+1,i=>line('#627e8c',1.5,p(Math.min(i*14,length),0),p(Math.min(i*14,length),17)))
  }
  function building(x,y,w,d,h,stories,accent=blue) {
    let s=volume(x,y,w,d,h,snow)
    for(let i=0;i<stories;i++){
      const z=i*(h/stories)+7,wh=h/stories-11
      s+=front(x+6,y+d,w-12,z,wh,'#4d809f')+right(x+w,y+6,d-12,z,wh,'#356180')
      for(let a=8;a<w-15;a+=16)s+=front(x+a,y+d,13,z+1,wh*.78,'#82bbd5')
      for(let a=8;a<d-15;a+=16)s+=right(x+w,y+a,13,z+1,wh*.78,'#6094b2')
    }
    return s+box(x-1,y-1,w+2,d+2,h,5,accent)+box(x-1,y-1,w+2,d+2,h+5,3)+
      top(x+4,y+4,w-8,d-8,h+8,'#d3dfe8')+box(x+w*.15,y+12,w*.4,d*.38,h+8,13,steel)+
      repeat(Math.floor(w/48),i=>use('ac',x+10+i*45,y+d*.62,h+8,.67))
  }
  function park(x,y,w,count) {
    return top(x,y,w,85,0,'#a5b6c2')+repeat(count,i=>line('#fff',1.4,[x+i*29,y],[x+i*29,y+55])+
      (i%5===0?'':use('car'+(i%6),x+14+i*29,y+32,1,.69,true)))
  }
  function district(){
    // Tree belts, roads and utility buildings continue beyond the camera edges.
    let s=ground('url(#lawn)')
    if(calm){
      s+=road(-1440,181,2880,50)+road(-1440,-220,2880,44)+road(-333,-1560,3120,48,true)+road(288,-1560,3120,48,true)
      for(const x of [-333,288])for(const y of [-220,181])s+=top(x-1,y,50,y===181?50:44,0,'#ccd6dc').replace('fill="#ccd6dc"','style="fill:var(--road,#ccd6dc)"')
      return s+grove(-900,-464,200,900)+grove(-820,241,330,240)+grove(-660,-458,300,200)+grove(-478,248,130,221,1.1)+
        grove(-250,-458,260,60)+grove(-172,480,980,300)+grove(369,-545,440,300)+grove(360,283,283,196)+grove(647,-182,220,700)
    }
    s+=top(-1800,-851,3200,294,0,'#80ccde')+top(-1800,-566,3200,10,0,'#e0ebe9')+
       repeat(75,i=>top(-1600+41*i,-586-i*i%221,22+i%29,1,0,'#c1e9e8'))
    s+=grove(-1300,-548,1560,68,1.6)+grove(-910,-464,242,1065,1.4)
    s+=road(-1440,181,2880,50)+road(-1440,-220,2880,44)+road(-333,-1560,3120,48,true)+
       road(288,-1560,3120,48,true)+road(-1440,496,2880,68)
    for(const x of [-333,288])for(const y of [-220,181]){
      s+=top(x,y,48,y===181?50:44,0,'#8b9faf')+crossing(x-16,y)+crossing(x+51,y)+crossing(x,y-16,true)+crossing(x,y+(y===181?53:47),true)
    }
    s+=traffic(-1120,-209,2320,false,3,23,6)+traffic(-1100,194,2320,false,1,24,9)+
      traffic(300,-1260,2500,true,0,22,8)+traffic(-321,-1260,2500,true,2,26,13)+
      traffic(-1110,513,2250,false,4,18,10,.9)+traffic(-1100,513,2250,false,0,18,13,.9)
    s+=building(-639,-458,124,137,128,4,steel)+building(-493,-458,125,137,113,4,steel)+building(-248,-450,129,129,89,3,steel)
    s+=park(-615,-310,245,8)+park(-246,-310,119,4)
    s+=grove(-666,-163,16,326,2)+grove(-478,248,201,221,1.1)
    s+=grove(-820,241,330,240)+grove(-172,575,980,360)+grove(369,-645,640,424)+
       grove(647,-182,420,889)+grove(360,283,283,196)
    s+=grove(22,458,241,26,.75)
    return s
  }

  function pylon(x,y,size=1) {
    const wire='#506d82'
    const edge=(i,k)=>[x+i*size,y,k*size]
    let s=''
    for(const d of [-1,1]){
      const a=(i,k)=>edge(i*d,k)
      s+=line(wire,3,a(22,0),a(6,91),a(6,137),edge(0,161))
      for(let i=0;i<5;i++){
        const w=22-3.2*i
        s+=line(wire,1.5,a(w,18*i),a(3.2-w,18*(i+1)),a(w-3.2,18*(i+1)))
      }
      for(let i=0;i<3;i++){
        const h=91+i*23
        s+=line(wire,2,a(6,h+11),a(29-i*3,h),a(6,h))
        s+=line('#327786',3,a(27-i*3,h),a(27-i*3,h-11))
        s+=line(wire,1.6,a(6,h),a(-6,h+22))
      }
    }
    return s
  }
  function powerYard(){
    let s=pad(-633,-146,269,297)
    for (const y of [-103,76]){
      for(const i of [-1,1])for(const z of [80,126]){
        const p=(a,b)=>point([-583+i*(z===80?27:21),a,b])
        s+='<path d="M'+p(y-264,z+6)+' Q'+p(y-132,z-40)+' '+p(y,z)+'" fill="none" stroke="#516478" stroke-width="1.2"/>'
      }
      s+=pylon(-583,y)
    }
    for(let i=0;i<3;i++){
      const x=-525,y=-123+i*90
      s+=volume(x,y,104,59,39,steel)+box(x-2,y-2,108,63,39,4)
      for(let j=0;j<11;j++)s+=box(x+5+j*9,y+57,5,10,4,32,slate)
      for(let j=0;j<4;j++)s+=cyl(x+11+j*26,y+18,6,43,22,'#e4eef4','#3d5c73')+
        repeat(4,k=>cyl(x+11+j*26,y+18,8,45+k*5,1.6,'#69919a','#3a6b7c'))
      s+=box(x+107,y+9,15,43,3,26,blue)
    }
    return s+fence(-633,151,269)+fence(-364,-146,297,true)
  }
  function cooling(){
    let s=pad(-89,-466,346,219)
    for(let j=0;j<2;j++){
      const y=-450+j*101
      s+=volume(-75,y,310,70,29,slate)
      for(let i=0;i<6;i++){
        const x=-69+i*50
        s+=box(x,y,46,67,29,14)+cyl(x+23,y+33,29,43,9,'#c5d8e2')+
          at(x+23,y+33,53,'<g transform="scale(1 .47)"><use href="#rotor"/></g>',1.31)
        s+=repeat(6,k=>front(x,y+70,46,3+4*k,2,'#89a3b7'))
      }
      s+=line('#ffb735',2.4,[-69,y+70,59],[227,y+70,59])+
        repeat(13,i=>line('#f9ab2c',2,[-69+i*24.6,y+70,43],[-69+i*24.6,y+70,59]))+
        repeat(2,i=>front(-60+i*15,y+71,2.5,1,57,'#385369'))+
        repeat(6,i=>front(-60,y+71,16,5+i*8,2,'#e6eef1'))
      for(const p of [0,1])s+=line(p?'#4995ce':'#d0e3eb',6,[238,y+16+p*20,18],[247,y+16+p*20,18],[247,y+16+p*20,4],[247,-249,4])
    }
    return s+fence(-88,-248,345)
  }
  function batteries(x,y,count,style=blue) {
    let s=pad(x,y,248,count*66+28)
    for(let i=0;i<count;i++){
      const b=y+12+i*66,a=x+11
      s+=volume(a,b,191,46,47,snow)
      s+=front(a,b+46,191,4,5,style[1])+top(a+4,b+4,183,38,47,'#e6eef2')
      s+=repeat(8,j=>front(a+2+j*23.4,b+46,22,10,34,'#eff5f7')+
        front(a+4+j*23.4,b+46,17,34,7,'#8fa6b7')+front(a+5+j*23.4,b+46,2,19,7,'#647a89'))
      s+=right(a+191,b+4,38,9,32,'#7396ae')+repeat(6,j=>right(a+191,b+4,38,11+j*5,1,'#bacfda'))
      s+=box(a+204,b+10,24,30,3,31,style)
    }
    return s
  }
  function backup(){
    let s=pad(-252,261,241,184)
    for(let j=0;j<2;j++){
      const y=274+83*j
      s+=volume(-240,y,210,64,48,steel)
      s+=box(-241,y-1,212,66,48,4,snow)+box(-226,y+9,37,44,52,11,slate)
      s+=cyl(-208,y+31,10,63,38,'#304251')+cyl(-208,y+31,12,101,3,'#6a7d8c')
      s+=repeat(2,i=>box(-168+60*i,y+11,46,42,52,5,slate)+
        repeat(6,j=>top(-164+60*i,y+14+j*6,38,2.6,57,'#9caebb')))+
        line('#778996',5,[-189,y+32,58],[-174,y+32,58],[-174,y+32,52])
      s+=front(-240,y+64,210,4,39,'#f5bc54')+front(-228,y+64,55,9,30,'#475c6e')+
        repeat(7,i=>front(-228,y+64,55,9+i*4,1.5,'#94a1a7'))+
        repeat(4,i=>front(-161+i*30,y+64,27,8,32,'#ffdb78')+front(-140+i*30,y+64,3,19,7,'#455973'))
      s+=right(-30,y+4,56,4,39,'#43556b')+repeat(8,i=>right(-30,y+4,56,5+i*5,1.6,'#91a4b4'))
    }
    return s+fence(-252,445,241)+fence(-11,261,184,true)
  }
  function solar(x,y,w,d,z) {
    return box(x,y,w,d,z,3,slate)+top(x+1,y+1,w-2,d-2,z+3,'#326196')+
      repeat(8,i=>line('#81b1d2',.8,[x+i*w/8,y,z+3],[x+i*w/8,y+d,z+3]))+
      repeat(4,i=>line('#81b1d2',.8,[x,y+i*d/4,z+3],[x+w,y+i*d/4,z+3]))
  }
  function hall(){
    let s=pad(-263,-155,528,308)+shade(-247,-146,497,289,84)+box(-247,-146,497,289,0,14,snow)
    // The front and near walls are cut away. Rear wall, overhead ducts, rows, then the fascia.
    s+=top(-244,-144,492,285,14,'url(#floorGrid)')+
       box(-247,-146,497,10,14,106)+front(-247,-136,497,27,71,'#b0c6d8')+
       front(-247,-136,497,98,12,blue[1])+label(-43,-136,79,18,'DC   /   01','#f1f8ff')+
       box(-247,-136,9,279,14,106,steel)
    s+=repeat(13,i=>box(-228+i*39,-136,4,5,14,105,snow))
    s+=repeat(2,i=>line(i?'#2489c3':'#e79457',5,[-209,-123,92+i*9],[236,-123,92+i*9],[236,-81,92+i*9]))
    for(let j=0;j<4;j++){
      const y=-109+61*j
      s+=top(-137,y-1,366,45,14,'#6f8da655')+
        repeat(13,i=>use('cabinet',-133+i*28,y,14,1.04))+
        box(-139,y+2,368,9,81,4,steel)+box(-139,y+2,368,3,85,2,j%2?mint:blue)
      s+=repeat(4,i=>box(-130+i*115,y+4,3,5,74,8,steel))
    }
    // Technical wing, glazed lobby, rooftop solar arrays and condensers.
    s+=box(-247,-145,119,287,14,106,snow)+front(-247,142,119,24,83,'#ecf1f8')
    s+=front(-247,142,119,86,18,blue[1])+front(-247,142,119,15,54,'#5c99b7')+
      repeat(8,i=>front(-247+i*15,142,3,15,54,'#d2e1eb'))+front(-247,142,119,43,3,'#d2e1eb')+
      box(-248,142,120,22,68,6,snow)+box(-248,142,120,22,74,2,blue)
    s+=right(-128,-145,287,96,8,blue[2])+repeat(6,i=>right(-128,-139+i*46,1.5,16,79,'#91a7ba'))
    s+=box(-251,-148,127,296,120,5,snow)+top(-246,-142,117,284,125,'#cad9e4')
    s+=area('solar',repeat(3,i=>solar(-238,-132+i*61,98,51,125)))
    for(let j=0;j<2;j++)s+=repeat(2,i=>use('ac',-237+i*51,55+j*40,125,.91))
    s+=box(-128,132,378,11,14,13,snow)+front(-128,143,378,14,5,blue[1])+
       box(239,-136,11,268,14,13,steel)+right(250,-136,279,14,5,blue[2])
    // 지붕은 뒤쪽 절반만 덮고 앞쪽을 열어 서버를 보인다. 기둥과 지붕 테두리는 끝까지 두른다
    s+=repeat(4,i=>box(-36+i*92,134,7,7,27,79,steel))+repeat(3,i=>box(241,-84+i*72,7,7,27,79,steel))
    s+=box(-128,-146,381,142,106,14,snow)+front(-128,-4,381,108,7,blue[1])+right(253,-146,142,108,7,blue[2])+
      top(-122,-140,369,130,120,'#d8e3eb')+repeat(4,i=>use('ac',-108+i*84,-106,120,.91))
    s+=box(-128,135,381,11,106,14,snow)+front(-128,146,381,108,7,blue[1])+
      box(242,-4,11,150,106,14,snow)+right(253,-4,150,108,7,blue[2])
    return s
  }
  const area=(id,art)=>group(art,'data-open="'+id+'"')
  const cabinets=(x,y,count)=>Array.from({length:count},(_,i)=>[x+11,y+12+i*66,191,46,0,50])
  function campus(){
    // 설비를 가리는 나무는 풍경 화면에서 뺀다
    const belt=(...a)=>calm?'':grove(...a)
    return put(-89,-466,346,219,area('cooling',cooling()),[0,1].map(j=>[-75,-450+j*101,310,70,0,62]))+put(-633,-146,269,297,area('grid',powerYard()),[0,1,2].map(i=>[-525,-123+i*90,122,59,0,43]))+belt(-356,-128,8,266,4)+
      belt(-253,-168,450,8,5)+put(-263,-155,528,308,area('hall',hall()),[[-247,-146,497,289,0,120]])+belt(-109,153,262,16,2.5)+
      put(368,-158,248,292,area('storage',batteries(368,-158,4)),cabinets(368,-158,4))+belt(354,126,271,33,.73)+put(-252,261,241,184,area('backup',backup()),[0,1].map(j=>[-240,274+j*83,210,64,0,57]))+
      belt(-258,459,248,17,1.7)+(calm?put(4,247,257,202,area('gas',gasPlant()),[0,1].flatMap(j=>[[15,270+92*j,50,42,0,36],[76,264+92*j,96,54,0,38],[76,264+92*j,46,54,52,89],[208,291+92*j,17,0,118]])):chargingCourt())+
      (calm?lamps('campus'):repeat(8,i=>use('lamp',-253+i*70,168))+repeat(4,i=>use('lamp',352,-127+i*82)))
  }

  function charging(x,y,k,occupied){
    const a=x+22
    const cable=at(a,y,0,'<path d="M12 -44C52 -38 27 9 13 -3Q5 -11 8 -26" fill="none" stroke="#1d3853" stroke-width="3"/>',k)
    return top(x,y,69,165,3,'#66bcad')+
      repeat(2,i=>line('#f2ffff',2,[x+69*i,y,4],[x+69*i,y+165,4]))+
      volume(x+17,y+5,23,15,52,snow)+front(x+19,y+20,19,25,23,'#173c56')+front(x+22,y+20,13,32,9,'#75d1e7')+
      box(x+17,y+5,23,15,52,4,mint)+cable+
      (occupied?'':label(x+18,y+117,6,28,'EV','#e2fff7'))
  }
  // 충전 중인 전기차. 옆모습을 차폭만큼 밀어 만든 입체라 앞뒤가 온전하다. 길이 112, 폭 45, 높이 38은 승용차 비율이다
  function parkedCar(x,y,p){
    const w=45,z=4,P=(a,b,c)=>[x+a,y+b,z+c],band=(c,b0,z0,b1,z1,i=0,j=i)=>polygon(c,P(i,b0,z0),P(w-i,b0,z0),P(w-j,b1,z1),P(j,b1,z1))
    const disc=(b,r,c)=>polygon(c,...Array.from({length:24},(_,i)=>P(w+.4,b+r*Math.cos(i*Math.PI/12),9.5+r*Math.sin(i*Math.PI/12))))
    return polygon('#183e6038',P(-2,-3,0),P(w+4,-3,0),P(w+9,8,0),P(w+9,114,0),P(w+2,119,0),P(0,119,0))+
      band(p[0],2,25,80,25)+band(p[0],80,25,107,20)+band(p[1],107,20,112,15)+band(p[1],112,15,112,5)+
      polygon(p[2],P(w,0,8),P(w,0,20),P(w,2,25),P(w,80,25),P(w,107,20),P(w,112,15),P(w,112,5),P(w,3,5))+
      band('#33546c',5,25,24,38.5,2,6)+band('#33546c',84,24.4,60,38,2,6)+band(p[0],60,38,24,38.5,6)+
      polygon(p[1],P(w-1,5,25),P(w-1,84,24.4),P(w-6,60,38),P(w-6,24,38.5))+
      polygon('#28465e',P(w-1.6,13,26),P(w-1.6,43,26),P(w-5.6,43,36.6),P(w-5.6,26,36.8))+
      polygon('#28465e',P(w-1.6,46,26),P(w-1.6,77,25.8),P(w-5.6,59,36.4),P(w-5.6,46,36.6))+
      line('#1b354a55',1,P(w,45,25),P(w,45,7))+line('#1b354a55',1,P(w,74,25),P(w,75,7))+
      line('#1b354a77',1.6,P(w,50,20.5),P(w,56,20.3))+line('#1b354a77',1.6,P(w,20,20.8),P(w,26,20.7))+
      polygon('#fff6cf',P(3,112.2,14.5),P(13,112.2,14.5),P(13,112.2,11.8),P(3,112.2,11.2))+
      polygon('#fff6cf',P(w-13,112.2,14.5),P(w-2,112.2,14.5),P(w-2,112.2,11.2),P(w-13,112.2,11.8))+
      polygon('#22394d',P(9,112.2,8.6),P(w-9,112.2,8.6),P(w-11,112.2,5.6),P(11,112.2,5.6))+
      polygon('#f0604f',P(w+.2,.4,21),P(w+.2,6,21.6),P(w+.2,6,19),P(w+.2,.2,18.6))+
      [22,90].map(b=>disc(b,11,'#10263a')+disc(b,9.4,'#22384b')+disc(b,6,'#c3d0da')+disc(b,2,'#5f7689')).join('')
  }
  function chargingCourt(){
    let s=pad(4,247,257,202)
    for(let i=0;i<3;i++){
      const x=19+i*77
      s+=area('charge',charging(x,264,1,i!==1))
      if(i!==1)s+=area('ev',parkedCar(x+12,301,i?snow:blue))
    }
    return s+area('charge',repeat(3,i=>box(18+i*78,263,6,6,4,69,steel))+
      box(6,254,244,57,73,6,mint)+front(53,311,151,65,15,'#144f5f')+label(65,311,68,13,'EV   CHARGE'))
  }
  // 누운 원통. 굴뚝과 달리 x 또는 y 방향으로 눕는다. 터빈과 증기 드럼에 쓴다
  function tube(x,y,z,r,len,c=steel,along='x'){
    const P=(t,a)=>along==='x'?[x+t,y+r*Math.cos(a),z+r*Math.sin(a)]:[x+r*Math.cos(a),y+t,z+r*Math.sin(a)]
    const mix=(k)=>k>.62?c[0]:k>.05?c[1]:c[2]
    let s=''
    for(let i=0;i<10;i++){
      const a=(-46+i*18)*Math.PI/180,b=a+18.6*Math.PI/180
      s+=polygon(mix(Math.sin((a+b)/2)),P(0,a),P(len,a),P(len,b),P(0,b))
    }
    return s+polygon(c[1],...Array.from({length:28},(_,i)=>P(len,i*Math.PI/14)))
  }
  const ring=(x,y,z,r,c,along='x',w=5)=>tube(x,y,z,r,w,c,along)
  // 데이터센터 부지의 가스발전. 발전기, 흡기 필터, 터빈 함, 배기 굴뚝을 한 줄로 놓은 단순 사이클 두 기
  function gasPlant(){
    let s=pad(4,247,257,202)
    for(let j=0;j<2;j++){
      const y=258+92*j
      s+=volume(15,y+12,50,42,36,blue)+repeat(5,i=>front(20,y+54,40,9+i*5,2,'#1d4a92'))+box(65,y+25,11,16,10,14,dark)+
        volume(76,y+6,96,54,38,snow)+front(76,y+60,96,4,5,blue[1])+repeat(4,i=>front(80+i*23,y+60,19,10,22,'#e8eff4')+front(95+i*23,y+60,2,19,6,'#5b7488'))+
        box(118,y+18,40,28,38,7,steel)+repeat(5,i=>top(122+i*7,y+21,3,22,45,'#8ba1b1'))+
        box(84,y+16,28,34,38,14,steel)+box(76,y+6,46,54,52,34,snow)+
        repeat(6,i=>front(79,y+60,40,55+i*5,2.4,'#7d95a6')+right(122,y+9,48,55+i*5,2.4,'#6f8799'))+box(74,y+4,50,58,86,3,steel)+
        box(172,y+18,18,30,8,24,steel)+box(188,y+14,40,38,3,10,slate)+cyl(208,y+33,17,13,102,'#e9f0f4')+
        cyl(208,y+33,18.5,88,5,'#9db1bf')+cyl(208,y+33,17,115,3,'#5d7688')
      s+=line('#c98a12',5.5,[238,y+70,8],[134,y+70,8],[134,y+62,8],[134,y+62,20])+line('#ffc648',3.2,[238,y+70,9],[134,y+70,9],[134,y+62,9],[134,y+62,20])
    }
    s+=line('#c98a12',5.5,[240,446,8],[240,326,8])+line('#ffc648',3.2,[240,446,9],[240,326,9])+box(233,384,14,18,3,17,sun)
    return s
  }
  // 두 철탑 사이의 전선. 회선 두 개, 회선마다 세 가닥이 처진다
  const span=(x,a,b)=>repeat(6,i=>{
    const k=i%3,X=x+(i<3?-1:1)*(27-k*3),z=80+k*23,P=(y,h)=>point([X,y,h])
    return '<path d="M'+P(a,z)+' Q'+P((a+b)/2,z-42)+' '+P(b,z)+'" fill="none" stroke="#516478" stroke-width="1.2"/>'
  })
  const trunk=(x,ys)=>ys.map((y,i)=>put(x-27,y-3,54,6,area('trunk',shade(x-16,y-3,32,6,60)+pylon(x,y)))+(i?put(x-27,ys[i-1]+4,54,y-ys[i-1]-8,area('trunk',span(x,ys[i-1],y)),[],'wire'):'')).join('')
  // 전력망. 송전선이 변전소로 들어와 전압을 낮추고, 저장 장치와 충전소, 건물로 나뉜다
  function network(){
    let s=ground('url(#lawn)')+road(-1380,181,2760,50)+road(38,-1560,3120,50,true)+top(37,181,52,50,0,'#ccd6dc').replace('fill="#ccd6dc"','style="fill:var(--road,#ccd6dc)"')
    s+=grove(-900,-464,430,560)+grove(-290,-470,300,220)+grove(130,-470,330,230)+grove(420,-190,420,330)+grove(-760,260,420,330)+grove(-220,420,240,240)+grove(420,262,330,260)
    s+=trunk(-340,[-640,-380,-120,140,400])
    // 변전소: 인입 철구와 모선, 주변압기 세 대
    let yard=pad(-253,-186,269,297)
    for(const y of [-150,-60,30])yard+=line('#5b7488',4,[-222,y,3],[-222,y,72])+line('#5b7488',4,[-222,y+52,3],[-222,y+52,72])+line('#5b7488',4,[-222,y,72],[-222,y+52,72])+
      repeat(3,i=>line('#3a6b7c',4,[-222,y+8+i*18,72],[-222,y+8+i*18,60])+line('#516478',1.3,[-313,-120,80+i*23],[-222,y+8+i*18,60])+line('#516478',1.3,[-222,y+8+i*18,60],[-134+i*26,y+10+3,64]))
    for(let i=0;i<3;i++){
      const x=-145,y=-163+i*90
      yard+=volume(x,y,104,59,39,steel)+box(x-2,y-2,108,63,39,4)+repeat(11,j=>box(x+5+j*9,y+57,5,10,4,32,slate))+
        repeat(4,j=>cyl(x+11+j*26,y+18,6,43,22,'#e4eef4','#3d5c73')+repeat(4,k=>cyl(x+11+j*26,y+18,8,45+k*5,1.6,'#69919a','#3a6b7c')))+box(x+107,y+9,15,43,3,26,blue)
    }
    s+=put(-253,-186,269,297,area('grid',yard+fence(-253,111,269)+fence(16,-186,297,true)),[0,1,2].map(i=>[-145,-163+i*90,122,59,0,43]))
    s+=put(110,-170,248,292,area('storage',batteries(110,-170,4)),cabinets(110,-170,4))
    s+=put(120,250,257,202,placeGroup(116,3,1,chargingCourt()),[[122,257,244,57,73,84],[147,304,45,112,4,28],[301,304,45,112,4,28]])
    for(const [x,y,w,d,h,k] of [[-276,262,86,84,104,5],[-174,262,80,84,66,3],[-78,262,72,84,86,4]])s+=put(x,y,w,d,building(x,y,w,d,h,k,blue),[[x,y,w,d,0,h]])
    return s+lamps('network')
  }
  // 천연가스 복합화력. 가스터빈 한 대의 배기열로 증기를 만들어 증기터빈 한 대를 더 돌리는 배열이다
  function thermal(){
    let s=ground('url(#lawn)')+road(-1380,262,2760,50)+grove(-900,-520,480,420)+grove(-120,-520,420,240)+grove(420,-420,360,560)+grove(-900,40,330,190)+grove(-420,340,900,260)
    // 가스 공급관과 감압 설비
    const gas=(...pts)=>line('#c98a12',8,...pts)+line('#ffc648',5,...pts)
    s+=put(-250,-560,24,360,area('gasline',gas([-238,-560,9],[-238,-206,9])))+
      put(-275,-330,74,50,area('gasline',box(-275,-330,74,50,0,4,steel)+box(-266,-322,22,30,4,26,sun)+box(-236,-318,26,22,4,18,snow)+cyl(-238,-296,7,9,12,'#e34f3c','#b1432d')))
    // 가스터빈 한 줄: 발전기, 흡기 필터, 압축기, 연소기, 터빈, 배기 확산관
    const c=-105
    let gt=pad(-462,-190,372,168)+box(-452,-133,346,56,3,11,slate)+gas([-238,-206,9],[-238,-176,9],[-238,-176,34],[-238,-140,34])
    gt+=box(-446,-138,78,66,14,46,blue)+repeat(6,i=>front(-440+i*12,-72,7,20,30,'#1d4a92'))+box(-440,-130,66,50,60,7,steel)+tube(-368,c,40,7,20,slate)
    gt+=box(-352,-150,58,90,14,40,steel)+box(-360,-168,74,126,54,66,snow)+
      repeat(9,i=>front(-356,-42,66,59+i*6.4,3,'#7d95a6')+right(-286,-164,118,59+i*6.4,3,'#6f8799'))+box(-363,-171,80,132,120,4,steel)
    gt+=tube(-286,c,40,25,36,snow)+repeat(4,i=>ring(-280+i*9,c,40,26.5,steel,'x',2))+tube(-250,c,40,33,34,steel)+
      repeat(5,i=>{const a=(-34+i*36)*Math.PI/180;return tube(-248,c+33*Math.cos(a),40+33*Math.sin(a),8,26,sun)})+
      tube(-216,c,40,29,44,snow)+ring(-214,c,40,31,blue,'x',4)+ring(-196,c,40,31,steel,'x',3)+ring(-178,c,40,32,steel,'x',4)+tube(-172,c,40,33,50,steel)+ring(-124,c,40,36,slate,'x',4)
    s+=put(-462,-190,372,168,area('gt',gt),[[-446,-138,78,66,14,67],[-360,-168,74,126,54,124],[-250,-138,128,66,7,73]])
    // 배열회수보일러: 배기관이 넓어지며 전열관 뭉치로 이어지고, 위에 증기 드럼 세 개가 놓인다
    let boiler=pad(-88,-190,330,168)
    boiler+=polygon(steel[0],[-120,-134,70],[-120,-76,70],[-62,-52,132],[-62,-158,132])+polygon(steel[1],[-120,-76,12],[-120,-76,70],[-62,-52,132],[-62,-52,6])
    boiler+=volume(-62,-158,212,106,140,snow)+repeat(12,i=>front(-57+i*17.6,-52,4,6,130,'#b4c6d2'))+repeat(4,i=>front(-62,-52,212,28+i*30,2.5,'#8ea5b5'))+
      front(-62,-52,212,132,8,blue[1])+repeat(5,i=>right(150,-150+i*20,3,6,130,'#8ea5b5'))
    boiler+=repeat(3,i=>box(-46+i*66,-150,8,90,140,10,slate)+box(-20+i*66,-150,8,90,140,10,slate)+tube(-30+i*66,-152,164,15-i*2,96,snow,'y'))+
      repeat(2,i=>line('#ffc648',1.8,[-62,-52,152+i*7],[150,-52,152+i*7]))+repeat(13,i=>line('#ffc648',1.6,[-62+i*17.6,-52,140],[-62+i*17.6,-52,159]))
    boiler+=box(150,-128,24,46,20,86,steel)+cyl(200,c,27,3,236,'#edf3f7')+cyl(200,c,29,150,5,'#9db1bf')+cyl(200,c,29,214,8,'#ee7955','#c8553a')+cyl(200,c,27,237,3,'#5d7688')
    s+=put(-88,-190,330,168,area('hrsg',boiler),[[-62,-158,212,106,0,140],[150,-128,24,46,20,106],[200,c,27,0,240]])
    // 증기 배관
    const steam=(...pts)=>line('#8fa3b1',8,...pts)+line('#f4f8fa',5,...pts)
    s+=put(-40,-50,110,80,steam([-30,-56,164],[-30,-40,164],[-30,-40,58],[-30,84,58])+steam([36,-56,164],[36,-40,164],[36,-40,58],[36,84,58]))
    // 증기터빈: 고압, 중압, 저압 차실과 발전기. 저압 차실 아래에 복수기가 있다
    const y0=122
    let st=pad(-110,30,300,180)+box(-100,40,280,10,3,64,steel)+box(-100,40,10,160,3,64,steel)+box(-88,y0-32,258,64,3,20,slate)
    st+=steam([-30,56,58],[-30,y0,58],[-30,y0,46])+steam([36,56,58],[36,y0,58],[36,y0,52])
    st+=tube(-84,y0,46,20,46,blue)+tube(-38,y0,46,7,16,slate)+tube(-22,y0,46,20,40,snow)+ring(-20,y0,46,22,steel,'x',4)+ring(12,y0,46,22,steel,'x',4)+tube(18,y0,46,7,10,slate)+
      tube(28,y0,46,26,42,snow)+ring(30,y0,46,28,steel,'x',4)+ring(64,y0,46,28,steel,'x',4)+tube(70,y0,46,7,12,slate)+box(84,y0-40,74,80,8,34,steel)+tube(82,y0,46,36,78,snow)+ring(84,y0,46,38,steel,'x',4)+ring(154,y0,46,38,steel,'x',4)
    s+=put(-110,30,300,180,area('st',st),[[-100,40,280,10,3,67],[-84,y0-20,152,40,10,68],[82,y0-38,78,76,3,84]])
    // 기계식 냉각탑 네 칸. 복수기를 데운 물을 식힌다
    let tower=pad(262,-150,112,352)
    for(let i=0;i<4;i++){
      const y=-140+i*84
      tower+=volume(272,y,92,80,58,snow)+repeat(6,j=>front(275,y+80,86,6+j*5,2.6,'#8ea5b5')+right(364,y+3,74,6+j*5,2.6,'#7b93a4'))+right(364,y,80,46,5,mint[1])+
        cyl(318,y+40,33,58,22,'#d9e4eb')+at(318,y+40,79,'<g transform="scale(1 .47)"><use href="#rotor"/></g>',1.5)
    }
    s+=put(190,120,71,30,line('#2e6f93',13,[192,128,9],[272,128,9])+line('#57a9d4',9,[192,128,10],[272,128,10])+line('#2e6f93',13,[192,146,9],[272,146,9])+line('#7cc4e6',9,[192,146,10],[272,146,10]))
    s+=put(262,-150,112,352,area('ctower',tower),[0,1,2,3].map(i=>[272,-140+i*84,92,80,0,80]))
    // 승압 변압기와 송전선
    let step=pad(-330,30,170,150)
    for(let i=0;i<2;i++){
      const x=-312,y=42+i*68
      step+=volume(x,y,86,46,42,steel)+box(x-2,y-2,90,50,42,4)+repeat(9,j=>box(x+4+j*9,y+44,5,9,4,34,slate))+
        repeat(3,j=>cyl(x+14+j*27,y+18,6,46,26,'#e4eef4','#3d5c73')+repeat(4,k=>cyl(x+14+j*27,y+18,8,48+k*6,1.6,'#69919a','#3a6b7c')))+box(x+98,y+4,34,34,3,30,snow)
    }
    step+=repeat(3,j=>line('#516478',1.3,[-298+j*27,60,73],[-443+j*3,60,80+j*23]))
    s+=put(-330,30,170,150,area('step',step),[0,1].map(i=>[-312,42+i*68,86,46,0,46]))+trunk(-470,[-200,60,320])
    return s+lamps('thermal')
  }
  function turbine(x,y){
    const blades=repeat(3,i=>group(path('M-3 0L-9 -32 -3 -103Q1 -122 2 -95L6 -31 3 0Z','#fcffff','#a5bdcf',1.3)+
      path('M-4 -91L2 -91 2 -98 -3 -98Z','#ee7955')+path('M-5 -77L3 -77 3 -82 -5 -82Z','#ee7955'),'transform="rotate('+i*120+')"'))
    return cyl(x,y,23,0,7,'#eef2fa')+polygon('#f9fdff',[x-8,y,7],[x+8,y,7],[x+3,y,164],[x-3,y,164])+
      line('#bed0df',3,[x+8,y,7],[x+3,y,164])+box(x-8,y-19,16,30,163,12,steel)+
      front(x-4,y,8,9,16,'#8197ad')+front(x-3,y,6,9,14,'#e2ebf3')+
      repeat(4,i=>right(x+8,y-16+i*3,1.5,166,6,'#476078'))+
      cyl(x,y-13,2.5,175,4,'#ffb16c','#ec6346')+
      at(x,y+10,169,'<g transform="skewY(17)"><g class="spin slow">'+blades+'</g></g><circle r="9" fill="#b6c8d6"/><circle r="7" fill="white"/>')
  }
  function hydrogen(){
    let s=pad(-259,-149,514,307)
    // Electrolyzer trains and header pipes in an open-sided process building.
    s+='<g data-open="water">'+box(-240,-129,476,259,3,11,steel)+top(-236,-124,468,248,14,'url(#floorGrid)')+
      box(-240,-129,476,8,14,101,snow)+front(-240,-121,476,87,15,mint[1])+label(-74,-120,62,21,'H₂    /   01','#25718d')
    for(let j=0;j<2;j++){
      const y=-90+j*114
      s+=repeat(2,k=>box(-223,y+8+44*k,417,8,14,11,slate))
      for(let i=0;i<3;i++){
        const x=-224+i*140
        s+=box(x,y,108,63,25,51,slate)+repeat(13,a=>box(x+7+a*7.3,y,4,65,25,53,steel))+
          box(x,y-3,8,70,24,56,mint)+box(x+101,y-3,8,70,24,56,mint)
        s+=repeat(2,k=>line('#e2f0f6',4,[x+9,y+67,31+k*38],[x+104,y+67,31+k*38]))
      }
      s+=line('#2a9cc7',7,[185,y+23,53],[213,y+23,53],[213,y+23,91],[213,-106,91])
    }
    s+=line('#e4f1fd',9,[214,-106,88],[-215,-106,88],[-215,-106,115])
    s+='</g><g data-open="tank">'+pad(366,-145,238,287)
    for(let i=0;i<4;i++){
      const x=420+i%2*110,y=-62+Math.floor(i/2)*127
      s+=cyl(x,y,55,0,13,'#91a8b5')+cyl(x,y,49,13,33,'#f5fafc')+
        cyl(x,y,49,46,12,'#46b5c6','#3c96ad')+cyl(x,y,49,58,69,'#f8fdff')+
        cyl(x,y,15,127,6,'#e9f7ff')+cyl(x,y,6,133,13,'#45788c')+
        line('#618599',5,[x,y,142],[x+28,y,142],[x+28,y,131])+
        cyl(x+28,y,9,127,5,'#85acbd')+cyl(x,y,10,146,3,'#23a9b2','#288399')+label(x-19,y+17,84,19,'H₂','#216587')
    }
    for(const y of [-62,65])s+=line('#547d96',6,[420,y,136],[530,y,136])+
      line('#b8e8ec',2,[420,y,138],[530,y,138])
    return s+'</g>'+area('fuel',building(2,199,219,98,62,1,mint))
  }
  function renewables(){
    let s=ground('url(#lawn)')
    if(!calm)s+=top(-1800,-1320,3200,893,0,'#85d2e3')+top(-1800,-427,3200,18,0,'#e9e3c5')+
      repeat(180,i=>top(-1400+i*15,-446-i*i%650,18+i%36,1.6,0,'#c0ebee'))
    s+=grove(-960,-394,1365,82,1.15)+grove(-903,-309,230,714)
    if(!calm)s+=repeat(16,i=>top(-726,-307+i*31,962,16,0,'#cce99666'))
    s+=road(-1380,181,2760,50)+(calm?road(91,-1560,1741,44,true):road(91,-326,507,44,true))+road(-1450,493,2900,54)
    s+=traffic(-1000,194,2200,false,3,26,10)+traffic(101,-322,498,true,1,9,7)
    s+=grove(-540,262,231,178)+grove(361,-333,260,139)+grove(703,-224,432,739)+grove(-390,562,1314,370)
    if(!calm)s+=repeat(2,i=>top(-685,-198+i*247,747,14,0,'#d8dfbd'))+top(52,-198,14,266,0,'#d8dfbd')
    const wind=[[-582,-187],[-304,-222],[-461,55],[17,-184],[-145,46]]
    s+=wind.map(([x,y])=>put(x-8,y-19,16,30,area('wind',shade(x-8,y-6,20,15,170)+turbine(x,y)),[[x-6,y-6,12,12,0,163]])).join('')
    s+=put(-375,87,194,87,area('grid',pad(-375,87,194,87)+pylon(-344,110)+
      repeat(2,i=>{
        const x=-311+63*i
        return volume(x,101,54,53,34,steel)+box(x-2,99,58,57,34,4)+
          repeat(7,j=>box(x+4+j*7,154,4,7,4,25,slate))+
          repeat(3,j=>cyl(x+10+j*16,115,4,38,17,'#c9eeed','#345571')+
            repeat(3,k=>cyl(x+10+j*16,115,6,40+k*5,2,'#82bfc2','#316579')))
      })+repeat(3,i=>line('#465968',1.4,[-360+i*16,110,92],[-333+i*16,112,61],[-301+i*16,115,55],[-238+i*16,115,55]))),[[-311,101,54,53,0,38],[-248,101,54,53,0,38]])
    s+=put(146,-126,510,182,placeGroup(299,-38,.59,hydrogen()),[[157,-114,281,5,0,68],[300,79,129,58,0,40],...[420,530].flatMap(a=>[-62,65].map(b=>[299+.59*a,-38+.59*b,29,0,75]))])
    let panels=pad(-256,258,446,213)
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=-248+i*108,y=267+j*50
      panels+=shade(x,y,102,40,19)+box(x+17,y+13,66,12,3,12,slate)+solar(x,y,102,41,15)
    }
    return s+put(-256,258,446,213,area('solar',panels),[[-248,267,426,191,0,18]])+repeat(3,i=>put(206,271+i*69,49,42,area('inverter',volume(206,271+i*69,49,42,52,snow)+front(209,313+i*69,42,12,24,mint[1])),[[206,271+i*69,49,42,0,52]]))+
      put(330,201,248,226,area('storage',batteries(330,201,3)),cabinets(330,201,3))+grove(355,457,254,26,2)+lamps('renewable')
  }

  function placeGroup(x,y,k,art){
    return at(x,y,0,group(art,'transform="translate(-800 -491)"'),k)
  }
  function works(){
    let s=geometryBackground('#c4d9e4')+top(-1400,-1400,2800,2800,0,'url(#floorGrid)')
    for(let i=-4;i<=4;i++)s+=line('#fff',3,[-1250,i*220],[1250,i*220])
    const zones=[['wafers',-297,-190,.59,blue,fab,'01   WAFER'],['electrodes',229,-185,.55,sun,cellLine,'02   CELL'],['assembly',110,267,.62,mint,phoneLine,'03   MOBILE']]
    for(const [id,x,y,k,c,render,name] of zones){
      const hall=box(-411,-320,817,826,-10,10,snow)+top(-400,-309,797,798,0,'#e5f1f6')+
        box(-411,-320,817,16,0,164,steel)+front(-411,-304,817,118,40,c[1])+label(-378,-304,126,29,name)+
        repeat(10,i=>front(-401+i*80,-304,71,11,96,'#b9dfeb'))+box(-411,-306,12,804,0,74,steel)
      s+=area(id,placeGroup(x,y,k,hall+render(false).replace(/ data-open="[^"]+"/g,'')))
    }
    return s
  }
  // A roofless production hall. Three process flows share walls, not equipment.
  function factoryShell(color,name){
    let s='<rect x="-450" y="-400" width="2500" height="1700" fill="#bbced9"/>'
    s+=top(-1300,-1300,2600,2600,0,'url(#floorGrid)')
    for(let i=-7;i<=7;i++){
      s+=line('#e8f1f5',2,[i*95,-720,0],[i*95,810,0])+line('#e8f1f5',2,[-1010,i*95,0],[980,i*95,0])
    }
    s+=box(-630,-357,1190,15,0,163,snow)+box(-622,-341,16,920,0,163,steel)
    for(let i=0;i<18;i++){
      const x=-605+i*64
      s+=front(x,-342,63,9,140,'#f2f8fb')+front(x+3,-342,58,42,65,'#619ab3')+
        front(x+7,-342,52,47,55,'#a2dbeb')+front(x+32,-342,3,43,63,'#eff7fb')
    }
    s+=front(-587,-342,1146,113,21,color[1])+label(-85,-342,117,16,name)+
      repeat(3,i=>line(i===1?color[2]:'#839daf',8,[-591,-313,146+i*13],[597,-313,146+i*13]))
    s+=repeat(7,i=>box(-566+180*i,-342,12,24,0,156,snow))
    for(const x of [-400,393]){
      s+=top(x,-281,68,782,.1,'#a0bbc9')+top(x,-281,4,782,.2,'#fff')+top(x+64,-281,4,782,.2,'#fff')+
        repeat(14,i=>top(x+32,i*54-281,2,24,.2,'#ffe194'))
    }
    for(let i=0;i<2;i++)s+=top(-745,263+i*65,1520,4,1,'#efa950')
    return s
  }
  function machine(x,y,w,d,h,color=blue){
    let s=volume(x,y,w,d,h,snow)
    s+=front(x,y+d,w,3,8,color[1])+right(x+w,y,d,3,8,color[2])+
      front(x+5,y+d,w-10,18,h*.5,'#47697f')+front(x+8,y+d,w-16,21,h*.5-7,'#87c5d9')
    // Paired service doors, an inspection window and a local control panel.
    s+=front(x+w*.5,y+d,3,20,h*.5-3,'#3c5972')+
      repeat(2,i=>front(x+w*.5-6+i*12,y+d,3,h*.42,9,'#effbff'))+
      polygon('#ffffff47',[x+10,y+d,22],[x+w*.24,y+d,22+h*.4],[x+w*.34,y+d,22+h*.4],[x+w*.21,y+d,22])+
      repeat(3,i=>right(x+w,y+6+i*d*.3,d*.26,19,h*.47,'#7893aa')+
        repeat(4,k=>right(x+w,y+8+i*d*.3,d*.26-5,22+4*k,2,'#466278')))+
      box(x+w-26,y+d,21,3,h-17,15,slate)+front(x+w-24,y+d+3,11,h-13,8,'#79edf1')+
      front(x+w-11,y+d+3,4,h-9,4,'#f6ab51')
    s+=box(x+w-6,y+d-10,3,3,h,21,slate)+box(x+w-7,y+d-11,5,5,h+14,6,mint)
    return s
  }
  function belt(x,y,l){
    return shade(x,y,l,55,38)+repeat(Math.ceil(l/70),i=>box(x+5+i*68,y+38,7,8,0,38,slate))+
      box(x,y,l,53,38,9,steel)+top(x,y+4,l,45,47,'#375465')+repeat(l/12|0,i=>top(x+i*12,y+4,3,45,48,'#7794a5'))
  }
  function operator(x,y,col=blue,k=1,z=0) {
    return at(x,y,z,`<ellipse cy="1" rx="14" ry="6" fill="#34596b33"/><path d="M-5 -17v17m10-17v17" stroke="#375571" stroke-width="6"/>
      <path d="M-6 -32q-5 2 -6 16m17-16q6 4 6 16" stroke="${col[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="-7" y="-35" width="15" height="21" rx="4" fill="${col[1]}"/>
      <circle cy="-41" r="9" fill="#f4c190"/><path d="M-9 -40h17" stroke="#3d6686" stroke-width="4"/>
      <path d="M-11 -43a11 10 0 0 1 22 0Z" fill="#fff"/>`,k)
  }
  function fab(shell=true){
    let s=shell?factoryShell(blue,'WAFER   FAB'):''
    s+=area('air',repeat(5,i=>box(-93+i*101,-330,94,103,151,18,steel)+
      repeat(2,j=>use('ac',-91+i*101+j*46,-321,169,.94))))
    let a=''
    for(const x of [-261,-123,15]){
      a+=machine(x,-223,113,93,100,steel)+cyl(x+52,-176,41,100,15,'#a6c7d8')+cyl(x+52,-176,28,115,12,'#5f839a')+
        cyl(x+52,-176,22,127,3,'#bfdfe7')+cyl(x+52,-176,14,130,4,'#385d77')+
        line('#89b6c1',5,[x+52,-176,133],[x+52,-211,133],[x+52,-211,100])
    }
    s+=area('etch',a)
    s+=area('probe',repeat(2,i=>machine(174+i*98,-203,91,164,66,mint)+
      cyl(220+i*98,-99,46,66,7,'#6d86ad')+box(195+i*98,-157,53,38,66,44,slate)))
    s+=area('euv',machine(-244,-62,232,210,120,blue)+box(-204,-36,151,107,120,36,steel)+
      label(-220,149,94,24,'EUV','#215c93')+repeat(4,i=>box(-223+i*49,151,41,31,27,42,blue))+
      machine(-319,18,65,116,104,steel))
    let pods=belt(49,120,304)
    for(let i=0;i<4;i++){
      const x=62+i*77
      pods+=box(x,123,53,48,48,49,glass)+repeat(6,j=>front(x+3,171,47,53+j*7,2,'#acdaea'))+box(x+13,133,29,28,97,6,blue)
    }
    s+=area('pods',pods)
    s+=area('transport',box(-477,2,1008,16,183,10,slate)+box(-477,2,1008,4,193,5,blue)+
       repeat(3,i=>box(-359+330*i,-9,77,41,152,33,steel)+box(-351+330*i,-4,62,46,109,43,snow)+front(-351+330*i,42,62,120,17,blue[1])))
    s+=operator(27,170,snow,1.4)+operator(-235,218,snow,1.25)+operator(325,-5,snow,1.4)
    return s+area('test',repeat(6,i=>machine(-302+132*i,362,117,104,90,blue)))
  }
  function roller(x,y,z,r,w) {
    return at(x,y,z,`<path d="M0 -${r}l${w} ${w*slope}v${2*r}L0 ${r}A${r*.85} ${r} 0 0 1 0 -${r}" fill="#a0b5c3"/><ellipse cx="${w}" cy="${w*slope}" rx="${r*.86}" ry="${r}" fill="#dfebf2"/><ellipse cx="${w}" cy="${w*slope}" rx="${r*.28}" ry="${r*.32}" fill="#4b647d"/>`)
  }
  function cellLine(shell=true){
    let s=shell?factoryShell(sun,'BATTERY   /   CELL LINE'):''
    s+=area('formation',repeat(5,i=>{
      const x=-259+i*133,y=-244
      return volume(x,y,124,73,141,slate)+box(x,y,124,73,141,6,sun)+
        repeat(8,j=>front(x+4,y+73,116,9+j*16,11,'#263f57')+repeat(10,k=>front(x+8+k*11,y+73,7,9+j*16,9,'#d9e3ea')+front(x+7+k*11,y+73,4,9+j*16,2,'#5af3ab')))
    }))
    let roll=volume(-328,-65,227,255,18,steel)
    for(let i=0;i<3;i++){
      const y=-30+i*89
      roll+=box(-306,y-19,22,38,18,95,sun)+roller(-286,y,76,43,132)+box(-155,y-18,24,36,18,76,sun)
    }
    s+=area('coat',roll)
    s+=area('stack',machine(-39,-32,157,182,101,mint)+box(-29,-24,135,121,101,9,steel)+
      repeat(9,i=>box(-14,-8,96,76,110+i*3,2,i%2?slate:snow)))
    s+=area('seal',machine(187,-21,184,159,101,sun)+belt(178,146,197)+repeat(3,i=>box(188+i*63,150,51,43,47,6,snow)))
    s+=operator(154,117,sun,1.5)+operator(-87,192,sun,1.4)
    s+=area('pack',belt(-307,376,697)+repeat(5,i=>box(-291+i*142,352,104,104,47,10,slate)+repeat(6,j=>box(-287+i*142+j*16,358,13,92,57,19,blue))))
    return s
  }
  function phoneLine(shell=true){
    let s=shell?factoryShell(mint,'MOBILE   /   ASSEMBLY'):''
    s+=area('smt',repeat(4,i=>machine(-238+i*156,-233,127,126,90,mint)+repeat(5,j=>box(-232+i*156+j*23,-109,18,24,22,22,slate))))
    s+=belt(-396,-33,782)+repeat(8,i=>box(-369+i*94,-31,77,46,47,7,mint))
    // Cutaway assembly station. A large teaching model sits on the central inspection jig.
    s+=area('phone',volume(-223,44,413,184,49,snow)+box(-210,51,387,167,49,17,slate)+top(-200,58,364,151,66,'#203347'))
    s+=area('camera',box(-191,68,86,131,66,11,mint)+repeat(3,i=>cyl(-162+(i%2)*33,89+42*i,21,77,13,'#21374b')+cyl(-162+(i%2)*33,89+42*i,15,90,3,'#477fba')+cyl(-162+(i%2)*33,89+42*i,10,93,2,'#122746')))
    s+=area('mobilechip',box(-91,68,232,32,66,7,mint)+repeat(5,i=>box(-86+i*45,70,36,26,73,9,dark)))
    s+=area('cell',box(-90,108,234,90,66,11,steel)+top(-83,115,220,77,77,'#e2eaf1')+top(-69,115,16,77,77,sun[1]))
    s+=area('oled',volume(232,43,111,177,62,steel)+
      repeat(6,i=>box(241,48,94,165,62+i*5,3,dark))+top(247,55,82,150,90,'#2563b6')+cyl(286,121,31,90,1,'#4abdd5'))
    s+=operator(-280,126,mint,1.5)+operator(204,167,mint,1.5)+operator(211,-61,mint,1.5)
    return s+area('phone',belt(-340,376,745)+repeat(6,i=>box(-316+i*111,370,92,64,47,7,slate)+top(-312+i*111,373,84,58,54,'#4471a4')))
  }
  function container(x,y,z,p){
    return box(x,y,94,39,z,37,p)+repeat(14,i=>front(x+4+6*i,y+39,2,z+2,33,'#152e4626'))+
      repeat(2,i=>right(x+94,y+2+18*i,16,z+2,32,p[1])+right(x+94,y+7+i*18,2,z+3,30,'#f4f7f784'))
  }
  function dockCrane(x){
    const y=-70,p=['#ffa886','#f36844','#b1432d']
    let s=''
    for(const a of [0,94])for(const b of [0,119]){
      s+=box(x+a,y+b,15,28,0,22,slate)+box(x+a,y+b,15,14,22,190,p)
    }
    // The trolley travels between two girders. Leave the bay open to the quay.
    for(const a of [0,94]){
      s+=box(x+a,y-96,15,371,212,12,p)
      for(const b of [0,119]){
        s+=repeat(3,i=>right(x+a+15,y+b+3+i*8,4,6,11,'#ffc74a'))
        s+=front(x+a,y+b+14,15,24,7,'#fff2db')
      }
      s+=line('#8e3a2d',6,[x+a+8,y+8,138],[x+a+8,y+65,212],[x+a+8,y+126,138])
    }
    for(const b of [-96,-26,57,119,191,261])s+=box(x+15,y+b,79,14,214,10,p)
    s+=repeat(2,k=>line('#ffe39d',1.8,[x+4+10*k,y+134,22],[x+4+10*k,y+134,211]))+
      repeat(19,k=>front(x+4,y+134,10,28+10*k,1.5,'#fff0cb'))
    for(const a of [7,101]){
      s+=line('#953b2e',10,[x+a,y,224],[x+a,y+84,315],[x+a,y+127,224])+
        line('#486a7e',2,[x+a,y-94,224],[x+a,y+84,315],[x+a,y+270,224])+
        line('#486a7e',1.4,[x+a,y+84,315],[x+a,y+182,224])
    }
    s+=box(x+4,y+103,101,42,189,23,steel)+box(x+9,y+124,39,29,165,27,glass)
    s+=box(x+21,y+99,67,45,225,13,snow)+box(x+7,y+123,43,32,164,5,p)+
      repeat(3,i=>front(x+11+17*i,y+153,3,169,20,'#173957'))+
      repeat(2,i=>right(x+48,y+125+i*24,3,169,20,'#173957'))
    for(const a of [14,93])for(const b of [111,136])
      s+=line('#173957',2,[x+a,y+b,189],[x+a,y+b,123])
    return s+box(x+8,y+108,94,31,118,8,sun)+container(x+8,y+104,81,blue)
  }
  function harbor(){
    let s='<rect x="-450" y="-400" width="2500" height="1700" fill="#80cdd9"/>'
    s+=repeat(185,i=>top(-974+i*12,136+i*i%762,30+i%65,1.5,0,'#d1f6ee'))+
      box(-1400,-1600,2800,1704,-21,21,steel)+top(-1400,-1600,2800,1704,0,'#ccd8dd')+
      road(-1400,-153,2800,66)+road(-1400,-518,2800,55)+grove(-930,-604,1660,69)
    s+=traffic(-1133,-135,2150,false,3,31,12)
    const paints=[blue,mint,sun,snow,slate]
    for(let j=0;j<3;j++)for(let i=0;i<11;i++){
      const x=-731+117*i,y=-403+79*j
      s+=put(x,y,94,39,area('box',repeat(1+((i+j*2)%3),k=>container(x,y,k*37,paints[(i+j+k)%5]))),[[x,y,94,39,0,37*(1+(i+j*2)%3)]])
    }
    s+=[-467,-85,255,484].map((x,i)=>put(x,-45,122,58,area('agv',volume(x,-45,122,58,15,sun)+
      repeat(4,j=>front(x+7+j*29,13,18,0,13,'#1c3750'))+container(x+13,-35,15,paints[i])),[[x,-45,122,58,0,15],[x+13,-35,94,39,15,52]])).join('')
    if(calm)s+=masts.map(([x,y,z])=>put(x-3,y-3,6,6,line('#5b7488',5,[x,y,0],[x,y,z])+line('#8ba3b3',1.6,[x-1,y,0],[x-1,y,z])+box(x-14,y-3,28,6,z,6,slate),[],'mast')).join('')
    s+=lamps('port')+line('#fdf8dc',7,[-1000,96,1],[1200,96,1])+repeat(19,i=>box(-900+i*97,92,14,12,0,7,slate))
    let vessel=polygon('#1f5773',[-423,159],[323,159],[442,233],[326,325],[-423,325])+
      front(-423,325,750,0,73,'#173a5b')+front(-423,325,750,0,11,'#e36148')+
      polygon('#102e4a',[327,325],[442,233],[442,233,73],[327,325,73])+
      polygon('#728da1',[-423,159,73],[323,159,73],[442,233,73],[326,325,73],[-423,325,73])+
      box(-403,178,91,126,73,92,snow)+box(-414,165,112,152,165,23,glass)+box(-414,165,112,152,188,7,snow)+box(-380,226,14,23,195,42,slate)
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)vessel+=repeat(i%3===1?1:2,k=>container(-290+i*101,169+j*47,73+k*37,paints[(i+j+k)%5]))
    vessel+=repeat(11,i=>front(-410+i*10,317,2,165,23,'#ecf1ed'))+
      repeat(15,i=>right(-302,167+i*10,2,165,23,'#ecf1ed'))+
      repeat(3,j=>repeat(6,i=>front(-395+i*13,304,8,93+j*23,10,'#355b72')))+
      line('#f4fafb',3,[-373,238,237],[-373,238,271])+box(-397,234,48,7,250,5,snow)+
      at(-373,238,271,ellipse(0,0,3,3,'#f54f33'))+
      repeat(19,i=>at(-393+i*30,325,51,ellipse(0,0,4,4,'#0b1e34','#b7d3da',1.3)))+
      repeat(2,i=>cyl(346,210+i*50,13,74,13,'#314b5e')+cyl(346,210+i*50,15,87,3,'#ffe082'))+
      repeat(8,i=>line('#f7eded',2,[327+16*i,325-12.8*i,73],[327+16*i,325-12.8*i,86]))+
      line('#f7eded',2,[327,325,86],[442,233,86])
    s+=put(-423,159,865,166,area('ship',vessel+label(188,325,31,26,'CARGO  08')),[[-423,159,750,166,0,73],[-414,165,112,152,73,195],[-380,226,14,23,195,237]])
    return s+[-338,36].map(x=>put(x,-70,109,345,area('crane',dockCrane(x)),[...[0,94].flatMap(a=>[[x+a,-96,15,371,212,224],[x+a,-70,15,28,0,212],[x+a,49,15,28,0,212]]),[x+4,33,101,42,189,212],[x+9,54,39,29,165,192],[x+8,34,94,39,81,126],[x+21,29,67,45,225,238],[x+7,53,43,32,164,169],
      ...[-96,-26,57,119,191,261].map(b=>[x+15,b-70,79,14,214,224]),...[7,101].map(a=>({x:x+a,y:-70,w:0,d:127,hi:315,width:12,pts:[[x+a,-70,224],[x+a,14,315],[x+a,57,224]]})),...[0,94].map(a=>({x:x+a+8,y:-62,w:0,d:118,hi:212,width:8,pts:[[x+a+8,-62,138],[x+a+8,-5,212],[x+a+8,56,138]]}))])).join('')
  }
  // LNG receiving berth. The ship's domes cover independent Moss spheres.
  function lngTerminal(membrane=false){
    const teal=['#58cabd','#137e80','#0d515e']
    const pipe=(...pts)=>line('#49677c',9,...pts)+line('#c3dde6',6,...pts)+line('#f7ffff',1.6,...pts)
    const railing=(x,y,z,length)=>repeat(1+Math.floor(length/18),i=>line('#f7f9ea',1.6,[x+i*18,y,z],[x+i*18,y,z+11]))+
      line('#fff8d7',2,[x,y,z+11],[x+length,y,z+11])
    let s=geometryBackground('#66bbce')+
      '<defs><radialGradient id="moss" cx=".32" cy=".2" r=".78"><stop stop-color="#fff"/><stop offset=".53" stop-color="#edf6fc"/><stop offset=".89" stop-color="#a1bccc"/><stop offset="1" stop-color="#7899b0"/></radialGradient></defs>'+
      repeat(230,i=>top(-1250+i*12,-70+(i*i*23)%1031,12+i%49,1.7,0,i%3?'#a0e0e6':'#53b2c8'))+
      repeat(75,i=>at(-700+19*i,346+i*i%330,0,path('M0 0q7 -3 14 0t14 0','none','#bcf3f077',1.8)))+
      box(-1500,-1700,3000,1614,-21,21,steel)+top(-1500,-1700,3000,1614,0,'#afd3bc')+
      grove(-850,-680,1680,154,.8)+road(-1450,-512,2800,64)+traffic(-820,-492,2050,false,1,28,8)+
      pad(-670,-425,1370,320)+road(-615,-182,1180,42)+
      (calm?lamps('lng',.8):repeat(18,i=>use('lamp',-600+70*i,-128,0,.8)))
    if(!calm)for(const x of [-580,510])s+=building(x,-390,158,159,67,2,teal)
    // Two land tanks with concrete walls, walkways and risers.
    const tank=at(0,0,0,ellipse(13,20,113,48,'#22405431'))+
      cyl(0,0,106,0,9,'#9faeba','#7a93a2')+cyl(0,0,100,9,115,'#ecf4f7')+
      cyl(0,0,100.5,40,8,'#34a6a4','#229399')+
      at(0,0,124,ellipse(0,0,99,46,'#edf5f9','#a3b6c2',2)+ellipse(0,-6,86,41,'#f6fbff')+
        repeat(18,i=>{const a=i*Math.PI/9;return path('M0 -12L'+n(95*Math.cos(a))+' '+n(44*Math.sin(a)),'none','#b8cdd9',1.2)})+
        ellipse(0,-12,99,46,'none','#92784a',1.7)+repeat(36,i=>move(99*Math.cos(i*Math.PI/18),46*Math.sin(i*Math.PI/18),rect(-.8,-12,1.6,12,'#ab8c5b'))))+
      cyl(0,0,18,135,9,'#6b929f')+box(-8,-8,16,16,144,8,steel)+
      repeat(2,i=>pipe([i*13,0,149],[i*13,76,149],[i*13,76,21],[i*13,104,21]))+
      at(0,0,0,rect(50,-86,3,121,'#587185')+rect(60,-89,3,121,'#587185')+
        repeat(19,i=>rect(50,-84+i*6,13,1.5,'#687f8b')))
    s+='<defs>'+symbol('shoreTank',tank)+'</defs>'
    for(const x of [-251,-32])s+=put(x-106,-411,212,212,area('terminaltank',use('shoreTank',x,-305)+label(x+5,-238,79,17,'LNG  0'+(x< -100?1:2),'#276073')),[[x,-305,100,0,124]])
    // Elevated pipe rack spans the service lane.
    s+=put(-525,-122,967,24,repeat(17,i=>box(-524+i*60,-122,5,24,0,27,slate))+
      repeat(3,i=>pipe([-525,-118+i*8,28],[442,-118+i*8,28],[442,-205,28]))+
      repeat(2,i=>pipe([-251+219*i,-201,21],[-251+219*i,-201,62],[-251+219*i,-116,62],[-251+219*i,-116,28])))
    let rack=volume(133,-390,260,171,15,slate)
    for(let i=0;i<4;i++){
      const x=144+62*i
      rack+=box(x,-354,54,122,15,91,glass)+repeat(9,j=>front(x+2+6*j,-232,2,18,87,'#dbf4f8'))+
       repeat(12,j=>right(x+54,-350+j*10,3,15,90,'#7cc0d7'))+
       box(x-2,-357,58,128,106,7,snow)+box(x+4,-353,46,120,113,4,teal)+
       pipe([x+27,-225,18],[x+27,-208,18],[x+27,-208,33])
    }
    rack+=pipe([141,-208,33],[442,-208,33],[442,-205,28])+
      pipe([140,-258,121],[423,-258,121],[423,-258,34],[423,-332,34],[1200,-332,34])+
      repeat(10,i=>box(425+48*i,-339,9,13,0,30,slate))+railing(133,-221,16,258)
    s+=put(133,-390,260,171,area('regas',rack),[[142,-357,240,128,0,117]])
    let jetty=''
    // Access trestle, dolphins, fenders and a bank of articulated loading arms.
    for(const x of [-360,-246,229,345])jetty+=box(x,65,50,53,-25,52,steel)+box(x,112,50,8,-27,57,dark)+
      cyl(x+24,88,10,27,14,'#ffe29d','#ec9a3b')+line('#6d7b79',2,[x+24,88,35],[x+74,167,81])
    jetty+=box(-77,-100,180,210,-11,28,steel)+box(-114,34,245,91,-22,47,slate)+
      top(-114,34,245,91,25,'#d5e3e6')+box(-105,42,55,60,25,42,snow)+box(-108,39,61,66,67,9,teal)+
      right(-50,46,52,46,16,'#346884')+repeat(4,i=>right(-50,48+14*i,2,46,16,'#eef7ff'))+
      repeat(2,i=>box(-67+156*i,-88,4,121,17,6,sun))
    let arms=''
    for(let i=0;i<3;i++){
      const x=-25+i*47
      arms+=pipe([x,-108,28],[x,62,35],[x,62,91])+cyl(x,62,18,25,9,'#dcebf2')+
        cyl(x,62,11,34,108,'#f9b139','#eb8830')+cyl(x,62,13,92,8,'#ffe7ac','#d64c25')+box(x-9,-1,18,24,51,32,dark)+
        line('#90492b',16,[x,8,75],[x,113,205],[x,159,103])+
        line('#ffac37',12,[x,8,75],[x,113,205],[x,159,103])+
        line('#ffe6aa',3,[x-4,8,75],[x-4,113,205],[x-4,159,103])+
        line('#304860',2,[x,8,75],[x,30,164],[x,113,205])+
        at(x,113,205,ellipse(0,0,10,10,'#476274','#ffb444',3))+at(x,62,142,ellipse(0,0,12,12,'#435169','#ffe09d',3)+ellipse(0,0,6,6,'#f69128'))
    }
    s+=put(-360,-100,780,220,jetty)+put(-43,-108,130,267,area('unloader',arms))
    // Hull, accommodation block aft, and a service platform at the bow.
    const hull=(z,h,c,b)=>front(-409,311,761,z,h,c)+polygon(b,[352,311,z],[473,218,z],[473,218,z+h],[352,311,z+h])
    let ship=polygon('#23688166',[-405,167],[472,217],[475,253],[358,338],[-396,338])+
      hull(0,14,'#c04b3b','#933837')+hull(14,55,'#0b555f','#09394a')+hull(69,11,'#21a59b','#17827e')+
      polygon('#80b5b5',[-409,141,80],[337,141,80],[473,218,80],[352,311,80],[-409,311,80])+
      repeat(17,i=>at(-394+i*35,311,50,ellipse(0,0,3,3,'#092e3f','#c0e8e6',1.3)))+
      label(228,311,30,28,'LNG   01')+
      repeat(4,i=>front(-356+i*154,311,36,24,3,'#98dcd5')+front(-339+i*154,311,2,15,20,'#98dcd5'))+box(326,169,46,105,80,12,teal)+
      repeat(2,i=>cyl(351,191+i*58,12,92,9,'#25405c'))+line('#fff',3,[402,218,80],[402,218,143])
    const bridge=box(-393,165,93,123,80,89,snow)+
      repeat(4,j=>repeat(6,i=>front(-388+14*i,288,8,92+18*j,8,'#45768c'))+box(-396,288,99,5,88+18*j,2,snow))+
      box(-400,144,107,155,169,19,glass)+repeat(12,i=>right(-293,146+12*i,2,169,19,'#fff'))+
      repeat(4,j=>repeat(7,i=>right(-300,173+i*15,8,94+18*j,7,'#44738a')))+
      box(-403,142,113,160,188,6,snow)+box(-388,178,33,38,194,39,teal)+box(-388,178,33,38,233,9,dark)+
      line('#fcffff',3,[-317,245,193],[-317,245,250])+box(-338,242,42,6,230,4,steel)+at(-317,245,250,ellipse(0,0,4,4,'#ef6244'))
    const dome=ellipse(0,4,81,35,'#16585b62')+ellipse(0,0,76,34,'#59858e')+
      path('M-73 0A73 73 0 0 1 73 0A73 33 0 0 1 -73 0','url(#moss)','#95afbf',1.3)+
      repeat(7,i=>path('M0 -67 Q'+((i-3)*32)+' -46 '+((i-3)*22)+' '+(32-2*(i-3)**2),'none','#8aa9b85e',1))+
      path('M-72 -5A72 32 0 0 0 72 -5','none','#8ba9bc',2)+ellipse(0,-71,12,5,'#5a8791')+rect(-6,-80,13,9,'#457581',2)+rect(-8,-82,17,4,'#ffd274',2)
    ship+=box(-39,142,123,27,80,20,steel)+repeat(3,i=>cyl(-25+i*47,157,9,100,7,'#ffc75a'))
    if(membrane){
      // Raised, chamfered trunk deck over hull-supported cargo spaces.
      for(const x of [-286,-128,30,188]){
        ship+=box(x,174,146,108,80,11,teal)+
          polygon('#68b8af',[x,282,91],[x+146,282,91],[x+137,263,112],[x+9,263,112])+
          polygon('#337d83',[x+146,174,91],[x+146,282,91],[x+137,263,112],[x+137,194,112])+
          top(x+9,194,128,69,112,'#b1e0d5')+
          repeat(9,j=>line('#458e92',2,[x+13+15*j,282,91],[x+13+15*j,263,112],[x+13+15*j,195,112]))+
          box(x+51,207,39,38,112,5,snow)+cyl(x+71,227,13,117,9,'#f7c774','#287980')+
          line('#34546c',2,[x+22,220,112],[x+22,220,144])+cyl(x+22,220,4,144,5,'#f7bc57')
      }
      ship+=pipe([-279,252,121],[313,252,121])+railing(-268,262,112,575)
    }else for(const x of [-212,-54,104,262])ship+=at(x,227,80,dome)
    ship+=repeat(24,i=>box(-278+i*26,289,4,14,80,9,slate))+
      pipe([-284,292,92],[324,292,92])+pipe([-284,302,89],[326,302,89])+
      repeat(4,i=>box(-219+i*158,286,16,18,93,8,sun))+
      railing(-403,311,80,750)+
      repeat(4,i=>pipe([-212+158*i,227,membrane?130:163],[-212+158*i,250,membrane?130:163],[-212+158*i,288,membrane?108:132],[-212+158*i,294,96]))+
      repeat(2,i=>line('#fffae0',2,[352+i*36,311-i*28,80],[352+i*36,311-i*28,93],[406+i*36,269-i*28,93]))
    return s+put(-409,141,885,170,area('carrier',ship),[[-409,141,746,170,0,80],...(membrane?[]:[-212,-54,104,262].map(x=>[x,227,70,80,122]))])+put(-403,142,113,160,area('propulsion',bridge),[[-403,142,113,160,80,194],[-388,178,33,38,194,242]])
  }

  function railway(){
    let s=ground('url(#lawn)')
    s+=grove(-1130,-824,1900,237)+road(-1320,-451,2640,67)+traffic(-1160,-435,2300,false,2,23,15)
    if(!calm)for(let j=-5;j<5;j++)s+=building(197*j,-342,156,120,76+Math.abs(j%3)*55,3+Math.abs(j%3)*2,steel)
    s+=grove(-942,-202,1690,56,1.6)+top(-1200,-127,2400,518,0,'#92a3ad')
    for(const y of [-99,26,291]){
      s+=repeat(88,i=>top(-1100+i*25,y,10,79,1,'#6f7783'))+
        repeat(2,i=>box(-1170,y+13+i*48,2400,5,1,6,slate)+top(-1170,y+13+i*48,2400,5,7,'#dde9ed'))
    }
    // 전차선 기둥과 선로 위의 열차는 한 덩어리다
    let line1=''
    for(let i=-3;i<=3;i++){
      const x=243*i
      line1+=box(x,-106,7,7,0,179,slate)+box(x,-107,8,185,173,5,slate)
    }
    line1+=area('wire',line('#374c6a',2.8,[-1133,61,147],[1100,61,147])+line('#425e73',1.6,[-1133,61,169],[1100,61,169])+
      repeat(35,i=>line('#718497',1,[i*62-1080,61,147],[i*62-1080,61,169])))
    for(let i=-2;i<=1;i++){
      const x=284*i-141,y=18
      line1+=area('bogie',repeat(2,j=>box(x+25+172*j,y+11,68,76,8,28,dark)+
        repeat(2,k=>at(x+39+j*172+k*40,y+88,21,ellipse(0,0,11,12,'#172c46','#b2c4d3',2)+ellipse(0,0,5,5,'#7891a4')))))
      line1+=area('train',box(x,y,275,90,36,63,snow)+front(x,y+90,275,41,11,blue[1])+front(x,y+90,275,62,27,'#426580')+
        repeat(10,j=>front(x+7+j*27,y+90,20,65,21,'#244d6a'))+
        repeat(2,j=>front(x+29+j*185,y+90,33,38,55,'#8ba8be')+front(x+44+j*185,y+90,2,38,55,'#496479'))+
        repeat(2,j=>front(x+32+j*185,y+90,11,64,19,'#315978')+front(x+48+j*185,y+90,11,64,19,'#315978'))+
        box(x+42,y+13,103,64,99,9,steel)+
        repeat(2,j=>cyl(x+67+j*52,y+45,21,108,3,'#496983')+
          at(x+67+j*52,y+45,111,'<g transform="scale(1 .47)"><use href="#rotor"/></g>',.91))+
        repeat(6,j=>top(x+232+j*5,y+15,3,60,99,'#9db6c7'))+box(x+275,y+5,9,80,37,48,dark))
      line1+=area('wire',line('#2d4d60',5,[x+171,61,99],[x+213,61,123],[x+182,61,147])+line('#2d4d60',5,[x+182,26,147],[x+182,90,147]))
    }
    line1+=area('train',polygon('#f8fbff',[420,18,99],[473,18,99],[546,18,60],[546,108,60],[473,108,99],[420,108,99])+
      polygon('#d5e4ed',[420,108,36],[546,108,36],[546,108,60],[473,108,99],[420,108,99])+
      polygon('#284c70',[480,18,95],[520,18,74],[520,108,74],[480,108,95])+front(420,108,126,41,11,blue[1])+right(546,18,90,36,24,'#a4bac8')+
      polygon('#355975',[432,108,64],[432,108,89],[476,108,89],[505,108,64])+
      line('#aac4d1',2,[479,63,95],[520,63,74])+
      repeat(2,i=>line('#172f48',2,[517,31+i*43,76],[509,51+i*43,80],[495,48+i*43,87])+
        right(546,24+i*58,20,44,11,'#143957')+right(546,27+i*58,14,47,5,'#fff4ae'))+
      box(546,50,6,26,36,9,dark))
    s+=put(-1133,-107,2300,215,line1,[[-709,18,1129,90,20,99],[420,18,126,90,20,60]])
    s+=put(-1180,131,2400,118,box(-1180,131,2400,118,0,29,snow)+top(-1180,139,2400,9,29,'#ffbd41')+top(-1180,233,2400,9,29,'#ffbd41'),[[-1180,131,2400,118,0,29]])
    s+=repeat(15,i=>put(-594+i*84,155+i*i%53,12,12,operator(-588+i*84,161+i*i%53,[slate,blue,sun][i%3],.81,29)))
    s+=lamps('rail')+put(-210,422,194,100,area('traction',volume(-210,422,194,100,75,steel)+repeat(4,i=>use('ac',-204+i*46,448,75,.86))),[[-210,422,194,100,0,75]])
    return s+put(80,420,300,111,area('grid',pylon(116,461)+building(207,420,173,111,48,1,steel)),[[207,420,173,111,0,48]])+grove(-233,551,860,195)
  }

  // In orbital and underwater scenes the camera faces the subject directly.
  const move=(x,y,art,extra='')=>group(art,'transform="translate('+x+' '+y+') '+extra+'"')
  const path=(d,fill,stroke='none',width=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  const ellipse=(x,y,rx,ry,fill,stroke='none',width=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  const rect=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+r+'"/>'
  const gradient=(id,...colors)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
  function orbit(){
    let s=gradient('space','#07102b','#112d54','#2876ae')+geometryBackground('url(#space)')+
      repeat(415,i=>ellipse(-440+i*941%2489,-397+i*i*53%1403,1+i%3*.35,1+i%3*.35,['#a6cdff','#fff9','#fff'][i%3]))+
      gradient('earth','#60caf4','#267ac3','#134889')+
      '<clipPath id="limb"><circle cx="585" cy="2260" r="1760"/></clipPath>'+
      repeat(7,i=>ellipse(585,2260,1762+i*4,1762+i*4,'none','#8ce3ff33',9))+
      ellipse(585,2260,1760,1760,'url(#earth)','#d8f7ff',7)
    s+='<g clip-path="url(#limb)">'+path('M-500 990L80 670 316 630 362 689 489 689 522 713 611 723 650 799 593 846 366 835 339 978 192 1020 98 1300H-500Z M937 543L1148 598 1149 660 1082 688 1124 731 1241 692 1488 749 1630 900 1590 1273 1297 1120 1177 844 1083 824 931 658 857 596Z','#38949c')+
      repeat(82,i=>move(i*149%2020-300,543+i*i*7%637,repeat(5,j=>ellipse(j*27,j*j*.7,39+i%60,4+(j+i)%10,'#defaff65')),'rotate('+(i%28-14)+')'))+'</g>'
    s+=path('M-40 560Q830 -68 1800 237','none','#bce5ff49',2)
    // 스타십: 강판 면을 이쪽으로 돌리고 날며 화물 도어로 납작한 위성을 내보낸다. 가로 8px = 1m, 플랩과 도어의 자리는 구조도와 같다
    const shell='M0 -36H306C352 -36 400 -24 417 -6Q421 0 417 6C400 24 352 36 306 36H0Z'
    const flap=(d,face)=>path(d,face,'#1c2836',2.5)
    const starlink=(x,y,turn,k)=>move(x,y,path('M-27 -7L21 -14 29 6 -19 13Z','#eef4f8')+path('M-15 -5.500L10 -9 15 3.500 -10 7Z','#2656a8')+
      path('M-7 -6.500l5 12.500M1 -7.500l5 12.500','none','#7fb2ee',1.2),'rotate('+turn+') scale('+k+')')
    s+=gradient('hull','#8fa3b6','#f4f9fc','#dfe8ef','#b3c2d0','#8598ab')+'<clipPath id="ship"><path d="'+shell+'"/></clipPath>'+
      area('starship',move(176,322,
        flap('M1 -34L1 -59 59 -59 97 -35Z','#7f93a6')+flap('M342 -31L337 -57 355 -57 390 -20Z','#7f93a6')+
        path(shell,'url(#hull)')+group(
          repeat(20,i=>rect(14.700*i+13,-36,1.300,72,'#73889b66'))+rect(0,-36,26,72,'#5f738633')+
          // 돔을 용접한 자리의 보강재 띠 셋: 바닥에서 5.5, 22.4, 31.7m
          repeat(3,i=>rect([40,176,250][i],-36,[8,6,6][i],72,'#66798c88')+repeat(24,j=>rect([40,176,250][i],-35+3*j,[8,6,6][i],1.100,'#eef4f8b0')))+
          path('M0 27H296L318 14 344 9 372 -20 379 -36H430V40H0Z','#1d2936')+path('M0 32H306Q352 31 398 14','none','#3f5266',2)+
          rect(27,-26,249,5,'#a9bac9',2)+rect(27,-22,249,1.500,'#5f7386')+rect(27,-6,249,5,'#a9bac9',2)+rect(27,-2,249,1.500,'#5f7386')+
          repeat(3,i=>rect([27,136,228][i],-28,[22,24,48][i],9,'#bccad6',2)+rect([27,136,228][i],-8,[22,24,48][i],9,'#bccad6',2))+
          rect(278,-35,8.500,52,'#0b1a2b',4)+rect(281,-27,3,36,'#e8f1f7',1),'clip-path="url(#ship)"')+
        path('M8 -30H300C340 -30 372 -22 392 -13','none','#ffffff88',2.500)+
        flap('M1 34L1 59 59 59 97 35Z','#c3d0dc')+path('M8 40V53H56L82 40','none','#eef4f8aa',2)+
        flap('M342 23L337 44 355 44 390 13Z','#c3d0dc'),'rotate(-22) scale(.98)')+
        area('starlink',starlink(425,140,-20,.9)+starlink(470,98,-27,.78)+starlink(520,64,-33,.66)))
    s+=area('booster',move(114,474,
      rect(-16,-111,32,222,'#9ba9b8',3)+rect(-9,-110,11,218,'#d7e0ea',2)+
      repeat(15,i=>rect(-16,i*14-96,32,1,'#64768b'))+
      rect(-17,-109,34,9,'#344052')+rect(-31,-91,62,7,'#536172',2)+
      rect(-16,101,32,13,'#2a3543')+
      repeat(3,i=>move(i*9-9,114,path('M-4 0L0 33L4 0Z','#ffab62')+rect(-4,0,8,5,'#444b58'))),
      'rotate(16)'))
    const wing=rect(0,-10,420,20,'#93b5d3')+repeat(3,i=>move(48+133*i,-95,
      rect(0,0,129,190,'#c7ebff',3)+rect(4,4,121,182,'#15377d')+
      repeat(7,j=>repeat(5,k=>rect(7+k*23.8,7+j*25.2,22,23,(j+k)%3?'#275bb3':'#3675cb',2)))+
      rect(61,3,3,184,'#b0d6ff')+rect(5,92,119,3,'#a3d5ff')+
      repeat(2,j=>rect(-7,22+j*127,14,17,'#5082b4',3)+rect(-5,25+j*127,10,9,'#d8ecff',2))+
      path('M4 12L108 4H124V33L4 114Z','#cff5ff16')))
    s+=area('wing',move(911,354,wing,'rotate(-16) skewX(9)')+move(676,437,wing,'rotate(-16) scale(-1 1) skewX(-9)'))
    const gold=gradient('foil','#ffe29a','#e9a335','#ac6024')
    s+=gold+area('sat',path('M586 302L830 233 1000 330 745 412Z','#e4f2fa')+
      path('M586 302L745 412 784 577 626 460Z','url(#foil)')+path('M745 412L1000 330 1032 498 784 577Z','#7b96bb')+
      repeat(8,i=>path('M'+(592+i*19)+' '+(313+i*13)+'l37 146','none','#ffdb77',3))+
      move(759,423,rect(0,0,230,148,'#e5eef7')+rect(9,9,211,130,'#304b6a')+
        repeat(3,i=>rect(17+i*36,20,30,107,'#839fb9')+rect(22+i*36,29,19,4,'#93ffde')),'matrix(1 -.32 .2 1 0 0)')+
      repeat(3,i=>path('M'+(598+i*12)+' '+(344+i*48)+'l146 101','none','#9c631e',2))+
      move(759,423,repeat(3,i=>move(17+i*36,20,repeat(7,j=>rect(4,28+j*8,22,3,'#354e6d'))+
        rect(6,92,18,9,'#adc4d6',2)))+path('M32 98v38h88v-32','none','#ffce62',4),'matrix(1 -.32 .2 1 0 0)')+
      path('M897 296L892 270 906 265 913 301Z','#7997b8')+ellipse(899,267,24,9,'#8caac9')+
      ellipse(898,262,24,9,'#f4faff')+path('M899 261l-9 -26','none','#c5d6e3',4)+ellipse(889,234,5,5,'#f8cb74')+
      path('M673 301L797 265 883 314 745 354Z','#b6cce1')+path('M694 304L794 275 855 310 750 340Z','#496586'))
    s+=area('wheel',move(925,444,ellipse(0,0,58,57,'#16273b','#98b9df',6)+ellipse(0,0,44,44,'#6b88ae','#d8e6f4',8)+
      group(repeat(6,i=>group(rect(-5,-37,10,35,'#c9dceb'),'transform="rotate('+i*60+')"')),'class="spin"')+ellipse(0,0,16,16,'#f5ba4f'),'rotate(-22) scale(.87 1)'))
    s+=area('scope',path('M621 375Q647 335 716 383L775 441 682 574 539 515Z','#d6e7f6')+
      repeat(4,i=>ellipse(693-i*26,420+i*24,78,76,i%2?'#536f96':'#86a1bf','#d9e7f3',5))+
      ellipse(600,505,79,74,'#182f4d','#bcd3e9',9)+ellipse(600,505,57,55,'#164977','#051d36',11)+
      repeat(12,i=>move(600,505,ellipse(0,68,3,3,'#b8d6e9'),'scale(1 .95) rotate('+i*30+')'))+
      ellipse(600,505,40,39,'#0a294e')+ellipse(580,483,20,12,'#86e4ffb0')+ellipse(620,526,8,8,'#e9fff9'))
    return s
  }
  function ocean(){
    let s=gradient('sea','#1eabbc','#096488','#073552','#071932')+geometryBackground('url(#sea)')+
      repeat(10,i=>path('M'+(i*210-180)+' -405l-410 1130 305 -130 166 -1000Z','#bdffff0a'))+
      repeat(148,i=>ellipse(-60+i*57%1800,28+i*i*43%677,2,2,'#affdff50'))+
      repeat(21,i=>move(160+i*143%1450,148+i*i*29%240,path('M-16 0Q0 -11 15 0Q0 10 -16 0L-23 6V-6Z','#072f4e80'),'scale('+(i%3*.36+.52)+')'))+
      path('M-500 627Q100 339 420 545T1220 491T2100 505V1350H-500Z','#124866')+
      path('M-490 685Q225 414 801 617T2110 497V1350H-490Z','#237589')+
      repeat(95,i=>ellipse(-140+i*79%1910,655+i*i*11%440,5+i%27,3+i%12,i%2?'#328b96':'#16586f'))
    for(const [x,y,k] of [[178,634,1],[1290,720,1.6],[386,804,.86],[1530,589,.7]]){
      s+=move(x,y,repeat(9,i=>group(path('M0 0q-16 -35 7 -68t1 -43M0 -38l-18 -28M7 -68l15 -12','none',i%2?'#ef8363':'#f6ad7e',6),'transform="rotate('+(i*16-67)+') scale('+(1-i%4*.13)+')"'))+ellipse(0,4,42,12,'#164660'),'scale('+k+')')
    }
    const cable='M-500 596Q0 738 427 640C740 571 958 813 1281 652L2071 478'
    s+=area('subsea',path(cable,'none','#092f48',27)+path(cable,'none','#f59a44',16)+path(cable,'none','#ffdb8d',5))
    s+=area('amp',move(1030,707,rect(-155,-21,310,42,'#233c4e',21)+rect(-121,-37,242,74,'url(#silver)',22)+
      repeat(2,i=>rect(i*258-133,-22,8,44,'#b8d5e6',2))+
      repeat(2,i=>rect(i*185-101,-38,16,76,'#df8735',4))+rect(-52,-30,104,60,'#142f48',6)+
      repeat(5,i=>ellipse(-27+i*13,0,17,22,'none','#57dacb',3)),'rotate(-3)'))
    const prop=ellipse(0,0,47,47,'#1b3549','#f5bc47',9)+group(repeat(4,i=>group(path('M0 0Q-17 -3 -11 -31Q10 -27 0 0','#a4cbda'),'transform="rotate('+90*i+')"')),'class="spin"')+ellipse(0,0,10,10,'#fadc82')
    s+=path('M752 337Q1300 109 730 -162T854 -520','none','#081c39',10)
    s+=group(path('M426 367L756 384 571 727 231 724Z','#d4fffc18'),'pointer-events="none"')
    s+=area('rov',rect(491,296,448,191,'#15304c',14)+rect(501,259,437,68,'#ffc542',20)+
      path('M737 262v-12h30v12M744 250v-14h16v14','#38556c')+
      repeat(4,i=>rect(530+i*104,262,7,64,'#d48126')+rect(542+i*104,267,71,6,'#ffe580',2)+
        rect(535+i*104,310,86,8,'#fff0ba',1)+ellipse(533+i*104,283,3,3,'#574338'))+
      repeat(7,i=>rect(664+i*12,284,6,18,'#8f531c',2))+
      rect(531,339,307,119,'#2c6483',12)+rect(568,347,75,96,'#9db9cf',12)+
      repeat(2,i=>rect(568,356+65*i,75,10,'#4b6f84',2))+
      repeat(5,i=>rect(671+i*27,355,18,82,'#163951',4)+rect(674+i*27,365,12,4,'#40879b',1))+
      path('M605 348v-9h212v91q0 22 18 22h22','none','#64c6c6',6)+
      repeat(3,i=>rect(623+i*85,333,8,12,'#a4c4d1',2))+
      repeat(2,i=>rect(514+i*376,317,22,191,'#eea539',3))+rect(462,483,502,28,'#ffcc55',8)+
      rect(466,337,92,103,'#f5a632',13)+ellipse(492,388,34,34,'#091e37','#c7deec',8)+ellipse(492,388,24,24,'#1e456a','#6893a7',3)+
      ellipse(493,389,16,16,'#101e3a')+ellipse(484,382,7,7,'#9beaff')+ellipse(499,395,3,3,'#65a3cc')+
      repeat(4,i=>ellipse(479+63*(i%2),349+77*Math.floor(i/2),4,4,'#704422'))+
      repeat(9,i=>ellipse(484+i*57,496,4,4,'#86622a','#ffe99d',2))+
      ellipse(508,456,15,15,'#f4fffa','#83edff',5)+path('M636 513L565 581 437 557','none','#9cb5c5',21)+
      path('M612 509L559 558 464 542','none','#326183',7)+path('M557 559L512 550','none','#d6e7f0',5)+
      ellipse(632,514,14,14,'#fac456','#38556c',5)+ellipse(565,581,21,21,'#38556c','#fac456',6)+path('M438 558l-37 -17 -23 11 M438 558l-39 24 -21 -13','none','#273d51',11))
    return s+area('prop',move(899,399,prop)+move(1003,404,prop))
  }
  function farm(){
    let s=geometryBackground('#93c36c')+top(-1500,-1230,2900,1214,0,'#c9df7d')+
      top(-1300,46,1430,1130,0,'#eeba52')+top(175,46,1370,1170,0,'#a16b45')
    s+=repeat(48,i=>top(-1350,-25-i*24,2700,14,0,i%3?'#75b761':'#89c366'))+
      repeat(76,i=>top(195,63+15*i,1220,7,0,'#c38e5b')+top(-1250,63+15*i,1370,7,0,'#ffce67'))
    s+=top(-1240,-15,2700,60,0,'#f3dbac')+top(128,-1042,53,2410,0,'#f0d7a5')+
      grove(-990,-620,1650,89,1.6)+grove(-775,-486,69,974)+grove(-628,539,920,94)
    const red=['#fc9476','#d84835','#b03124'],green=['#a5d862','#5b9e36','#3e792f']
    for(let i=0;i<3;i++)s+=put(-563+i*70,-354,66,66,cyl(-530+i*70,-321,47,0,142,'#bacad2')+
      polygon('#738a9d',[-563+i*70,-288,142],[-497+i*70,-354,142],[-530+i*70,-321,190]),[[-530+i*70,-321,47,0,142]])
    s+=put(-637,-246,257,142,volume(-631,-240,244,129,80,red)+polygon('#9d2f20',[-387,-240,80],[-387,-111,80],[-387,-175,151])+
      polygon('#fff3d7',[-637,-175,151],[-380,-175,151],[-380,-104,79],[-637,-104,79])+
      polygon('#c5d4da',[-637,-175,151],[-380,-175,151],[-380,-246,79],[-637,-246,79])+
      front(-565,-111,87,1,73,'#703335')+line('#fff1d6',6,[-565,-111,1],[-478,-111,74])+line('#fff1d6',6,[-565,-111,74],[-478,-111,1]),[[-631,-240,244,129,0,80]])
    const tire=(x,y,r)=>at(x,y,r,ellipse(0,0,r*.88,r,'#183044','#344b58',3)+
      repeat(18,i=>group(rect(-r*.09,-r*1.06,r*.18,r*.25,'#375064',1.5),'transform="scale(.88 1) rotate('+20*i+')"'))+
      ellipse(0,0,r*.54,r*.62,'#ffd56a')+ellipse(0,0,r*.37,r*.43,'#b57228')+
      repeat(6,i=>group(ellipse(0,r*.3,r*.041,r*.045,'#fef4d8'),'transform="scale(.88 1) rotate('+60*i+')"'))+
      ellipse(0,0,r*.14,r*.17,'#e2e9dd'))
    const cab=(x,y,w,d,z,h)=>box(x,y,w,d,z,h,glass)+
      polygon('#b8f2ff69',[x+6,y+d,z+4],[x+w*.5,y+d,z+h-4],[x+w*.8,y+d,z+h-4],[x+w*.4,y+d,z+4])+
      repeat(3,i=>front(x+(w-5)*i/2,y+d,5,z,h,'#24425c')+right(x+w,y+(d-5)*i/2,5,z,h,'#24425c'))+
      line('#1e4359',2,[x+w,y+d*.45,z],[x+w,y+d*.87,z+h*.6])+
      box(x-1,y-1,w+2,d+2,z,7,dark)
    let boom=''
    for(let i=0;i<4;i++){
      const x=-286+i*184
      boom+=tire(x-21,-258,17)+tire(x+21,-258,17)+line('#607b83',6,[x-27,-258,19],[x,-258,128],[x+27,-258,19])
      if(i<3)boom+=line('#dbe7df',8,[x,-258,128],[x+184,-258,128])+
        line('#5a8392',3,[x,-258,128],[x+92,-258,99],[x+184,-258,128])+
        repeat(5,j=>line('#6e91a3',2,[x+j*37,-258,127],[x+j*37,-258,82])+
          group(at(x+j*37,-258,82,path('M0 0L-27 81H29Z','#c8f7ff57')+ellipse(0,81,29,10,'#abf5f873')),'class="mist" style="animation-delay:-'+j*.23+'s"'))
    }
    s+=put(-313,-275,606,34,area('pivot',boom))
    s+=put(-98,-205,230,205,area('tractor',shade(-98,-149,216,98,60)+tire(-44,-155,50)+tire(79,-155,35)+box(-98,-149,214,86,32,41,green)+
      cab(-65,-141,77,72,73,77)+box(-75,-148,93,88,150,10,green)+box(12,-134,96,64,73,25,green)+
      front(12,-70,96,80,5,'#ffe259')+right(116,-130,56,48,24,'#254358')+
      repeat(8,i=>right(116,-127+i*6.8,2,50,20,'#7897a7'))+
      repeat(2,i=>right(108,-130+i*40,14,77,10,'#fffbbe'))+
      cyl(23,-123,6,98,55,'#455667','#203448')+cyl(23,-123,8,151,5,'#94aaba')+
      cyl(-56,-87,6,160,9,'#ffda57','#ff8f1c')+
      repeat(2,i=>line('#344d62',4,[8+i*24,-62,46],[8+i*24,-51,16]))+
      repeat(3,i=>box(7,-62-i*3,27,12,14+i*11,4,slate))+tire(-51,-56,52)+tire(81,-56,35)),[[-98,-149,214,86,32,83],[-65,-141,77,72,73,150]])
    s+=put(-303,-193,205,161,area('planter',box(-237,-121,139,12,21,10,red)+box(-253,-193,26,161,35,9,red)+repeat(5,i=>{
      const y=-190+32*i
      return box(-265,y,45,23,44,30,snow)+box(-268,y-1,50,26,74,5,red)+tire(-252,y+17,16)
    })))
    s+=repeat(16,i=>top(-568,95+i*16,411,13,1,'#c18d48'))
    s+=put(-237,96,299,300,area('combine',shade(-224,156,234,122,90)+box(-224,156,213,112,41,61,sun)+box(-195,167,102,89,102,49,sun)+
      cab(-79,163,65,95,102,67)+box(-84,158,76,105,169,8,snow)+
      repeat(7,i=>front(-183+i*10,256,5,112,23,'#845e32'))+
      cyl(-63,229,6,177,9,'#ffc352','#e87c24')+tire(-182,270,34)+tire(-59,273,52)+box(-17,96,75,227,5,20,red)+
      repeat(12,i=>box(53,96+i*19,24,5,5,6,slate))+box(8,96,12,218,40,9,slate)+
      repeat(6,i=>box(-3,97+i*42,41,4,26,31,red))+
      box(37,97,4,214,52,5,slate)+repeat(18,i=>line('#324958',2,[40,100+i*12,52],[47,100+i*12,34]))+box(-178,234,19,162,137,13,sun)+box(-178,378,19,18,112,25,slate)),[[-224,156,213,112,41,151],[-79,163,65,95,102,169]])
    return s+grove(508,-217,115,502,1.2)
  }

  function clinic(){
    let s=geometryBackground('#badbdc')+top(-1340,-1340,2680,2680,0,'#d7eeee')
    for(const a of [-423,40])s+=top(a,-356,397,526,0,a<0?'#93d3dd':'#a7bde1')+
      top(a+12,-344,373,502,0,a<0?'#c2e7ee':'#d1dff5')
    s+=box(-920,-378,1790,18,0,178,snow)+front(-890,-360,1710,47,12,mint[1])+
      repeat(15,i=>front(-873+110*i,-360,95,69,85,'#83bfcf')+front(-868+110*i,-360,84,76,71,'#bee7ed'))+
      box(-15,-358,17,490,0,125,snow)+front(-15,132,17,0,118,'#5d92aa')+
      box(-673,188,1320,19,0,54,steel)+box(-673,188,1320,19,54,9,snow)
    function scanner(x,y,mri){
      const paint=mri?blue:mint
      let a=volume(x-108,y-46,212,mri?206:100,32,snow)
      for(let j=0;j<=(mri?8:3);j++){
        a+=at(x,y-30+j*18,122,ellipse(0,0,132,141,j===2?paint[1]:'#a5bdcc'))
      }
      a+=move(...project(x,y+(mri?114:24),122),ellipse(0,0,130,141,'#f8feff','#e0edf4',7)+
        ellipse(0,0,89,99,'#94aebf',paint[1],10)+ellipse(12,-6,74,85,'#42627b')+ellipse(13,-8,56,64,'#8aacbf')+
        rect(-40,-126,80,16,'#152f45',4)+rect(-29,-121,42,5,'#41d7e0',2)+
        repeat(2,i=>move(-117+i*212,-27,rect(0,0,22,56,paint[0],4)+rect(3,5,16,12,'#224362',1)+
          repeat(6,j=>ellipse(6+j%2*10,23+Math.floor(j/2)*8,2.6,2.6,'#f1fcff'))+rect(5,46,12,5,'#fc835b',2)))+
        repeat(8,j=>move(0,0,rect(-2,-113,4,10,'#a3b9ca',2),'scale(1 1.09) rotate('+(45+j*9)+')')),'skewY(25) scale(.88 1)')
      return a+volume(x-39,y+186,78,99,61,steel)+box(x-47,y+40,94,291,62,20,snow)+
        right(x+47,y+48,268,68,6,'#638298')+box(x-40,y+59,80,251,82,10,paint)+
        box(x-33,y+(mri?167:82),66,34,92,12,snow)+
        repeat(2,j=>box(x-43+j*82,y+206,5,73,84,7,steel))
    }
    s+=area('ct',scanner(-211,-195,false))+area('mri',scanner(240,-219,true))
    s+=volume(-259,302,365,126,49,steel)+box(-269,292,384,147,49,18,snow)+box(-256,300,359,129,67,14,glass)+box(-221,310,64,111,81,21,snow)
    s+=area('scan',volume(143,288,131,114,89,snow)+box(137,283,141,123,89,13,steel)+
      repeat(5,i=>box(154+i*21,344,12,42,103,3,dark)+box(154+i*21,350+i%3*11,12,6,106,4,snow))+
      repeat(6,i=>cyl(151+i*20,328,6,102,6,i%2?'#f5c358':'#e7fafc','#406177'))+
      front(152,402,112,57,18,'#7793af')+repeat(11,i=>front(157+9*i,402,4,59,14,'#34536a'))+box(183,298,45,21,102,48,slate)+box(142,294,139,13,144,94,dark)+
      front(151,307,121,150,79,'#102c47')+polygon('#a3d2d7',[211,307,218],[169,307,164],[208,307,158],[253,307,164])+
      line('#496e86',4,[181,307,182],[198,307,170],[219,307,190],[234,307,178]))
    s+=area('probehead',line('#39697e',5,[141,365,99],[113,398,81],[54,406,101],[7,367,101])+
      box(-38,357,54,18,82,19,snow)+box(-54,349,17,34,82,21,mint))
    return s+operator(289,282,blue,1.89)+operator(-313,109,mint,1.8)+operator(400,-24,blue,1.79)
  }
  // 개발자의 책상. 다른 풍경보다 가깝게 본다(1칸 = 약 1.6mm). 스파크 한 대가 94칸 = 15cm 다
  function lab(){
    const gold=['#e9dcbc','#d2be96','#ab966e'],desk=['#fbfdff','#d5e1ea','#a9bfcf'],face=(y,cx,cz,r,c,k=1)=>polygon(c,...Array.from({length:20},(_,i)=>[cx+r*k*Math.cos(i*Math.PI/10),y,cz+r*Math.sin(i*Math.PI/10)]))
    let s=geometryBackground('#cfdee8')+'<defs><pattern id="metalFoam" width="7" height="7.4" patternUnits="userSpaceOnUse"><path d="M0 0H7V7.4H0Z" fill="#c2ad82"/><ellipse cx="1.7" cy="1.6" rx="1.5" ry="1.2" fill="#4d412c"/><ellipse cx="5.1" cy="2.9" rx="1.4" ry="1.5" fill="#5d4f37"/><ellipse cx="2.3" cy="5.2" rx="1.7" ry="1.4" fill="#43382a"/><ellipse cx="6.1" cy="6.3" rx="1" ry=".9" fill="#5d4f37"/></pattern></defs>'
    // 방: 벽, 창, 화이트보드
    s+=top(-1340,-352,2680,1700,-190,'#dbe6ed')+repeat(9,i=>line('#cbd9e3',1.5,[-1340,-200+i*170,-190],[1340,-200+i*170,-190]))+repeat(16,i=>line('#cbd9e3',1.5,[-1300+i*170,-352,-190],[-1300+i*170,1340,-190]))
    s+=box(-1340,-372,2680,20,-190,470,snow)+front(-1340,-352,2680,-190,16,steel[1])
    s+=repeat(3,i=>front(-452+i*176,-351,160,-6,214,'#b5c8d6')+front(-444+i*176,-351,144,2,198,'#bfe4f0')+polygon('#dff3f9',[-430+i*176,-351,2],[-388+i*176,-351,2],[-318+i*176,-351,200],[-360+i*176,-351,200])+front(-374+i*176,-351,4,2,198,'#e9f2f7'))
    s+=front(150,-351,330,-36,206,'#9db3c4')+front(156,-351,318,-30,194,'#ffffff')+
      repeat(3,i=>front(182+i*96,-351,62,92,34,[blue[0],mint[0],sun[0]][i])+front(188+i*96,-351,40,112,5,'#ffffffcc')+front(188+i*96,-351,28,101,4,'#ffffff99'))+
      repeat(2,i=>line('#5b7688',3,[246+i*96,-351,109],[275+i*96,-351,109])+polygon('#5b7688',[279+i*96,-351,109],[270+i*96,-351,114],[270+i*96,-351,104]))+
      line('#e0672f',4,[186,-351,22],[226,-351,30],[262,-351,26],[302,-351,48],[340,-351,56],[380,-351,72],[436,-351,78])+line('#5b7688',2.5,[182,-351,84],[182,-351,4],[446,-351,4])+box(156,-352,318,7,-40,5,steel)
    // 책상
    s+=polygon('#183e6026',[-392,-190,-190],[500,-190,-190],[500,330,-190],[-392,330,-190])
    for(const [x,y] of [[402,-222],[-422,218],[402,218]])s+=box(x,y,22,22,-190,168,slate)
    s+=box(-430,-230,860,480,-22,22,desk)
    // 스탠드와 화분
    s+=at(-372,-166,0,ellipse(-5,5,34,16.5,'#183e602f'))+cyl(-372,-166,30,0,6,'#7f98ac','#4d6980')+line('#4d6980',7,[-372,-166,6],[-398,-166,112],[-338,-138,178])+line('#8ea6b8',2,[-374,-166,6],[-400,-166,112])+
      at(-334,-136,176,'<path d="M-9 -8L9 -12 34 20Q12 38 -20 32Z" fill="#2ba597"/><path d="M-9 -8L0 -10 2 34Q-10 36 -20 32Z" fill="#53cbb9"/><ellipse cx="8" cy="26" rx="27" ry="8.5" transform="rotate(-11 8 26)" fill="#fff3cd"/>')
    s+=at(384,-196,0,ellipse(-8,6,26,13,'#183e602f'))+cyl(384,-196,21,0,34,'#8a6a50','#e6edf2')+at(384,-196,36,repeat(9,i=>'<path transform="rotate('+(-76+i*19)+')" d="M0 2Q-11 -24 0 -'+(52+i%3*9)+'Q11 -24 0 2Z" fill="'+['#2c8d78','#49b493','#7fd1a5'][i%3]+'"/>'))
    // 모니터
    s+=area('screen',shade(-122,-198,124,74,5)+box(-122,-198,124,74,0,5,steel)+box(-74,-178,28,12,5,60,slate)+box(-250,-164,380,14,30,182,dark)+front(-243,-150,366,37,168,'#10283d')+
      front(-243,-150,74,37,168,'#17364f')+repeat(7,i=>front(-235,-150,[44,56,38,50,56,34,48][i],184-i*19,6,i===1?'#5cd1bf':'#48708f'))+
      repeat(9,i=>front(-158+[0,10,20,20,30,20,10,0,0][i],-150,[62,84,58,96,70,88,42,74,30][i],184-i*16,6,['#5d9fff','#d5e6f2','#ffd269','#d5e6f2','#5cd1bf','#d5e6f2','#ffae3a','#5d9fff','#d5e6f2'][i]))+
      front(-26,-150,140,118,78,'#1b3f5c')+[[0,3],[1,4],[2,3]].map(([c,n],j,a)=>repeat(n,i=>(a[j+1]?repeat(a[j+1][1],k=>line('#3f6f8f',1.2,[-2+j*46,-150,157+(i-(n-1)/2)*18],[-2+(j+1)*46,-150,157+(k-(a[j+1][1]-1)/2)*18])):''))).join('')+
      [[0,3],[1,4],[2,3]].map(([c,n],j)=>repeat(n,i=>face(-150,-2+j*46,157+(i-(n-1)/2)*18,5.4,[blue[0],mint[0],sun[0]][j]))).join('')+
      front(-26,-150,140,48,60,'#1b3f5c')+repeat(12,i=>front(-18+i*10.6,-150,7,54,[12,20,17,28,25,34,30,41,38,46,42,48][i],i>8?'#5cd1bf':'#3f86c9')))
    // 스파크 두 대와 둘을 잇는 케이블. 뒤쪽 단자에 꽂으므로 상자 뒤로 돌아 나간다
    s+=line('#93a7b6',3,[272,-60,8],[272,-120,2],[288,-228,0])+line('#93a7b6',3,[392,-60,8],[396,-130,2],[405,-228,0])
    const loop=[[214,-60,14],...Array.from({length:21},(_,i)=>[274-60*Math.cos(i*Math.PI/20),-106-58*Math.sin(i*Math.PI/20),13-2*Math.sin(i*Math.PI/20)]),[334,-60,14]]
    s+=area('link',line('#183e6030',10,...loop.map(([x,y])=>[x+4,y+4,0]))+line('#1f3346',9,...loop)+line('#57728a',2.4,...loop.map(([x,y,z])=>[x,y,z+3]))+[214,334].map(x=>box(x-12,-92,24,30,8,13,steel)+top(x-5,-90,10,22,21.2,'#5d9fff')).join(''))
    // 맥 스튜디오. 스파크와 같은 비율로 그린다(19.7 × 19.7 × 9.5cm → 123 × 123 × 59칸). 네 모서리가 둥글어 면마다 밝기를 잇는다
    const studio=(x,y,w,r,h)=>{
      const ring=(k,z)=>[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]].flatMap(([a,b,t])=>Array.from({length:13},(_,i)=>{const u=(t+7.5*i)*Math.PI/180,q=r-k;return[x+w/2+a*(w/2-r)+q*Math.cos(u),y+w/2+b*(w/2-r)+q*Math.sin(u),z,u]}))
      const wall=(k,lo,hi,tone)=>{const a=ring(k,lo);return a.map((p,i)=>{const q=a[(i+1)%a.length],t=i%13===12?p[3]:(p[3]+q[3])/2,nx=Math.cos(t),ny=Math.sin(t);if(nx+ny<=.02)return'';const f=.845+.085*(ny-nx);const c='rgb('+tone.map(c=>Math.round(c*f)).join(',')+')';return polygon(c+'" stroke="'+c+'" stroke-width=".7',p.slice(0,3),q.slice(0,3),[q[0],q[1],hi],[p[0],p[1],hi])}).join('')}
      const f=y+w,slot=(u,wd,z,ht)=>front(x+u,f,wd,z,ht,'#3d4852')
      return polygon('#183e602f',...ring(0,0).map(([a,b,,t])=>Math.cos(t)*.19+Math.sin(t)*.48>0?[a+h*.19,b+h*.48,0]:[a,b,0]))+wall(5,0,4,[70,80,92])+wall(0,4,h,[226,232,238])+polygon('#f1f4f7',...ring(0,h).map(p=>p.slice(0,3)))+polygon('#ffffff',...ring(3,h+.1).map(p=>p.slice(0,3)))+polygon('#e6ebf0',...ring(4.4,h+.2).map(p=>p.slice(0,3)))+
        slot(30,8,16,3)+slot(44,8,16,3)+slot(58,17,16.4,2.2)+front(x+w-32,f,2.4,16.4,2.4,'#ffffff')
    }
    s+=area('mac',studio(40,-75,123,23,59))
    const spark=x=>shade(x,-60,94,94,32)+box(x+9,-51,76,76,0,3,['#8f7d5c','#8f7d5c','#6f6047'])+box(x,-60,94,94,3,29,gold)+top(x+1.6,-60,90.8,3,32.1,'url(#metalFoam)')+top(x+1.6,31,90.8,3,32.1,'url(#metalFoam)')+front(x+1.8,34,90.4,3,29,'url(#metalFoam)')+
      [5,74.4].map((a,i)=>front(x+a,34,14.6,6,23,gold[0])+front(x+a+(i?7.6:2.6),34,4.4,9.4,16,'#33291b')).join('')+polygon('#ffffff55',[x+30,-57,32.1],[x+54,-57,32.1],[x+30,31,32.1],[x+6,31,32.1])
    s+=area('spark',spark(190)+spark(310))
    // 머그, 자판, 마우스, 전화기, 공책
    s+=at(-300,-66,0,ellipse(-10,7,31,15,'#183e602f'))+cyl(-300,-66,25,0,50,'#f3f8fb','#fdfefe')+at(-300,-66,50,ellipse(0,0,20.5,9.4,'#6a4731')+ellipse(-3,-1,12,4.6,'#7d5740'))+at(-300,-66,26,'<path d="M24 -15q19 -2 17 13t-19 13" fill="none" stroke="#dfe9f0" stroke-width="7"/>')
    s+=shade(-214,66,236,84,9)+box(-214,66,236,84,0,8,steel)+repeat(5,r=>repeat(r===4?7:14,k=>r===4?top(-208+[0,19,38,57,136,155,174][k],134,k===3?76:16,12.5,8.2,'#ffffff'):top(-208+k*16.1,71+r*15.6,13.6,12.6,8.2,k===13&&r<3||!k&&r?'#c6d6e2':'#ffffff')))
    s+=at(76,104,0,ellipse(-6,5,33,17,'#183e602f')+ellipse(0,-3,30,16,'#a9bfcf')+ellipse(0,-9,29,15,'#ffffff')+'<path d="M-1 -23.6L15 -17 4 -11.6" fill="none" stroke="#9db3c4" stroke-width="2"/>')
    s+=area('handset',shade(-352,40,48,96,6)+box(-352,40,48,96,0,6,dark)+top(-349,43,42,90,6.2,'#2f7be0')+polygon('#4d95f2',[-349,43,6.3],[-307,43,6.3],[-349,100,6.3])+repeat(12,i=>top(-344+i%4*9.2,86+Math.floor(i/4)*12,6.6,8.6,6.5,['#fff','#ffd269','#5cd1bf','#fb8b63'][(i*3+Math.floor(i/4))%4]))+top(-341,54,26,5,6.5,'#ffffffcc'))
    s+=shade(-196,176,164,60,7)+box(-196,176,164,60,0,7,mint)+top(-192,178,156,55,7.4,'#fdfefe')+line('#cddae3',1.4,[-114,178,7.6],[-114,233,7.6])+repeat(5,i=>line('#b9cad6',1.6,[-184,186+i*9.6,7.6],[-184+[52,60,44,58,36][i],186+i*9.6,7.6]))+repeat(3,i=>top(-104+i*22,192+i%2*14,15,12,7.7,[blue[0],mint[0],sun[0]][i]))+line('#5b7688',1.6,[-89,198,7.8],[-82,212,7.8])+line('#5b7688',1.6,[-67,212,7.8],[-60,198,7.8])+line('#e0672f',5,[-22,186,4],[14,232,4])+line('#ffd3bf',1.4,[-22,185,6],[14,231,6])
    return s
  }
  function dam(){
    let s=geometryBackground('#6bbdcf')+gradient('wall','#f2ede1','#b1c2cc','#687f92')+
      gradient('lake','#8ecfd7','#3696ab')+rect(-450,-400,2500,960,'url(#lake)')+
      repeat(164,i=>rect(-400+i*149%2310,i*i*23%640-276,27+i%57,2,'#c0eff06e'))
    const rock=(x,y,k)=>move(x,y,path('M-650 200L-470 -40 -352 -134 -221 -119 -145 -31 -91 35 0 179 94 303 160 468 -40 731H-720Z','#769a83')+
      path('M-583 172L-349 -102 -222 -97 -185 91 -67 280 91 416 160 468 -48 769H-709Z','#71a972')+
      path('M-230 120L-104 96 47 254 132 495 20 568 -87 351Z','#88989b')+
      path('M-230 120L-104 96 -128 208 -87 351Z','#b3b8ae')+
      repeat(34,i=>move(-120-i*151%401,i*i*59%325-67,rect(-4,0,8,28,'#644d40')+
        path('M0 -63L-27 11H27Z',i%2?'#2e785a':'#296857')+path('M0 -63L0 11H27Z','#389364'))),'scale('+k+' 1)')
    s+=rock(308,106,1)+rock(1332,103,-1)
    s+=path('M244 187Q800 394 1382 187L1569 650Q800 794 46 650Z','url(#wall)')+
      repeat(16,i=>path('M'+(253+i*75)+' '+(200+Math.sin(i*Math.PI/15)*89)+'l'+(-154+i*20)+' 428','none','#8297a7',3))+
      path('M244 187Q800 394 1382 187','none','#eef5f5',31)+path('M244 187Q800 394 1382 187','none','#718c9c',18)+
      path('M244 187Q800 394 1382 187','none','#f7f2c7',2)
    s+=area('gate',repeat(4,i=>move(454+i*110,248+i*9,
      rect(0,0,100,136,'#233f5b')+rect(7,5,85,75,'#3377aa')+repeat(4,j=>rect(8,18+j*17,84,6,'#7fa8bd'))+
      rect(-10,-16,17,161,'#dde5e8')+rect(-12,-37,120,22,'#ffc247')+rect(12,-61,68,24,'#e69028')+
      rect(21,-57,50,16,'#3f6277',5)+repeat(8,j=>rect(27+5*j,-57,2,16,'#9eafbc'))+
      repeat(2,j=>rect(22+48*j,-41,3,52,'#233f5b')+rect(18+48*j,6,11,8,'#e1a53c'))+
      path('M-7 -25V-43H104V-25M-7 -34H104','none','#ffdc81',2.5)+
      repeat(5,j=>rect(8+j*19,-42,2,18,'#ffdc81'))+
      path('M7 80H92Q101 184 50 326L-46 311Q-4 183 7 80','#59beda')+
      group(repeat(6,j=>path('M'+(8+j*14)+' 89q12 74 -45 222','none',j%2?'#ccf5f9':'#9ce1f4',4)),'class="water-stream"'))))
    s+=path('M-490 576Q337 500 451 547T851 584L2100 544V1360H-490Z','#4cb6cd')+
      repeat(66,i=>ellipse(392+i*43%459,553+i*i*5%93,i%37+10,i%12+4,'#d5f6ff90'))+
      repeat(109,i=>rect(-355+i*373%2344,678+i*i*13%364,80+i%57,2,'#c9f5f77a'))
    s+=area('pipe',repeat(2,i=>move(978+i*124,264-i*23,rect(-43,0,86,392,'#55708b',17)+rect(-36,3,39,369,'#a5bac9',12)+
      repeat(6,j=>rect(-48,19+57*j,96,10,'#374f6c',3)+rect(-47,20+57*j,94,2,'#b4cad9')+
        repeat(7,k=>ellipse(-40+k*13.3,25+57*j,2,2,'#bed1df'))),'rotate(-12)')))
    s+=path('M844 595L1286 475 1538 565 1086 744Z','#c6d2d5')+path('M844 595L1086 744 1538 565V591L1086 774 844 622Z','#718698')+
      rect(922,476,393,157,'#435e75')+rect(901,455,428,24,'#eff6f9')+rect(916,466,402,9,'#2f94b8')
    for(let i=0;i<2;i++){
      const x=1021+i*195
      s+=area('runner',move(x,627,ellipse(0,14,92,43,'#254565')+ellipse(0,0,82,37,'#56bbcd')+
        repeat(12,j=>group(path('M-8 0Q-12 -55 18 -67L30 -57Q8 -43 6 2Z','#e2f5fa'),'transform="scale(1 .46) rotate('+j*30+')"'))+rect(-12,-86,24,86,'#8fa5b7')))
      s+=area('dynamo',move(x,520,rect(-75,-22,150,63,'#247e96')+ellipse(0,41,75,27,'#247e96')+ellipse(0,-22,75,29,'#9bd9dc')+
        ellipse(0,-22,59,23,'#294862')+ellipse(0,-22,48,17,'#ffd58d','#e49449',8)+repeat(24,j=>group(rect(-3,-52,6,13,'#b95f31',1),'transform="translate(0 -22) scale(1 .36) rotate('+j*15+')"'))+
        repeat(18,j=>group(ellipse(0,67,2,5,'#3a687a'),'transform="translate(0 -22) scale(1 .38) rotate('+j*20+')"'))+
        ellipse(0,-22,34,11,'#7e95a9')+ellipse(0,-26,22,8,'#d6e7ee')+
        repeat(9,j=>rect(-56+j*13,19,7,20,'#17566b',3))))
    }
    return s+rock(27,458,1)+rock(1620,435,-1)
  }
  const geometryBackground=color=>'<rect x="-450" y="-400" width="2500" height="1700" fill="'+color+'"/>'
  // 다크 모드의 밤. 그림 위에 밤하늘색을 곱하고, 불이 닿는 자리만 그 막에 구멍을 내 원래 색이 보이게 한다.
  // 불빛은 실제로 있는 것에서만 나온다: 창문, 서버 표시등, 충전기, 가로등, 차 전조등, 철탑과 크레인의 붉은 항공등
  // 기둥과 바닥 불빛이 어느 설비에도 겹치지 않는 자리를 재서 골랐다. 자리를 옮기면 겹치는지 다시 본다
  const lampSpots={
    campus:[[260,239],[380,174],[510,239],[690,152],[344,360],[280,490],[344,-240],[344,-380],[-277,-330],[-363,-450],[-420,-230],[-341,220],[-480,239],[-303,390]],
    renewable:[[0,173],[143,180],[610,173],[83,50],[83,-90],[83,-230],[-300,239],[-430,173],[-570,173],[320,486],[-280,486]],
    network:[[-60,173],[-220,239],[430,173],[96,-260],[30,-330],[30,330],[96,480],[560,239],[-480,173]],
    thermal:[[-420,254],[-220,254],[-20,254],[180,254],[420,254],[-60,320],[-560,320],[230,320]],
    rail:[-540,-400,-260,-120,20,160,300,440,580].map(x=>[x,243,29]),
    lng:[-550,-410,-270,70,210,350,490,630].map(x=>[x,-128,0,.8]),
    port:[-670,400,630].map(x=>[x,-79])
  }
  // 컨테이너 줄 사이에 서서 위에서 비추는 조명탑
  const masts=[[-509,-265,185],[-158,-265,185],[193,-265,185],[544,-265,185]]
  const lamps=(id,k=1)=>calm?lampSpots[id].map(([x,y,z=0])=>put(x-2,y-2,4,4,use('lamp',x,y,z,k),[],'lamp')).join(''):''
  function night(id,solids=[]){
    let holes='',glow='',veils=''
    const tint={warm:'#ffcf7a',cool:'#a9dcff',mint:'#6ff0d0',red:'#ff5a4a'},known={}
    const spot=(r,name,o)=>'<circle r="'+r+'" fill="url(#'+name+')" opacity="'+o+'"/>'
    // 몸통이 화면에서 차지하는 자리
    const bodies=solids.map(b=>{
      if(b.pts){
        const p=b.pts.map(a=>project(...a)),xs=p.map(a=>a[0]),ys=p.map(a=>a[1])
        return {...b,box:[Math.min(...xs)-b.width,Math.min(...ys)-b.width,Math.max(...xs)+b.width,Math.max(...ys)+b.width],art:'<path d="M'+p.map(a=>n(a[0])+' '+n(a[1])).join('L')+'" fill="none" stroke="#000" stroke-width="'+b.width+'"/>'}
      }
      if(b.length===5){
        const [x,y,r,lo,hi]=b,[X,Y]=project(x,y,lo),h=hi-lo
        return {x:x-r,y:y-r,w:2*r,d:2*r,hi,box:[X-r,Y-h-r*slope,X+r,Y+r*slope],art:'<path d="M'+n(X-r)+' '+n(Y)+'A'+r+' '+n(r*slope)+' 0 0 0 '+n(X+r)+' '+n(Y)+'V'+n(Y-h)+'A'+r+' '+n(r*slope)+' 0 0 0 '+n(X-r)+' '+n(Y-h)+'Z"/>'}
      }
      const [x,y,w,d,lo,hi]=b,p=[[x,y+d,lo],[x+w,y+d,lo],[x+w,y,lo],[x+w,y,hi],[x,y,hi],[x,y+d,hi]].map(a=>project(...a)),xs=p.map(a=>a[0]),ys=p.map(a=>a[1])
      return {x,y,w,d,hi,box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],art:'<path d="M'+p.map(a=>n(a[0])+' '+n(a[1])).join('L')+'Z"/>'}
    })
    // 불빛 from(바닥 자리)보다 앞에 있고 광원보다 높은 몸통이 화면의 area 를 가리면, 그 자리를 뺀다
    const seen=(from,area,art,source=-1)=>{
      const veil=bodies.filter(b=>behind(from,b)&&!behind(b,from)&&b.hi>source&&b.box[0]<area[2]&&b.box[2]>area[0]&&b.box[1]<area[3]&&b.box[3]>area[1]).map(b=>b.art).join('')
      if(!veil)return art
      if(!known[veil]){
        known[veil]='veil'+Object.keys(known).length
        veils+='<mask id="'+known[veil]+'" maskUnits="userSpaceOnUse" x="-450" y="-400" width="2500" height="1700"><rect x="-450" y="-400" width="2500" height="1700" fill="#fff"/>'+veil+'</mask>'
      }
      return '<g mask="url(#'+known[veil]+')">'+art+'</g>'
    }
    const dot=(x,y)=>({x,y,w:0,d:0}),around=(X,Y,r,k=1)=>[X-r,Y-r*k,X+r,Y+r*k]
    // 바닥에 떨어진 빛. 구멍으로 밝히고 옅은 색을 얹는다. source 는 광원 높이로, 그보다 낮은 것은 함께 밝아진다
    const pool=(x,y,z,r,c='warm',o=.8,source=44)=>{
      const [X,Y]=project(x,y,z),area=around(X,Y,r,slope)
      holes+=seen(dot(x,y),area,at(x,y,z,'<g transform="scale(1 .47)">'+spot(r,'hole',o)+'</g>'),source)
      glow+=seen(dot(x,y),area,at(x,y,z,'<g transform="scale(1 .47)">'+spot(r*.9,'glow-'+c,.3*o)+'</g>'),source)
    }
    // 높이 z 에 달린 불
    const bulb=(x,y,z,r=9,c='warm',extra='')=>glow+=seen(dot(x,y),around(...project(x,y,z),r*2.4),at(x,y,z,'<g'+extra+'>'+spot(r*2.4,'glow-'+c,.75)+'<circle r="'+n(r*.26)+'" fill="'+(c==='red'?'#ff8d7f':'#fffdf0')+'"/></g>'))
    const beacon=(x,y,z)=>bulb(x,y,z,8,'red',' class="beacon"')
    // 면에서 나오는 빛. owner 는 그 면이 붙은 물체의 바닥 자리와 높이
    const pane=(shape,c='#ffd685',o=.9,owner)=>{
      let wrap=a=>a
      if(owner){const [x,y,w,d,hi]=owner,[X0]=project(x,y+d),[X1,Y1]=project(x+w,y+d),[X2]=project(x+w,y);wrap=a=>seen({x,y,w,d},[X0,project(x,y,hi)[1],X2,Y1],a)}
      holes+=wrap(group(shape('#000'),'opacity="'+o+'"'));if(c)glow+=wrap(group(shape(c),'opacity=".5"'))
    }
    const street=(k=1)=>{for(const [x,y,z=0] of lampSpots[id]){
      const g=(a,b,body)=>at(x,y,z,'<g transform="translate('+a*k+' '+b*k+')">'+body+'</g>'),[X,Y]=project(x,y,z),area=around(X-12*k,Y+4*k,84,slope)
      holes+=seen(dot(x,y),area,g(-12,4,'<g transform="scale(1 .47)">'+spot(84,'hole',.85)+'</g>'),44)
      glow+=seen(dot(x,y),area,g(-12,4,'<g transform="scale(1 .47)">'+spot(76,'glow-warm',.3)+'</g>'),44)+
        seen(dot(x,y),around(X-12*k,Y-45*k,17),g(-12,-45,spot(17,'glow-warm',.9)+'<circle r="2.6" fill="#fffbe6"/>'))
    }}
    const cells=(x,y,count)=>{for(let i=0;i<count;i++){
      glow+=repeat(8,j=>front(x+13+j*23.4,y+58+i*66,3,41,2.6,'#7dffc9'))
      pool(x+110,y+70+i*66,0,95,'cool',.28)
    }}
    if(id==='campus'){
      // 서버실은 열린 지붕과 앞·옆면 전체가 안쪽 조명으로 밝다
      pane(c=>front(-128,146,378,27,79,c)+right(253,-146,292,27,79,c)+polygon(c,[-128,-4,106],[242,-4,106],[242,135,120],[-128,135,120]),'',.94,[-247,-146,497,289,120])
      glow+=group(front(-128,146,378,27,79,'#9fd6ff')+right(253,-146,292,27,79,'#9fd6ff'),'opacity=".1"')
      pool(60,190,0,190,'cool',.45);pool(300,60,0,120,'cool',.4)
      pane(c=>repeat(8,i=>front(-244+i*15,142,12,15,42,c)),'#ffd685',.9,[-247,-146,497,289,60])
      pool(-190,176,0,90,'warm',.75)
      for(const y of [258,350]){beacon(208,y+33,122);bulb(172,y+62,40,6);pool(120,y+74,3,64,'warm',.7);pane(c=>front(76,y+60,46,55,29,c),'',.35,[76,y+6,46,54,86])}
      for(const y of [274,357])pane(c=>repeat(4,i=>front(-161+i*30,y+64,27,8,32,c)),'#ffd685',.85,[-240,y,210,64,48])
      pool(-120,438,3,90,'warm',.5)
      pool(80,-300,10,190,'cool',.5)
      for(const y of [-103,76])beacon(-583,y,163)
      for(let i=0;i<3;i++)pool(-440,-84+i*90,3,95,'warm',.5)
      cells(368,-158,4);street()
    }
    if(id==='network'){
      const X=116,Y=3
      pane(c=>front(53+X,311+Y,151,65,15,c),'#1fa79d',.6);glow+=label(65+X,311+Y,68,13,'EV   CHARGE','#f2fffb')
      for(let i=0;i<3;i++){pool(55+i*77+X,388+Y,4,56,'mint',.8);glow+=front(41+i*77+X,284+Y,13,32,9,'#c8f7ff')}
      for(const x of [31+X,185+X]){for(const a of [8,37])bulb(x+a,413+Y,17,6);pool(x+22,446+Y,3,48,'warm',.7);bulb(x+45,304+Y,24,3,'red')}
      for(const [x,y,w,d,h,k] of [[-276,262,86,84,104,5],[-174,262,80,84,66,3],[-78,262,72,84,86,4]])pane(c=>repeat(k,i=>{
        const z=i*h/k+8,wh=(h/k-11)*.78
        return repeat(Math.floor((w-8)/16),j=>(i*5+j*3+x)%4?front(x+8+j*16,y+d,11,z,wh,c):'')+repeat(Math.floor((d-8)/16),j=>(i*3+j*5+x)%3?right(x+w,y+8+j*16,11,z,wh,c):'')
      }),'#ffd685',.9,[x,y,w,d,h])
      for(const y of [-640,-380,-120,140,400])beacon(-340,y,163)
      for(let i=0;i<3;i++)pool(-60,-124+i*90,3,95,'warm',.5)
      cells(110,-170,4);street()
    }
    if(id==='thermal'){
      for(const z of [155,240])for(const [a,b] of [[25,0],[0,25]])bulb(200+a,-105+b,z,7,'red',' class="beacon"')
      for(let i=0;i<4;i++)bulb(-40+i*58,-50,150,6);pool(40,-20,3,150,'warm',.7,60)
      for(const x of [-420,-240,-150])pool(x,-40,3,110,'warm',.75,70)
      pool(40,150,3,190,'cool',.9,90);pool(-60,130,30,120,'cool',.6,90)
      for(let i=0;i<4;i++)bulb(366,-100+i*84,54,6);pool(400,30,0,150,'warm',.5)
      pool(-250,150,3,110,'warm',.6);pool(-236,-300,3,80,'warm',.7)
      for(const y of [-200,60,320])beacon(-470,y,163)
      street()
    }
    if(id==='renewable'){
      for(const [x,y] of [[-582,-187],[-304,-222],[-461,55],[17,-184],[-145,46]]){beacon(x,y-13,181);pool(x,y,0,44,'cool',.35)}
      beacon(-344,110,163);pool(-270,170,3,110,'warm',.6)
      for(let i=0;i<3;i++)pane(c=>front(209,313+i*69,42,12,24,c),'#7df5da',.9,[206,271+i*69,49,42,52]);for(let i=0;i<3;i++)pool(235,330+i*69,0,50,'mint',.6)
      const h=(a,b,c)=>[299+.59*a,-38+.59*b,.59*c]
      pane(c=>polygon(c,h(-240,-121,115),h(236,-121,115),h(236,-121,14),h(236,130,14),h(-240,130,14),h(-240,-121,14))+[-93,21].map(b=>polygon(c,h(-224,b+70,24),h(192,b+70,24),h(192,b,24),h(192,b,80),h(-224,b,80),h(-224,b+70,80))).join(''),'',.9,[157,-114,281,153,68])
      pool(...h(0,170,0),140,'cool',.5);pool(...h(480,40,3),130,'warm',.7)
      cells(330,201,3);street()
    }
    if(id==='rail'){
      for(let i=-2;i<=1;i++){const x=284*i-141;pane(c=>repeat(10,j=>front(x+7+j*27,108,20,65,21,c)),'#ffd685',.9,[x,18,275,90,99]);pool(x+140,150,29,190,'warm',.5)}
      pane(c=>polygon(c,[432,108,64],[432,108,89],[476,108,89],[505,108,64]),'#ffd685',.8,[420,18,126,90,99])
      for(const b of [34,92])bulb(548,b,50,9);pool(650,63,1,150,'warm',.85);pool(800,63,1,130,'warm',.45)
      pane(c=>front(213,531,161,8,36,c)+right(380,426,99,8,36,c));pool(290,560,0,130,'warm',.6)
      pool(-110,540,0,120,'warm',.55);beacon(116,461,163);street()
    }
    if(id==='port'){
      for(const x of [-338,36]){for(const a of [7,101]){beacon(x+a,14,317);bulb(x+a,-90,212,10,'cool');bulb(x+a,160,212,10,'cool')}
        pool(x+55,20,0,230,'cool',.85,212);pool(x+55,240,73,170,'warm',.75,212)
        pane(c=>front(x+9,83,39,167,25,c)+right(x+48,54,29,167,25,c))}
      pane(c=>repeat(3,j=>repeat(6,i=>front(-395+i*13,304,8,93+j*23,10,c)))+front(-414,317,112,166,21,c)+right(-302,165,152,166,21,c),'#ffd685',.9,[-414,165,112,152,195])
      bulb(-373,238,271,8,'red',' class="beacon"');for(const [x,y,z] of masts){pool(x,y,0,250,'warm',.85,z);for(const a of [-10,0,10])bulb(x+a,y+4,z,8)}
      for(const x of [-467,-85,255,484]){bulb(x+122,-30,10,6);bulb(x+122,5,10,6);pool(x+165,-12,0,70,'warm',.7)}
      street()
    }
    if(id==='lng'){
      pane(c=>repeat(4,j=>repeat(6,i=>front(-388+14*i,288,8,92+18*j,8,c))+repeat(7,i=>right(-300,173+i*15,8,94+18*j,7,c)))+front(-400,299,107,170,17,c)+right(-293,146,153,170,17,c),'#ffd685',.9,[-403,142,113,160,194])
      beacon(-317,245,252);pool(20,80,25,200,'warm',.85,216);for(let i=0;i<3;i++)bulb(-25+i*47,113,216,8)
      for(const x of [-212,-54,104,262])pool(x,227,80,100,'cool',.6,194);pool(-344,235,190,90,'warm',.4)
      for(const x of [-251,-32]){pool(x,-190,3,150,'warm',.7);bulb(x,-305,150,8,'red',' class="beacon"')}
      street(.8)
    }
    if(id==='farm'){
      for(const b of [-123,-83])bulb(123,b,82,9);pool(235,-105,0,170,'warm',.9);pool(390,-105,0,150,'warm',.45);pool(10,-40,0,120,'warm',.45)
      pane(c=>front(-565,-111,87,1,73,c),'#ffb65c',.9,[-631,-240,244,129,80]);pool(-510,-70,0,150,'warm',.8);bulb(-522,-109,86,8)
      for(const b of [175,250])bulb(-14,b,168,8);pool(95,215,0,190,'warm',.9);pool(-110,300,0,130,'warm',.45)
      for(let i=0;i<4;i++)bulb(-286+i*184,-258,130,4,'cool')
    }
    if(id==='dam'){
      const flat=(X,Y)=>{const u=X-800,v=(Y-491)/slope;return [(u+v)/2,(v-u)/2,0]}
      for(const x of [508,614,725,838]){bulb(...flat(x,232),8);pool(...flat(x,300),95,'warm',.8);pool(...flat(x,470),110,'cool',.6)}
      pool(...flat(1110,560),330,'warm',.9);bulb(...flat(960,480),8);bulb(...flat(1270,480),8)
    }
    if(!glow)return ''
    const grad=(name,color)=>'<radialGradient id="'+name+'"><stop stop-color="'+color+'"/><stop offset=".45" stop-color="'+color+'" stop-opacity=".5"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>'
    const full=attrs=>'<rect x="-450" y="-400" width="2500" height="1700" '+attrs+'/>'
    return '<defs>'+veils+grad('hole','#000')+Object.entries(tint).map(([k,c])=>grad('glow-'+k,c)).join('')+
      '<mask id="lit" maskUnits="userSpaceOnUse" x="-450" y="-400" width="2500" height="1700">'+full('fill="#fff"')+holes+'</mask></defs>'+
      full('class="dusk" mask="url(#lit)"')+'<g class="lights">'+glow+'</g>'
  }
  // 비스듬히 내려다보는 바깥 풍경. 새 풍경도 서 있는 것을 put 으로 넣고 여기에 적는다
  const layered=['campus','renewable','thermal','network','port','lng','rail','farm']
  function draw(id,membrane=false,quiet=false,layers=false) {
    const illustration={works,fab,cells:cellLine,phone:phoneLine,port:harbor,lng:()=>lngTerminal(membrane),rail:railway,
      renewable:renewables,thermal,network,campus:()=>district()+campus(),orbit,ocean,farm,dam,clinic,lab}[id]
    calm=quiet
    standing=quiet&&layered.includes(id)?[]:null
    const flat=illustration(),items=standing&&inDepth(standing)
    standing=null
    const art=symbols()+flat+(items||[]).map(a=>a.art).join('')+(quiet?night(id,(items||[]).flatMap(a=>a.solid)):'')
    calm=false
    if(layers)return (items||[]).map(({art,...a})=>a)
    return art
  }
  // Local coordinates are schematic. They never replace the geographic location of a site.
  function powderCampus(labels) {
    let s=district()+powerYard()+building(-602,240,130,175,101,3,steel)+
      building(380,-136,151,188,148,5,steel)+building(396,119,162,148,81,2,steel)+
      grove(339,-167,26,441,2)+road(-143,238,210,30,true)+park(18,382,199,6)
    function plant(x,y,word,c) {
      let a=pad(x,y,249,318)+fence(x+5,y+312,130)+fence(x+4,y,307,true)
      a+=volume(x+12,y+13,217,167,86,snow)+front(x+12,y+180,217,58,20,c[1])+right(x+229,y+13,167,58,20,c[2])+
        label(x+22,y+180,62,14,word)+
        repeat(8,i=>front(x+20+i*26,y+180,20,31,17,'#5591b4')+front(x+20+i*26,y+180,20,44,3,'#c2edff'))+
        repeat(12,i=>top(x+14+18*i,y+14,2,164,86,'#dce9f2'))+
        solar(x+19,y+28,151,119,88)+repeat(3,i=>box(x+185,y+33+i*45,35,32,86,12,steel)+
          cyl(x+201,y+49+i*45,12,98,4,'#486576'))+
        repeat(4,i=>box(x+34+i*43,y+180,32,6,4,22,slate)+front(x+37+i*43,y+186,26,4,20,'#6f91a4'))+
        park(x+22,y+192,157,5)
      for(let j=0;j<3;j++){
        const a1=x+40+j*48,b=y+274
        a+=cyl(a1,b,22,3,77,'#f3f8f9')+cyl(a1,b,22,56,7,c[0],c[1])+cyl(a1,b,7,80,9,'#acc5d5')
      }
      return a+box(x+163,y+242,61,52,3,32,snow)+top(x+163,y+242,61,52,35,c[1])+
        use('lamp',x+209,y+215)
    }
    const pits=labels.length===1?[[-122,-155]]:[[-270,-155],[14,-155]]
    if(labels.length===1)s+=grove(-264,-159,93,306,1.6)+grove(154,-165,105,309,1.5)
    s+=pits.map(([x,y],i)=>plant(x,y,labels[i],i?mint:blue)).join('')
    s+=building(-249,260,92,119,76,3,slate)+building(-50,258,179,78,57,2,steel)+
      grove(-242,418,209,40,2)+fence(-229,465,470)
    return {art:symbols()+s,pins:pits.map(([x,y])=>project(x+122,y+95,88))}
  }
  function powderHall(){
    let s=factoryShell(blue,'CATHODE    /    ACTIVE MATERIAL')
    s+=repeat(5,i=>cyl(-225+i*105,-217,41,0,104,'#f7fbff')+cyl(-225+i*105,-217,41,65,8,'#82c9e7','#4499bc')+
      cyl(-225+i*105,-217,10,104,12,'#c9d9e3'))+
      box(-230,-225,436,9,115,8,steel)+belt(-360,-13,790)+
      repeat(9,i=>box(-344+i*89,-4,32,37,48,10,steel)+top(-341+i*89,0,26,29,58,'#6c86a1'))
    // Mixing bin, tunnel furnace with inspection ports, milling and screening.
    const equipment=[
      {art:machine(-355,-47,106,120,70,mint)+cyl(-302,10,46,70,84,'#f0fbff')+
       cyl(-302,10,46,114,9,mint[0],mint[1])+cyl(-302,10,13,154,23,'#4f7392')+
       box(-323,5,42,11,177,10,mint)
    },
      {art:machine(-187,-49,228,129,108,sun)+
      repeat(6,i=>box(-184+i*37,-49,4,129,108,4,steel)+front(-177+36*i,80,29,25,40,'#34475b')+
       front(-174+36*i,80,23,28,34,'#ed713d')+front(-174+36*i,80,23,30,16,'#ffcc59')+
       front(-174+36*i,80,23,31,4,'#fff2b8'))+
      repeat(3,i=>cyl(-157+i*80,0,15,108,48,'#95b6c6')+cyl(-157+i*80,0,17,151,6,'#f1f7fc'))+
      label(-176,80,84,11,'THERMAL   /   02','#3e5569')
    },
      {art:machine(106,-47,101,119,105,blue)+cyl(154,15,38,105,34,'#bed6e2')+
       box(127,-5,47,41,139,36,slate)+repeat(5,i=>front(130,36,40,142+i*7,2,'#76aabe'))},
      {art:machine(294,-36,96,107,66,mint)+repeat(4,i=>cyl(340,15,46,66+14*i,12,'#a3bece'))+
       cyl(340,15,40,122,6,'#6f93a8')+cyl(340,15,13,128,19,'#bed6df')}]
    s+=equipment.map(e=>e.art).join('')+box(-314,-212,10,220,171,10,steel)+box(-315,-218,110,9,171,10,steel)
    s+=repeat(3,i=>operator(-198+i*218,105,blue,1.12))+
       repeat(4,i=>box(-363+i*56,181,47,46,1,6,steel)+cyl(-340+i*56,203,20,7,39,'#ecf7fa'))+
       repeat(4,i=>box(113+i*61,165,52,55,1,6,slate)+box(116+i*61,168,46,49,7,48,snow)+front(116+i*61,217,46,33,5,mint[1]))
    return {art:symbols()+s,equipment,pins:[[-302,10,150],[-78,12,113],[154,15,156],[340,15,125]].map(p=>project(...p))}
  }
  // 돌려 볼 수 있는 분해도. 여기서는 부품의 위치·치수·색만 적고 solid.js 가 보는 각도에 맞춰 그린다.
  // 실제 재질에 가까운 색을 쓴다. 값은 skills/product-explorer 의 3D 재질 색을 밝은 면·앞면·옆면으로 나눈 것이다
  const copper=['#dc9a72','#c4764a','#93532f'],foil=['#e6e8ec','#c3c8cf','#9fa5ae'],graphite=['#45474d','#2f3136','#212226'],
    cathode=['#2a2c32','#1b1d22','#111216'],separator=['#fafaf8','#dfe2e1','#c2c7c6'],silicon=['#b4bac4','#99a1ad','#7c8491'],
    logic=['#a0a8b5','#868e9c','#6a7280'],solder=['#eceef0','#bcc0c6']
  const list=(count,fn)=>Array.from({length:count},(_,i)=>fn(i))
  // 밝은 바탕에서 흰 부품이 묻히지 않게 기본으로 윤곽선을 두른다
  const block=(x,y,w,d,z,h,p,more={})=>({kind:'box',edge:true,x,y,w,d,z,h,p,...more})
  const post=(x,y,r,z,h,p,edge)=>({kind:'cyl',x,y,r,z,h,p,edge})
  const corners=(x,y,z)=>[[x,y,z],[-x,y,z],[x,-y,z],[-x,-y,z]]
  function pouchCell(){
    const pouch=(z,more)=>block(-221,-152,442,304,z,10,foil,{...more,
      tops:[['#cdd1d7',[[-202,-134,404,268]]],['#aeb4bc',list(12,i=>[-197+i*5,-151,2,18])]]})
    const stripes=(n,x,gap,y,w,d)=>list(n,i=>[x+i*gap,y,w,d])
    return {size:[221,152,235],floor:true,levels:[
      [pouch(-234)],
      [block(20,-215,71,83,-134,6,copper,{behind:true}),block(-199,-132,398,264,-134,7,copper)],
      [block(-191,-125,382,250,-127,10,graphite,{tops:[['#54575e',stripes(31,-189,12,-124,2,249)]]})],
      list(3,i=>post(-212+i*22,145+i*10,11,-80+i*19,5,['#e4eef3','#b9cad4'],'#5f7482')),
      [block(-200,-135,400,270,-28,6,separator,{tops:[['#e3e6e5',stripes(25,-198,16,-134,1,268)]]})],
      [block(-119,-215,71,83,77,5,foil,{behind:true}),block(-198,-132,396,264,77,7,foil)],
      [block(-190,-125,380,250,84,11,cathode,{tops:[['#3a3d45',stripes(26,-189,14,-123,2,246)]]})],
      [pouch(211,{alpha:.57})]
    ],pins:[{at:corners(149,84,96)},{at:[[-159,64,-21],[159,64,-21],[159,-64,-21],[-159,-64,-21]]},{at:corners(144,72,-116)},{at:[[-201,145,-74]]}]}
  }
  function dies(){
    // 범프는 다이 네 변과 관통 전극이 지나는 가운데 줄에 그린다. 실제로는 훨씬 많다
    const spots=[...list(12,j=>[-143+j*26,119]),...list(12,j=>[-143+j*26,-119]),...list(9,j=>[141,-105+j*24]),
      ...list(9,j=>[-141,-105+j*24]),...list(11,j=>[-126+j*25,-1])]
    const levels=[[block(-175,-150,350,300,-238,34,logic,{word:[-121,-228,15,'BASE   DIE']})],
      [block(-171,-146,342,292,-204,5,silicon,{edge:false})]]
    for(let i=0;i<8;i++){
      const z=-153+i*52,wires=(from,to)=>[131,111].map(x=>({kind:'line',a:[x,130,from],b:[x,130,to],width:3,color:copper[1]}))
      levels.push([...spots.map(([x,y])=>post(x,y,5,z-24,9,solder)),...(i?[]:wires(-199,z-24))],
        [...spots.map(([x,y])=>post(x,y,5,z-15,15,copper)),...wires(z-24,z)],
        [block(-152,-130,304,260,z,27,silicon,{band:[21,3,'#c9ced6','#9aa2ae'],word:[-143,z+6,13,'D'+(i+1)],
          bars:[131,111].map(x=>[x-1.5,3,copper[1]]),tops:[
            ['#8b93a1',list(16,j=>[-145+74*(j>>2),-123+84*(j%4),68,78]).filter((_,j)=>j%4<3)],
            ['#a5acb8',list(16,j=>[-143+74*(j>>2),-121+84*(j%4),64,74]).filter((_,j)=>j%4<3)],
            ['#979fac',list(84,j=>[-139+74*Math.floor(j/21)+8*(j%7),-117+84*(Math.floor(j/7)%3),4,66])],
            [copper[1],list(12,j=>[-142+j*25,-4,7,8])]]})])
    }
    // 이름표가 가리킬 자리와 그 면이 향하는 쪽. 첫째가 처음 각도의 자리다
    const top=[0,0,1],front=[0,1,0],back=[0,-1,0],east=[1,0,0],west=[-1,0,0]
    return {size:[175,150,239],levels,pins:[
      {at:[[-81,65,238],[60,130,224],[60,-130,224],[152,40,224],[-152,40,224]],facing:[top,front,back,east,west]},
      {at:[[111,130,63],[-17,0,238]],facing:[front,top]},
      {at:[[-39,119,-77],[39,-119,-77],[141,39,-77],[-141,39,-77]],facing:[front,back,east,west]},
      {at:[[81,150,-220],[175,60,-220],[-81,-150,-220],[-175,60,-220]],facing:[front,east,back,west]}]}
  }
  function detail(part){
    if(part==='Si'){
      // 등각 투영에서 원은 반지름의 √2배로 보인다. 칩 배열이 원판 안에 들어오게 맞춘다
      const colors=['#a3abb8','#adb5bd','#a9a8b9','#a4b1b8'],groups=colors.map(c=>[c,[]]),shine=[]
      for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
        const x=i*35,y=j*35
        if(Math.hypot(Math.abs(x)+16,Math.abs(y)+16)>304)continue
        groups[Math.floor((i+j+16)/3)%4][1].push([x-16,y-16,32,32]);shine.push([x-14,y-14,5,28])
      }
      return {size:[314,314,80],round:444,floor:true,levels:[[post(0,0,444,-47,27,['#c6cad1','#8b929d'])],[post(0,0,434,-20,4,['#7c8491','#9aa1ac'])],
        [{kind:'face',z:-14,tops:[...groups,['#d5d9df80',shine]]}],[{kind:'line',a:[0,0,-12],b:[0,0,100],width:2,color:'#6b7480'}],
        [block(-18,-18,36,36,102,8,silicon,{tops:[['#a5acb8',[[-14,-14,28,28]]]]})]],pins:[{at:[[0,0,112]]}]}
    }
    const levels=[],columns=list(6,i=>-158+63*i),spots=columns.flatMap(x=>list(4,j=>[x,-106+75*j]))
    for(const z of [-184,55]){
      levels.push([block(-192,-142,384,284,z,89,silicon,{bars:columns.flatMap(x=>[[x-13,26,'#e8ebef'],[x-9,18,copper[1]]])})],
        [block(-192,-142,384,284,z+89,10,logic)],spots.map(([x,y])=>post(x,y,17,z+99,5,copper)))
      if(z<0)levels.push(spots.map(([x,y])=>post(x,y,15,z+104,39,copper)),spots.map(([x,y])=>post(x,y,14,z+143,11,solder)))
    }
    return {size:[192,142,184],floor:true,levels,pins:[part==='Cu'?{at:[[95,142,93],[31,44,159]],facing:[[0,1,0],[0,0,1]]}:{at:[[-32,119,-35],...spots.map(([x,y])=>[x,y,-35])]}]}
  }
  function memoryHall(){
    let s=factoryShell(blue,'DRAM    /    HBM')+fab(false)
    // Representative back-end stations in front of the wafer line.
    s+=repeat(3,i=>{
      const x=-234+i*209
      return machine(x,219,148,91,69,i===2?mint:steel)+
        (i===0?cyl(x+74,260,51,69,9,'#78a5df'):i===1?
          repeat(8,j=>box(x+46,233,56,51,69+j*8,6,blue))+box(x+8,218,16,91,69,123,slate)+box(x+7,235,88,50,188,16,steel)+box(x+51,239,41,42,159,29,mint):
          repeat(3,j=>box(x+15+j*43,240,33,44,69,15,dark)+box(x+18+j*43,243,27,38,84,5,mint)))
    })
    return {art:symbols()+s,pins:[[-143,43,153],[-78,-174,128],[228,-97,85],[-160,260,79],[49,258,180],[251,258,99]].map(p=>project(...p))}
  }
  return {draw,layers:id=>draw(id,false,true,true),before,project,powderCampus,powderHall,pouchCell,dies,detail,memoryHall}
})()
