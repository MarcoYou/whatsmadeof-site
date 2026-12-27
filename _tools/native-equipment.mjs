// Project the existing representative battery equipment layouts in their
// original x, y, z coordinates. No changes to layers, part keys or travel.
const n=x=>Math.round(x*100)/100
const P=(x,y,z)=>n(360+(x-y)*Math.sqrt(.75))+' '+n(600+(x+y)*.5-z)
const times=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('')
const paint=f=>f==='none'||f.startsWith('#')?f:'url(#eq-'+f+')'
const edge=(f,w)=>f?` stroke="${paint(f)}" stroke-width="${w}" stroke-linejoin="round"`:''
const rect=(x,y,w,h,f,r=0,s,t=.5)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${paint(f)}"${edge(s,t)}/>`
const circ=(x,y,r,f,s,t=.5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${paint(f)}"${edge(s,t)}/>`
const path=(d,f,s,w=.65)=>`<path d="${d}" fill="${paint(f)}"${edge(s,w)}/>`
const line=(d,s,w)=>path(d,'none',s,w)
const face=matrix=>(x,y,z,xml)=>`<g transform="matrix(${matrix} ${P(x,y,z)})">${xml}</g>`
const top=face('.866025 .5 -.866025 .5')
const front=face('.866025 .5 0 1')
const right=face('-.866025 .5 0 1')
const ink='#293341',seat='#141e28',rim='#ffffffad',cut='#0d172e85',nickel='#c6d1db'
const materials={
  alloy:'dfe6ee ffffff c7d3d9 a4b1be d4dce6',
  pouch:'9ba9b5 e9edf0 fcfdfa b5c0c9 e3e7ea f8f8f7 98a5b1 e7ebec',
  fold:'7d8d9e 596779 91a1ad b4c1cb 83909f 687887 92a1ae 435065',
  silver:'838e9f cbd4df f6fbff b5c3d1 7a869a',
  dark:'313d4b 536175 455367 374658 222d3a',
  slate:'83909e b0bbcb 8e9dae 67798d 7e889a',
  chrome:'374654 92a2af e7ecf1 ffffff a4afba 526176 99aaba',
  glass:'17293a 395063 70869b 2e465c 1a3246',
  foil:'7a3d2a cb6c38 f5a65e ffe1ab f5b97f c96936 a84a24 e79759',
  brass:'a86a2b f1ad4b fff0a7 eab65b 9b5923',
  graphite:'232b35 394551 243038 151c24 2c3742',
  board:'1f5a4f 358574 246458 26504c 2c7e68',
  coolant:'267493 7cb7c8 a6cddb 5d9eb5 256681',
  white:'a9b5c5 e7eef4 ffffff bdc7d4',
  orange:'bf4624 fe9248 fe6335 c44b25',
  channel:'0c161c 313d46 465768 1a2533',
}
function definitions(xml){
  const grad=(id,colors,vertical=false)=>{
    const stops=colors.split(' ')
    return `<linearGradient id="eq-${id}" x1="0" x2="${vertical?0:1}" y1="0" y2="${vertical?1:'.22'}">`+
      stops.map((c,i)=>`<stop offset="${n(i/(stops.length-1))}" stop-color="#${c}"/>`).join('')+'</linearGradient>'
  }
  return Object.entries(materials).map(([key,c])=>xml.includes('url(#eq-'+key+')')?grad(key,c):'').join('')+
    grad('side','f7fbff2a 101c2922 07142543 040c1c7a',true)+
    grad('end','2532455a 141f2f78 0a0f1796',true)
}
function box(x,y,z,w,d,h,f){
  const a=x+w,b=y+d,c=z+h
  const panel=(l,t)=>rect(0,0,l,h,f,0,ink,.45)+rect(0,0,l,h,t)
  return front(x,b,c,panel(w,'side'))+right(a,y,c,panel(d,'end'))+
    top(x,y,c,rect(0,0,w,d,f,0,'#2e3949ae',.48)+line(`M0 ${d}H${w}V0`,rim,.85))
}
function screw(x,y,r=1.85){
  return circ(x,y,r,'chrome',cut,.55)+circ(x,y,r*.52,ink)
}
const corners=(x,y,w,h,r=1.8)=>screw(x,y,r)+screw(x+w,y,r)+screw(x+w,y+h,r)+screw(x,y+h,r)
const fin=(x,y,w,count,gap=4)=>times(count,i=>rect(x,y+i*gap,w,gap*.57,seat,.9,'#ffffff4a',.5))
const shaft=(x,y,r)=>circ(x,y,r,'dark',cut)+circ(x,y,r*.86,'chrome',rim)+circ(x,y,r*.64,seat)+circ(x,y,r*.46,'chrome')+circ(x,y,r*.26,ink)
function bed(w,d,h){
  return box(2,2,0,w-4,d-4,3,'graphite')+box(0,0,3,w,d,h-3,'slate')+
    top(0,0,h,rect(3,3,w-6,d-6,'silver',1.5,cut)+corners(5,5,w-10,d-10))+
    front(0,d,h,line(`M1 3H${w-1}`,cut,1.4)+times(Math.floor(w/28),i=>screw(10+28*i,(h+1)/2)))+
    right(w,0,h,line(`M2 3H${d-2}`,cut,1.4)+times(Math.floor(d/24),i=>screw(9+24*i,(h+1)/2)))
}
// A horizontal reel viewed from the end. These tangent lines run parallel
// to the arbor, so the curved reflection tracks the cylinder exactly.
function roller(x,y,z,r,length,metal){
  const q=r*Math.SQRT1_2,c=q*.55228475
  const arc=y0=>{
    const pt=(u,v)=>P(x+u,y0,z-v)
    return `M${pt(-q,-q)}C${pt(-q+c,-q-c)} ${pt(q-c,-q-c)} ${pt(q,-q)}C${pt(q+c,-q+c)} ${pt(q+c,q-c)} ${pt(q,q)}`
  }
  const far=P(x-q,y,z+q).split(' '),near=P(x+q,y,z-q).split(' ')
  const barrel=`${arc(y)}L${P(x+q,y+length,z-q)} ${P(x-q,y+length,z+q)}Z`
  const sheen=metal==='foil'?'copperReel':'steelReel'
  return `<defs><linearGradient id="eq-${sheen}" gradientUnits="userSpaceOnUse" x1="${far[0]}" y1="${far[1]}" x2="${near[0]}" y2="${near[1]}">`+
    (metal==='foil'?['873c20','af5532','df9055','fff2c1','e8a772','bc6436','854327','ba592b']:['182430','4d6175','7a8d9c','dce2e8','f3faff','9dabb9','4c606d','1e2a33']).map((c,i)=>`<stop stop-color="#${c}" offset="${n(i/7)}"/>`).join('')+'</linearGradient></defs>'+
    path(barrel,sheen,'#34251358')+line(arc(y+1),rim,.6)+
    front(x,y+length,z,circ(0,0,r,metal,ink)+
      times(7,i=>circ(0,0,r-1-i*2.2,'none',i%2?rim:'#16233082',.35))+
      shaft(0,0,15)+times(6,i=>screw(11*Math.cos(i*Math.PI/3),11*Math.sin(i*Math.PI/3),1.25)))
}

// Web coating line, unwind and rewind rolls, slot die and dryer.
function coater(){
  const base=bed(382,142,13)+top(0,0,13,
    times(2,i=>rect(10,12+i*106,362,12,'dark',1,ink)+
      rect(12,14+i*106,358,4,'chrome',1)+times(15,j=>screw(18+24*j,21+i*106,1.4)))+
    times(4,i=>rect(86+i*54,29,49,84,'slate',3,cut)+fin(95+i*54,38,31,14,5))+
    times(2,i=>rect(10+i*294,25,68,87,'#00000063',9)))
  const reels=times(2,i=>{
    const x=44+i*294
    return roller(x,10,45,32,122,i?'dark':'foil')+
      front(x,132,45,path('M-23 32L-10 -3Q0 -15 10 -3L23 32Z','alloy',ink)+
        line('M-17 29L-9 8M17 29L9 8',cut,2)+shaft(0,0,9.5)+screw(-13,26)+screw(13,26))
  })
  // Copper web, bare margins, coated band after the slot die.
  const web=box(43,16,77,294,110,3,'foil')+top(43,16,80,
    times(2,i=>line(`M0 ${1+i*108}h294`,'#ffedc3',.75))+
    rect(63,6,231,98,'graphite',.5,cut)+rect(63,6,231,2,'#5e7179')+
    times(6,i=>line(`M63 ${10+i*18}h230`,'#ffffff17',.45)))
  const die=box(102,8,80,6,126,6,'dark')+
    right(108,8,86,rect(2,4,122,1.7,'brass'))+
    path(`M${P(91,134,96)}L${P(102,134,86)} ${P(108,134,86)} ${P(119,134,96)}Z`,'alloy',ink)+
    path(`M${P(119,8,96)}L${P(108,8,86)} ${P(108,134,86)} ${P(119,134,96)}Z`,'dark',ink)+
    box(91,8,96,28,126,19,'chrome')+
    front(91,134,115,corners(4,4,20,11,1.35)+circ(14,9.5,5,'brass',ink)+circ(14,9.5,2.5,ink))+
    right(119,8,115,rect(1,11,124,2,seat)+times(9,i=>screw(7+14*i,5,2.15)))+
    box(94,9,115,22,124,7,'silver')+
    top(94,9,122,rect(8,0,6,124,'graphite')+
      times(9,i=>screw(4.5,6+14*i,2.2)+screw(17.5,6+14*i,2.2))+
      times(3,i=>circ(11,20+i*42,5.3,'brass',cut)+circ(11,20+i*42,3,ink)))
  const oven=box(141,3,80,155,5,57,'dark')+
    box(141,134,80,155,5,57,'alloy')+
    front(141,139,137,
      rect(0,50,155,7,'dark')+rect(2,49,151,1.5,'orange')+
      times(3,i=>{
        const x=3+i*50
        return rect(x,3,48,43,'silver',2,ink,.9)+rect(x+1,4,46,41,'alloy',1.5)+
          rect(x+6,8,36,21,'graphite',2,ink)+rect(x+8,10,32,17,'glass',1.5)+
          path(`M${x+9} 27l12 -17h11l-12 17Z`,'#ffffff2e')+
          rect(x+6,32,17,3,'dark',1)+fin(x+29,32,13,3,3.2)+corners(x+3,6,42,37,1.15)
      }))+
    right(296,8,137,rect(0,0,126,49,'dark',1,ink)+rect(4,2,118,45,'slate',2,cut)+
      rect(8,35,110,10,seat,1)+line('M8 38H118','#ec8f45',1.3)+
      fin(12,8,46,5)+fin(68,8,46,5)+corners(6,4,114,40,1.2))+
    box(141,3,137,155,136,8,'silver')+
    top(141,3,145,rect(2,2,151,132,'alloy',2,ink)+corners(5,5,145,126)+
      times(3,i=>rect(8+i*47,8,45,120,'silver',2,cut)+
        corners(11+i*47,11,39,114,1.2)+fin(14+i*47,18,33,8)+fin(14+i*47,87,33,8)))+
    box(145,54,145,147,28,3,'slate')+
    top(145,54,148,times(3,i=>rect(6+47*i,3,41,22,'channel',1,cut)+
      times(9,j=>rect(8+47*i+4.4*j,5,2,18,'chrome',.55))))
  return [base,reels,web,die,oven]
}

// Sheet stacker. Two feeding cassettes, 12 plies, suction head and linear slide.
function stacker(){
  const table=bed(294,187,21)+top(0,0,21,
    times(2,i=>rect(9,9+153*i,276,16,'slate',1.5,cut)+
      rect(12,13+153*i,270,6,'channel',1)+times(12,j=>screw(19+23*j,16+153*i,2.3)))+
    times(4,i=>rect([7,77,207,277][i],28,10,131,'dark',.8,ink)+
      rect([9,79,209,279][i],32,4,123,'chrome',.8))+
    rect(90,25,114,138,'dark',2,ink)+rect(94,29,106,130,'chrome',1,cut)+
    times(13,i=>rect(100,35+i*9.5,94,6,'slate',.7,cut)))
  const feeders=times(2,i=>{
    const x=9+210*i
    const rail=j=>box(x,30+121*j,27,67,6,26,'alloy')+
      top(x,30+121*j,53,screw(4,3,1.5)+screw(63,3,1.5))+
      front(x,36+121*j,53,rect(16,5,35,6,'channel',2,ink)+
        rect(24,14,19,4,i?'silver':'foil',1)+corners(5,5,57,16,1.6))
    return box(x,30,21,67,127,6,'graphite')+
      box(x,30,27,67,123,19,'slate')+
      front(x,153,46,fin(18,3,31,3)+corners(7,4,53,10))+
      right(x+67,30,46,fin(10,3,107,3)+corners(5,4,113,10))+
      rail(0)+box(x+3,36,46,61,114,5,i?'silver':'foil')+
      top(x+3,36,51,rect(3,3,55,108,i?'dark':'graphite',1,cut)+
        rect(6,6,49,102,'none',1,'#ffffff52',.6)+
        times(3,j=>rect(12+j*13,106,6,7,i?'silver':'foil',.3)))+
      rail(1)
  })
  const layers=times(12,i=>{
    const z=21+3*i,metal=i%4?'silver':'foil'
    if(i%2)return box(93,25,z,108,138,3,'white')+top(93,25,z+3,
      rect(2,2,104,134,'none',1,'#91a2b5',.45)+line('M4 6H104M4 132H104',rim,.45))
    return box(94,26,z,106,136,3,metal)+top(94,26,z+3,rect(3,3,100,130,'graphite',1))
  })
  const pads=times(3,j=>times(4,i=>{
    const x=110+i*26,y=35+j*59
    return top(x,y,94,circ(0,0,8,'graphite',ink))+
      top(x,y,95.5,circ(0,0,7.5,'slate',cut))+
      top(x,y,96,circ(0,0,7,'graphite',ink))+
      box(x-4,y-4,96,8,8,5,'brass')
  }))
  const head=pads+box(94,26,101,106,136,7,'dark')+
    front(94,162,108,times(8,i=>screw(5+13.5*i,3.5,1.6)))+
    right(200,26,108,times(9,i=>screw(7+15*i,3.5,1.6)))+
    box(97,29,108,100,130,5,'alloy')+
    top(97,29,113,corners(5,5,90,120)+rect(7,7,86,116,'slate',2,ink)+
      times(2,i=>rect(9,10+80*i,82,30,'silver',1,cut)+
        times(4,j=>shaft(20+j*20,25+80*i,7.3)))+
      rect(10,44,80,42,'dark',2,ink)+corners(16,50,68,30,2.35))
  const slide=box(0,77,113,294,33,5,'dark')+box(0,77,118,294,31,24,'alloy')+
    front(0,108,142,rect(3,2,288,20,'slate',1,cut)+
      rect(6,5,282,5,'channel',1)+rect(6,13,282,5,'channel',1)+
      times(14,i=>screw(13+20*i,11.5,1.7)))+
    right(294,77,142,rect(2,2,27,20,'dark',1,ink)+shaft(15.5,12,9.5)+corners(5,5,21,14,1.3))+
    top(0,77,142,rect(2,3,290,25,'channel',1,cut)+rect(6,11,282,9,'chrome',1)+
      times(67,i=>line(`M${8+i*4.1} 11l3 9`,cut,1))+
      times(2,j=>rect(3,4+18*j,288,5,'silver',.7)+times(14,i=>screw(13+20*i,6.5+18*j,1.45))))+
    times(2,i=>box(i*279,77,142,15,33,7,'dark')+top(i*279,77,149,corners(4,4,7,25)))+
    box(119,77,142,56,33,7,'slate')+
    top(119,77,149,corners(5,5,46,23)+rect(11,4,34,25,'dark',3,ink)+fin(16,8,24,4))+
    front(119,110,149,rect(0,0,56,35,'silver',2,ink)+corners(5,5,46,25)+
      rect(11,4,34,27,'dark',2,cut)+shaft(28,17.5,11)+rect(0,32,56,3,'orange'))
  return [table,feeders,layers,head,slide]
}

// Electrical contacts and electronic details follow the two terminal banks
// and the nine original channels, rather than a second independent layout.
const pad=(x,y,r=2)=>circ(x,y,r,'brass',cut,.35)+circ(x,y,r*.48,seat)
function smd(x,y,w=7,h=3.5,f='graphite'){
  return rect(x,y,w,h,'chrome',.45,cut,.37)+rect(x+w*.2,y-.18,w*.6,h+.36,f,.3)
}
function ic(x,y,w,h,pins){
  const pitch=(h-1.5)/pins
  return times(pins,i=>rect(x-2,y+.95+pitch*i,w+4,pitch*.62,'chrome',.22,ink,.25))+
    rect(x,y+.7,w,h,'#08131397',1)+rect(x,y,w,h,'graphite',.8,seat,.6)+
    line(`M${x+1} ${y+h-1}v${2-h}h${w-2}`,rim,.42)+circ(x+2.5,y+2.5,1,'slate')
}
function formation(){
  const tray=bed(276,142,15)+top(0,0,15,
    rect(5,7,266,122,'graphite',3,cut)+
    times(9,i=>{
      const x=9+i*29
      return rect(x,11,22,115,'channel',1,seat)+rect(x+23,8,5,120,'chrome',1,ink)+
        times(2,j=>screw(x+25.5,12+112*j,1.65))+
        rect(x+2,131,18,6,'graphite',1)+rect(x+5,132,12,3,'slate',1)
    }))+
    front(0,142,15,times(9,i=>rect(14+29*i,4,14,6,'channel',.75,ink)+rect(16+29*i,6,10,1.4,'silver',.5)))
  const cells=times(9,i=>{
    const x=9+i*29
    // The pouch's narrow edge is crimped, with two exposed foil tabs
    // centered directly below the contact shoes.
    return right(x+22,12,95,
      path('M0 5L6 0H107L113 5V75L108 80H5L0 75Z','fold',ink)+
      rect(4,3,105,74,'pouch',4,cut)+rect(7,6,99,68,'none',3,rim,.72)+
      path('M8 60L73 7H88L23 74H10Q8 74 8 71Z','#ffffff29')+
      line('M2 9V70M111 9V70M11 78H102M11 1.5H102','#ecf5fd8c',.6))+
      front(x,125,95,
        path('M0 5L4 0H18L22 5V75L19 80H3L0 75Z','fold',ink)+
        rect(2.1,4,17.8,72,'pouch',3,cut)+rect(8,1,6,78,'fold',1,ink,.45)+
        line('M9 2V78M13 2V78',rim,.7)+line('M11 6V74',cut,.65))+
      top(x,12,95,
        path('M4 0H18L22 6V107L18 113H4L0 107V6Z','pouch',ink)+
        rect(3,4,16,105,'fold',2,cut)+rect(5,5,12,103,'silver',2,rim)+
        line('M11 3V110',cut,.8)+line('M10 3V110',rim,.65)+
        times(2,j=>rect(3,12+j*71,16,18,'graphite',2,ink)))+
      times(2,j=>box(x+5,26+71*j,95,12,14,4,j?'foil':'alloy'))
  })
  const contacts=times(18,i=>{
    const x=14+i%9*29,y=i<9?26:97
    return box(x+1,y+1,99,11,12,6,'brass')+
      front(x+1,y+13,105,line('M1 2H10M1 4H10',cut,.75))+
      box(x,y,105,13,14,10,'dark')+
      front(x,y+14,115,rect(3,.5,7,9,'brass',.3,ink)+screw(6.5,5,2.4))+
      right(x+13,y,115,rect(3,1,8,8,'foil',.65,ink))+
      box(x,y,115,13,14,3,'brass')+top(x,y,118,pad(6.5,7,3))
  })
  // A front-edge cutaway exposes the shoes contacting each cell tab.
  const pcbEdge=w=>rect(0,0,w,7,'#21433c',0,ink)+
    line(`M0 3H${w}`,'#d9b373',.6)+line(`M0 5H${w}`,'#0d3226',.65)
  const pcb=front(8,112,125,pcbEdge(260))+
    front(0,142,125,pcbEdge(8))+front(268,142,125,pcbEdge(8))+
    right(8,112,125,pcbEdge(30))+right(276,0,125,pcbEdge(142))+
    top(0,0,125,
      path('M0 0H276V142H268V112H8V142H0Z','board',ink)+
      path('M2 2H274V140H270V110H6V140H2Z','none','#aec2ac',.55)+
      corners(4,4,268,133,2.1)+screw(4,116,2.1)+screw(272,116,2.1)+
      times(3,i=>line(`M9 ${6+2*i}H265l4 4V100`,'#e2cf878b',.7))+
      times(9,i=>topTrace(9+i*29)))+
    times(9,i=>{
      const x=8+i*29
      return box(x,40,125,22,56,3,'graphite')+
        front(x,96,128,rect(2,.45,18,1.4,'brass'))+
        box(x+1,41,128,20,54,5,'dark')+
        top(x+1,41,133,
          rect(.8,.8,18.4,52.4,'graphite',1,seat)+
          rect(2,3,16,32,'slate',.8,ink)+fin(3,4.5,14,9,3.35)+
          rect(2,37,16,14.5,'channel',.5,ink)+ic(5,39,10,10,4))
    })
  function topTrace(x){
    return rect(x-1.5,12,26,97.5,'none',1,'#e2f2c188',.4)+
      times(2,j=>{
        const y=33+71*j
        return times(3,k=>line(`M${x+3+k*3} ${y+(j?-3:3)}v${j?-6:6}m6 0v${j?5:-5}`,'#dac387',.75))+
          rect(x+1,y-4.5,20,9,'brass',1,cut)+pad(x+11.5,y,3.75)+
          (j?'':smd(x+1,y-11,7,3)+smd(x+13,y-11,7,3,'brass'))
      })+
      times(5,j=>pad(x+3+j*4,14,1.3))+
      times(12,j=>line(`M${x-1} ${43+4.5*j}h24`,'#edf4d9',1.45))
  }
  return [tray,cells,contacts,pcb]
}
// Original two rows of four modules, cooling plate and side-mounted BMS.
// The case and stamped cover are cut away on the front right. The cut uses
// the same fixed projection in both frames so each layer stays registered.
function pack(){
  const shell=box(0,0,0,322,210,6,'slate')+
    top(0,0,6,rect(5,5,312,200,'dark',1,ink)+
      times(9,i=>rect(10+i*34,8,30,194,'channel',2,'#8796a5'))+
      times(15,i=>screw(9+22*i,207))+times(9,i=>screw(319,13+22*i)))+
    front(0,210,6,rect(2,1,318,3,'dark',1)+times(15,i=>screw(9+22*i,2.55,1.35)))+
    right(322,0,6,rect(2,1,206,3,'dark',1)+times(9,i=>screw(13+22*i,2.55,1.35)))+
    box(0,0,6,322,5,48,'silver')+
    front(0,5,54,rect(3,3,316,42,'dark',.5,ink)+times(9,i=>rect(7+i*34.5,5,31,38,'slate',2,cut)))+
    right(322,0,54,rect(1,1,3,46,'channel',.5))+
    top(0,0,54,times(15,i=>screw(9+22*i,2.5)))+
    box(0,5,6,5,205,48,'silver')+
    right(5,5,54,rect(3,3,199,42,'dark',1,ink)+times(6,i=>rect(6+i*33,29,28,14,'slate',1,cut)))+
    front(0,210,54,rect(1,1,3,46,'channel',.5))+
    top(0,5,54,times(9,i=>screw(2.5,9+22*i)))
  // Show the recessed coolant path on the top face of the plate.
  const flow='M303 14H21q-10 0 -10 9t10 9H287q10 0 10 9t-10 9H21q-10 0 -10 9t10 9H287q10 0 10 9t-10 9H21q-10 0 -10 9t10 9H287q10 0 10 9t-10 9H21q-10 0 -10 9t10 9H287q10 0 10 9t-10 9H21q-10 0 -10 9t10 9H303'
  const plate=box(7,7,6,309,197,9,'slate')+
    front(7,204,15,rect(2,2,305,4.5,'coolant',1,ink)+times(13,i=>screw(13+i*23.5,4.25)))+
    right(316,7,15,rect(2,2,193,4.5,'coolant',1,ink)+shaft(14,4.25,4.1)+shaft(176,4.25,4.1))+
    top(7,7,15,
      rect(2,2,305,193,'alloy',3,cut)+rect(5,5,299,187,'silver',2,ink)+
      line(flow,cut,10.5)+line(flow,'#d4ecf1',9.4)+line(flow,'#2c5f79',7.75)+
      line(flow,'#68a1ba',5.85)+line(flow,'#e0f7fa7d',2.95)+
      times(13,i=>screw(13+i*23.5,3.5)+screw(13+i*23.5,193.5))+
      times(9,i=>screw(3.5,11+i*22)+screw(305.5,11+i*22)))
  const modules=times(8,i=>{
    const x=13+i%4*68,y=i<4?14:111
    return box(x,y,15,63,86,3,'graphite')+
      box(x,y,18,63,86,27,'dark')+
      front(x,y+86,45,rect(1,1,61,25,'silver',1,ink)+rect(3,3,57,21,'slate',.5,cut)+
        corners(5,5,53,17)+times(3,j=>rect(10+j*15,5,13,17,'channel',1,cut)+rect(11+j*15,6,11,15,'dark',.75)))+
      right(x+63,y,45,rect(1,1,84,25,'slate',1,ink)+rect(4,3,78,21,'dark',1,cut)+
        times(11,j=>rect(7+j*6.7,4,4,19,'silver',.55,ink))+
        times(2,j=>rect(1,6+j*12,84,3,'alloy',.5,cut)))+
      box(x,y,45,63,86,3,'silver')+
      top(x,y,48,
        rect(3,3,57,80,'graphite',1,ink)+corners(3,3,57,80,1.65)+
        times(10,j=>rect(6,5+7.6*j,51,7,'slate',1,seat,.7)+
          rect(11,6.4+7.6*j,40,3.5,'channel',1,ink))+
        times(2,j=>rect(7+j*41,6,8,74,'foil',1,seat)+
          times(5,k=>screw(11+j*41,12+k*15.5,1.95)))+
        times(2,j=>rect(17+21*j,4,7,78,'alloy',.65,ink)+screw(20.5+21*j,7)+screw(20.5+21*j,79))+
        times(2,j=>{
          const a=6+j*40,b=i<4?69:4
          return rect(a,b,11,13,j?'orange':'graphite',1.4,ink)+
            circ(a+5.5,b+6.5,4,'brass',ink)+screw(a+5.5,b+6.5,2.65)
        }))
  })
  const bms=box(287,19,15,23,171,8,'board')+
    front(287,190,23,rect(2,1,19,6,'graphite',1,seat)+times(5,i=>rect(4+i*3,2,2,4,'brass'))) +
    right(310,19,23,line('M0 2H171M0 5H171','#cebf85',.5)+
      times(4,i=>rect(9+i*42,1,21,6,'graphite',1,ink)+times(6,j=>rect(11+i*42+j*3,2,1.4,4,'brass'))))+
    top(287,19,23,
      rect(1,1,21,169,'none',.5,'#b0c2ab',.48)+corners(3,3,17,165)+
      times(4,i=>{
        const y=7+i*40
        return times(3,j=>line(`M${3+j*2} ${y}v22l6 6v8`,'#dec681',.72))+
          smd(4,y,6,3,'brass')+smd(13,y,6,3,'silver')+
          ic(5,y+5,13,14,6)+times(5,j=>pad(5+j*3.3,y+22,1.2))+
          rect(3,y+25,17,10,'alloy',.6,ink)+rect(4,y+27,15,6,'channel',.4,ink)+
          times(6,j=>rect(5.2+j*2.25,y+28,1.1,4,'brass'))
      }))
  const edgepath='M0 0H322V40L91 210H0Z'
  const lip=path(`M${P(322,40,60)}L${P(91,210,60)} ${P(91,210,54)} ${P(322,40,54)}Z`,'dark',ink)+
    line(`M${P(322,40,57)}L${P(91,210,57)}`,'#cdd5dd',1)
  const cover=front(0,210,60,rect(0,0,91,6,'slate',.4,ink)+line('M0 4H91',cut,.8))+
    right(322,0,60,rect(0,0,40,6,'slate',.4,ink)+line('M0 4H40',cut,.8))+
    lip+
    top(0,0,60,
      path(edgepath,'silver',ink)+path('M7 7H315V36L87 203H7Z','alloy',cut)+
      path('M11 16Q11 11 16 11H305Q310 11 310 16V35L86 199H16Q11 199 11 194Z','silver','#ffffffab')+
      times(7,i=>{
        const x=17+i*42,d=171-i*25
        return rect(x,16,36,d,'slate',3,cut)+rect(x+1,17,34,d-2,'alloy',2,rim)+
          rect(x+5,20,26,d-8,'silver',2,cut)+rect(x+7,21,22,d-10,'alloy',1.5,rim)+
          times(2,j=>rect(x+10+j*11,23,5,d-14,'silver',1,cut,.4))
      })+
      times(15,i=>screw(9+22*i,3.5,2))+times(9,i=>screw(3.5,14+22*i,2))+
      times(4,i=>screw(12+22*i,206,2))+screw(318,14)+screw(318,32))
  return [shell,plate,modules,bms,cover]
}
export function enhance(slug,model){
  const generate={
    'battery-coater':coater,'battery-stacker':stacker,
    'battery-formation':formation,'automotive-pack':pack
  }[slug]
  if(!generate)return model
  const shapes=generate()
  const keys=['L0-0','L0-1','L1-0','L1-1','L1-2'].slice(0,shapes.length)
  if(shapes.length!==model.shapes.length||model.frames.length!==2||
    model.frames.some(rows=>rows.length!==keys.length||rows.some(([k,i],index)=>k!==keys[index]||i!==index)))
    throw new Error('Equipment layout changed for '+slug)
  const scope=s=>s.replaceAll('eq-','eq-'+slug+'-')
  let defs=definitions(shapes.join(''))
  model.shapes=shapes.map(s=>scope(s.replace(/<defs>([\s\S]*?)<\/defs>/g,(_,xml)=>{
    defs+=xml
    return ''
  })))
  model.defs=scope(defs)
  return model
}
