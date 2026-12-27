// Project detail in the local coordinate system of each exposed face.
// Everything here belongs to its original piece, including at part-only zoom.
const n=x=>Math.round(x*100)/100
const repeat=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
const tau=Math.PI*2
const paint=c=>c.startsWith('#')||c==='none'?c:'url(#ns-'+c+')'
const edge=(s,t)=>s?` stroke="${paint(s)}" stroke-width="${t}" stroke-linejoin="round"`:''
const rect=(x,y,w,h,c,r=0,s,t=.5)=>w<=0||h<=0?'':`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${paint(c)}"${edge(s,t)}/>`
const dot=(x,y,r,c,s,t=.55)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${paint(c)}"${edge(s,t)}/>`
const path=(d,c,s,t=.6)=>`<path d="${d}" fill="${paint(c)}"${edge(s,t)}/>`
const line=(d,s,t)=>path(d,'none',s,t)
const group=(m,g)=>g?`<g transform="${m}">${g}</g>`:''
const ice='#ffffffcc',ink='#182638b5',shade='#16223266'
const gradient=(id,stops,x=1,y=0,radial=false)=>{
 const tag=radial?'radialGradient':'linearGradient'
 const direction=radial?'cx=".38" cy=".31" r=".76"':`x1="0" y1="0" x2="${x}" y2="${y}"`
 return `<${tag} id="${id}" ${direction}>`+stops.split(' ').map(spec=>{
   const [offset,c,a=1]=spec.split('/')
   return `<stop offset="${offset}" stop-color="#${c}" stop-opacity="${a}"/>`
 }).join('')+`</${tag}>`
}
const light={
 gL:gradient('gL','0/ffffff/.52 .03/ffffff/.18 .08/182435/.11 .43/ffffff/.09 .9/162034/.18 .98/142334/.36 1/ffffff/.3',0,1),
 gR:gradient('gR','0/122235/.29 .31/f8fcff/.1 .58/0f192a/.13 .94/071124/.32 1/ffffff/.28',.9,.24),
 gT:gradient('gT','0/ffffff/.5 .08/ffffff/.09 .23/22314b/.07 .51/ffffff/.13 .6/ffffff/.26 .7/ffffff/.09 1/112034/.16',.87,.31),
 gC:gradient('gC','0/101929/.6 .034/37465e/.25 .16/ffffff/.18 .235/ffffff/.55 .32/e6edf5/.18 .61/0a1b31/.19 .79/101b29/.46 .945/c9d8eb/.18 .97/8da4bd/.08 1/0f1724/.52'),
 sh:gradient('sh','0/ffffff/.34 .34/ffffff/.06 .38/ffffff/.21 .5/ffffff/.04 .83/faecdb/.08 1/ffffff/.36',1,.22),
 gs:gradient('gs','0/ffffff .16/ffffff .32/eceef2 .67/a2adb9 .82/434f63 1/9ba8ba',0,0,true)
}
const metal=gradient('ns-alloy','0/78899a .13/b6c7d4 .32/ffffff .47/d9e0e4 .72/8a9aa9 .92/dbe2ec 1/91a0b1',.93,.32)
 +gradient('ns-chrome','0/313e50 .1/e0e7ee .19/748697 .4/f9f9fb .6/bcc9d4 .85/415466 1/adbfca')
 +gradient('ns-foil','0/875329 .15/e9b05f .3/fff1b2 .59/d7a452 .78/b76b2e .94/f3d88b 1/c1894d',1,.42)
 +gradient('ns-black','0/333d49 .24/1e2a3b .43/414e59 .7/223040 1/151c27',.94,.53)
 +gradient('ns-ceramic','0/eaf2fb .1/bfcbd1 .4/ffffff .76/d3dbe1 1/96a7ba',.71,.8)
 +gradient('ns-oxide','0/38546c .13/5b91a2 .27/7281a8 .49/344067 .65/2e627b .87/8cabc9 1/5a7398',.95,.6)
 +gradient('ns-glass','0/bcdcf8/.3 .23/183b61/.11 .25/ebffff/.33 .33/f5ffff/.45 .34/ffffff/.07 .64/5e98bd/.04 .88/ffffff/.35 1/66aac6/.15',.84,.49)
 +gradient('ns-lens','0/9eddda .07/314c6e .3/0e203c .45/224a6a .57/2d7c86 .63/539ba1 .72/11223d .87/151e2b 1/455b72',0,0,true)
 +gradient('ns-flare','0/ffffff/.65 .3/ffffff/.03 .53/2f507b/.05 1/17273e/.25',0,0,true)
 +gradient('ns-facet','0/ffffff/.36 .25/ffffff/.03 .41/c4d0df/.15 .63/10203a/.19 .94/ffffff/.2 1/000e27/.18',1,.29)
const grids=[
 ['brushed',6,4,line('M0 .5H6M2 2.5H5','#ffffff42',.35)+line('M0 1.5H4','#0d213027',.27)],
 ['carbon',4,4,rect(0,0,2,2,shade)+rect(2,2,2,2,shade)+line('M0 3H2M3 0V2','#ffffff50',.6)],
 ['mesh',5,5,dot(2.5,2.5,1.5,'#152032a8',ice,.38)+dot(2.5,2.2,.9,'#121d29')],
 ['perforated',9,9,dot(4.5,4.5,2.3,'#102138bb',ice,1)+dot(4.4,4.2,1.35,'#0c1823')],
 ['cells',13,13,rect(.7,.7,11.6,11.6,'#0d142b52',.35,'#fefcfbb3',.36)+rect(1,1,4,8,'#e3d5f850')+line('M6 1V12M8 1V12M10 1V12','#f6e6b984',.55)],
 ['laminate',2,3,line('M0 .4H2',shade,.72)+line('M0 1.3H2','#ffffff6b',.53)],
 ['capillary',5,4,line('M1 0V4',shade,1.8)+line('M2.4 0V4',ice,.84)],
 ['crystal',9,7,path('M0 0H5L3 4L0 5ZM5 0H9V3L7 4L3 4Z','#ffffff25','#431c3926',.45)+path('M3 4L7 4L6 7H2Z','#1f172528')],
 ['winding',3,3,line('M.7 0V3','#54241091',1.25)+line('M1.6 0V3','#ffdb97cc',.65)],
 ['weave',5,5,line('M0 1H5M1 0V5','#422c1259',.47)+line('M0 2H5M2 0V5','#fffcdeb3',.68)]
].map(([id,w,h,g])=>`<pattern id="ns-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${g}</pattern>`).join('')

// Construct the affine basis with the original, rounded polygon corners.
const points=p=>p.split(' ').map(q=>q.split(',').map(Number))
function plane([o,u,,v],f){
 const [x,y]=o,a=u[0]-x,b=u[1]-y,c=v[0]-x,d=v[1]-y
 const W=Math.hypot(a,b),H=Math.hypot(c,d)
 if(Math.min(W,H)<.9||Math.abs(a*d-b*c)<.3*W*H)return ''
 const m=[a/W,b/W,c/H,d/H].map(v=>+v.toFixed(5))
 return group(`matrix(${m.join(' ')} ${x} ${y})`,f(n(W),n(H)))
}
const stud=(x,y,r)=>dot(x,y,r,'chrome',ink,.52)+dot(x,y,r*.56,'#202b38',ice,.32)+line(`M${n(x-r*.35)} ${n(y+r*.27)}l${n(r*.68)} ${n(-r*.53)}`,ice,.55)
const corners=(w,h,p,fn)=>[p,w-p].map(x=>[p,h-p].map(y=>fn(x,y)).join('')).join('')
const rim=(w,h,i,r=0)=>rect(i,i,w-2*i,h-2*i,'none',r,shade,.82)+rect(i+.82,i+.82,w-2*i-1.64,h-2*i-1.64,'none',r,ice,.56)
const pcb=new Set(['#318267','#335565','#c27e42','#3d8155'])
const silicon=new Set(['#8394be','#384151','#73749c','#34343b','#3a3d46'])
const rack=new Set(['#3e5c70','#65768d','#56878e','#365973','#8595a6','#475567','#354454'])
const soft=/필름|수지|전해질|전극|접합|방벽|박막|절연|충전재|커버 유리|도파로|웨이퍼|포일|구리박|보호층|고분자|절연막|도광|실리콘|분리막|유리판|접착|패드|확산|산화|화소|납땜|분말|접촉면|리본/
function circuits(w,h,c){
 const gap=Math.min(w,h)*.07
 let g=rim(w,h,1)
 if(Math.min(w,h)<18)return g
 const count=Math.min(18,Math.floor(h/6))
 g+=repeat(count,i=>{
   const a=n(h*.47+i*h*.44/count),b=n(w*(.15+.54*i/count)),e=n(Math.min(w*.094,h*.16))
   return line(`M${n(gap)} ${a}H${b}l${e} ${-e}h${n(w*.14)}`,i%3?'#d4e5b37d':'#eecc7abc',.79)+dot(b+w*.14+e,a-e,1.03,'#163339','#ebb865',.52)
 })
 if(w>60&&h>35){
   g+=repeat(Math.min(13,Math.floor(w/12)),i=>{
     const x=n(w*.57+i*3.7)
     return rect(x,h*.74,2.5,5,'alloy',.45,ink,.33)+rect(x,h*.74+1,2.5,3,'#815436')
   })
   g+=corners(w,h,4,(x,y)=>dot(x,y,2.8,'foil',ink,.4)+dot(x,y,1.4,'#0c2128'))
 }
 return g
}
function solar(w,h){
 return rect(.7,.7,w-1.4,h-1.4,'#071936b0',1.2,ice,.52)
   +repeat(4,i=>rect(2+i*(w-3)/4,1.5,(w-6)/4,h-3,'#224a83',.6))
   +repeat(Math.floor(h/2),i=>line(`M1 ${n(1+i*2)}H${n(w-1)}`,'#c2ddf783',.4))
   +rect(1,1,w-2,h-2,'glass')
}
function phone(w,h,key){
 const r=Math.min(w,h)*.091
 if(key==='L2-1'||key==='L2-0')return rect(0,0,w,h,'black',r,'#1d2c38',1)+rect(4,4,w-8,h-8,'#121e2d',r-2,'#87989f',.65)
   +rect(5,5,w-10,h-10,'glass',r-2)+rect(w*.4,7,w*.2,2,'black',1)
   +dot(w/2,15,4,'lens','#132131',1)+dot(w/2-1,14,1,ice)
 if(key==='L1-2')return rect(1,1,w-2,h-2,'ceramic',2,ink)+rim(w,h,4,2)+rect(7,7,w-14,h-14,'brushed')+rect(w*.2,3,w*.29,4,'foil',1)+rect(w*.63,3,w*.16,4,'foil',1)
 if(key==='L0-0'||key==='L0-1')return rim(w,h,3,r)+rim(w,h,9,r-2)+rect(14,14,w-28,h*.19,'black',6,ink)+rect(14,h*.27,w-28,h*.62,'brushed',4,shade)
  +corners(w,h,9,(x,y)=>stud(x,y,2.1))+rect(w*.43,h-5,w*.14,3,ink,1)
 return ''
}

// Separate the drawings for contact plates, membrane stacks and optical films.
function plate(w,h,name){
 let g=rim(w,h,2,2)
 if(/엔드|압착|끝판|압축|체결|고정판|덮개|단판|마감|지지판|덮판/.test(name)){
   g+=rect(5,5,w-10,h-10,'alloy',3,ink)+rect(6,6,w-12,h-12,'brushed',3)
   g+=rim(w,h,15,7)+corners(w,h,10,(x,y)=>stud(x,y,4))
   for(const y of [10,h-10])g+=repeat(4,i=>stud(w*(.2+i*.2),y,2.65))
   for(const x of [10,w-10])g+=repeat(4,i=>stud(x,h*(.2+i*.2),2.65))
 }else if(/채널|분리판|유로/.test(name)){
   g+=rect(9,12,w-18,h-24,'capillary',3,ink)+rim(w,h,5,2)
 }else if(/전극|확산|촉매|섬유|기공|다공/.test(name)){
   g+=rect(5,5,w-10,h-10,'carbon')
 }else g+=rect(3,3,w-6,h-6,'brushed')
 return g
}
function cover(w,h,name,c){
 let g=rim(w,h,1.35,1.4)
 if(Math.min(w,h)<15)return g
 g+=rect(3,3,w-6,h-6,'brushed',1)
 const wide=Math.min(w,h)>39
 if(wide&&/방열|통풍|팬|공조|천장|전력 변환|랙|흡기|송풍|라디에이터|필터|타공|캐비닛|인버터|컨버터|변압기|트레이|선반/.test(name)&&c!=='#475567'){
   g+=rect(8,8,w-16,h-16,'#35445445',2,ink)+rect(8,8,w-16,h-16,'mesh',2)
 }
 if(wide&&/하우징|프레임|트레이|덮개|커버|캐비닛|섀시|상판|대판|정반|차대|지지|바닥|받침|거더|베이스|장비|탱크|대차|모터|가이드|스테이지|칩 접촉판|냉각판|스템|패널|설비|판넬|금속 외함/.test(name))g+=corners(w,h,5,(x,y)=>stud(x,y,2.25))
 return g
}
function top(w,h,{c,name,slug,key}){
 const s=Math.min(w,h)
 if(s<4)return w*h>64?rect(.1,.1,w-.2,h-.2,'facet',0,shade,.28):''
 if(slug==='electronics-phone'&&s>65){
   const item=phone(w,h,key)
   if(item)return item
 }
 if(c==='#204580'&&s>10)return solar(w,h)
 if(/태양전지|집전망/.test(name)&&s>32)return solar(w,h)
 if(c==='#652b63'||c==='#a43752'||/흡수층|폼|단열재|펄라이트/.test(name))return rect(0,0,w,h,'crystal',.2,ink)+rim(w,h,1.8)
 if(slug.startsWith('display-')||slug.startsWith('renewable-')&&/solar|perovskite|tandem/.test(slug)){
   if(/도광|전면|유리|막|표면|필름|층|확산|광판|편광|커버|보호|봉지|투명|기판|액정|극/.test(name)&&s>22)return rect(0,0,w,h,'glass',.15,'#558194bb',.72)+rim(w,h,2)
   if(s>20)return rect(2,2,w-4,h-4,'brushed')+rim(w,h,1.8,1)
   return rect(0,0,w,h,'facet',.6,ink,.34)
 }
 if(slug==='ai-gpu'&&key==='L1-0'&&s>70){
   // Recesses below the contact field, with independently routed quadrants.
   const size=Math.min(w,h)
   return rect(0,0,w,h,'#372c2a63',0,ink)+rim(w,h,2)+repeat(4,i=>{
     const a=6+(i%2)*(w-6)/2,b=6+Math.floor(i/2)*(h-6)/2
     return rect(a,b,(w-16)/2,(h-16)/2,'#783f2649',1,ice,.56)
       +repeat(10,j=>line('M'+n(a+3)+' '+n(b+4+j*size*.02)+'h'+n(size*.15)+'l'+n(size*.18)+' '+n(size*.18)+'h'+n(size*.08),'#fbe4b38a',.76))
   })
 }
 if(['ai-foil/L0-1','ai-manifold/L1-1','electronics-mounter/L0-0'].includes(slug+'/'+key))return rect(0,0,w,h,'brushed',.3,shade,.5)+rim(w,h,1)
 if(pcb.has(c)||/PCB|회로 기판|전력 기판|배선판|하부 배선|재배선|배선망|신호판/.test(name)&&s>45)return circuits(w,h,c)
 if(silicon.has(c)||/칩렛|연산 클러스터|프로세서|마이크로컨트롤러|메모리 칩|다이 배열|DSP|반도체 다이/.test(name)){
   let g=rect(.4,.4,w-.8,h-.8,c==='#8394be'?'oxide':'black',1,ink)
   if(s>10)g+=rim(w,h,1.65,.55)+rect(2,2,w-4,h-4,c==='#8394be'?'cells':'brushed')
   return g
 }
 if(s>30&&/^(electrolyzer|fuel-cell)-/.test(slug))return plate(w,h,name)
 if(c==='#aad3d7'||c==='#72a5b4'||/렌즈|표시창|모니터|광학|유리|반사경/.test(name))return rect(0,0,w,h,'glass',.45,'#386474',.65)+rim(w,h,2,1)
 if(/미세 접점|접합 패드|금 접점|접속 패드|전극|리드프레임|접속부|구리박|금속 단자|전기 단자|돌기/.test(name)&&s>9)return rect(0,0,w,h,'facet',.2,shade)+rect(1,1,w-2,h-2,'brushed')
 if(/구리 심선|케이블|버스바|관로|베어링|연결 리본|인바 띠판|급수관|권선|고압선|차축|연결봉|구동축/.test(name))return rect(.1,.1,w-.2,h-.2,'facet',.3,shade,.47)
 if(/모듈|배터리함|배터리|축전지/.test(name)&&s>30&&c==='#56878e')return rim(w,h,1.5)+rect(4,4,w-8,h-8,'brushed',1)+rect(5,5,w*.32,4,'foil',1)+rect(w*.65,5,w*.32-5,4,'chrome',1)
 if(soft.test(name)||/ai-(abf|interposer|nand|gaa|photonics|gpu|asic|foil|underfill|tim|drmos|laser|bump)$/.test(slug))return rect(.2,.2,w-.4,h-.4,'brushed',.2,shade,.35)+(s>17?rim(w,h,1.1):'')
 if(/테두리|지붕|커버|벽체|외함|프레임|데크|구조 패널|격벽|칸막이|탱크/.test(name)&&s>62){
    const bays=Math.max(2,Math.round(w/47))
    return cover(w,h,name,c)+repeat(bays,i=>rimPanel(5+i*(w-10)/bays,7,(w-10)/bays-1,h-14))
 }
 return cover(w,h,name,c)
}
const rimPanel=(x,y,w,h)=>rect(x,y,w,h,'none',.8,shade,.72)+rect(x+.8,y+.8,w-1.6,h-1.6,'none',.8,ice,.6)
function side(w,h,{name,c,slug,key},left){
 if(slug==='ai-manifold'&&key==='L1-1'&&Math.min(w,h)>15){
   const r=Math.min(w,h)*.39
   return rim(w,h,1,1)+group('translate('+n(w/2)+' '+n(h/2)+')',
     dot(0,0,r,'chrome',ink,.7)+dot(0,0,r*.83,'alloy',ice,.45)+dot(0,0,r*.71,'black',ink,.5)
       +dot(0,0,r*.58,left?'#18202b':'chrome',ice,.5)+dot(0,0,r*.36,left?'#0d1821':'black',ink,.68))
 }
 if(w<3||h<1.4)return ''
 if(h<6||w<10)return line('M.2 .48H'+n(w-.2),ice,.5)+(h>3&&w>23?line('M.2 '+n(h-.85)+'H'+n(w-.2),shade,.46):'')
 if(/^(display|fuel-cell|electrolyzer)-/.test(slug)||soft.test(name)||pcb.has(c)||silicon.has(c))return rect(.3,.3,w-.6,h-.6,'laminate',.1,shade,.47)
 const basic=rim(w,h,1,.5)
 if(w<16||h<12)return basic
 if(/운전실|차체 유리|창문|모니터|표시창/.test(name)||c==='#72a5b4')return basic+rect(2,2,w-4,h-4,'#263c51',.8,ink,.65)+rect(3,3,w-6,h-6,'glass',.75,ice,.48)
 if(/광섬유|파이버|유리|도파로|수정|거울/.test(name))return basic+rect(1,1,w-2,h-2,'glass')
 if(/열교환|탑재 컴퓨터|연료전지 스택|수전해 스택|홀더|서랍|스택|적층|필터|히트싱크/.test(name))return basic+rect(2,2,w-4,h-4,'laminate',0,ink)
 if(/배기|통풍|열교환|트레이|방열|전원|장비|보닛|엔진 블록|터빈|캐비닛|라디에이터|드라이브|압축기|배전|인버터/.test(name)||rack.has(c)&&h>28){
   const g=basic+rect(3,3,w-6,h-6,'#23334552',1,ink)+rect(3,3,w-6,h-6,'mesh',1)
   return g+(h>25&&w>48?corners(w,h,2.4,(x,y)=>stud(x,y,1.35)):'')
 }
 if(/컨테이너|골판|방벽|탱크|해치|적재|벽판/.test(name))return basic+rect(2,2,w-4,h-4,'capillary')
 if(w>35&&h>22&&/가이드|프레임|받침|대차|차대|하우징|외함|엔진|차체|지지|운반|스테이지|플레이트|기둥|거더|배터리/.test(name))return basic+rimPanel(4,4,w-8,h-8)+corners(w,h,3.7,(x,y)=>stud(x,y,1.6))
 return basic+rect(2,2,w-4,h-4,'brushed')
}

// Round hardware uses the same centre line and bore as the original paths.
function radial(x,y,r,ratio,g){
 return group('translate('+n(x)+' '+n(y)+') scale(1 '+n(ratio)+')',g)
}
function ring(p,c,{name,slug}){
 const [xr,y]=p[0],x=(p[20][0]+xr)*.5,r=xr-x,r0=p[81][0]-x
 if(!(r>4&&r0>0&&r0<r))return ''
 const copper=c==='#cf7a43'||/권선|코일/.test(name)
 const bore=r0+1.5,outer=r-1.4,gap=outer-bore
 let g=dot(0,0,r-.6,'none',ice,.94)+dot(0,0,r0+.6,'none',ink,1)
 const med=slug==='medical-mri'
 if(gap>0){
   g+=dot(0,0,(outer+bore)/2,'none',copper?'foil':med?'ceramic':'alloy',n(gap))
   if(gap>2.5)g+=dot(0,0,outer-1,'none',shade,.68)+dot(0,0,bore+.65,'none',ice,.8)
   const count=copper?Math.min(160,Math.ceil(r*1.4)):Math.round(r/12)*2
   if(gap>=3&&count>=4)g+=repeat(count,i=>group('rotate('+n(360*i/count)+')',
     copper?line('M'+n(bore)+' 0H'+n(outer),'#7c361ccc',1.4)+line('M'+n(bore)+' 1H'+n(outer),'#ffdc99b3',.57):
     /플랜지|보강 링|하우징|프레임|지지 링|외함|회전 링|덕트|림/.test(name)?stud((outer+bore)/2,0,Math.min(2.1,gap*.28)):''))
 }
 return radial(x,y,r,(p[10][1]-y)/r,g)
}
function roundTop(x,y,r,ry,c,{name,slug}){
 if(r<2||ry<1)return ''
 const finish=dot(0,0,r-.42,'none',ice,.7)
 let g=dot(0,0,r-.36,'facet',ink,.45)
 if(r>=6){
   const rock=/웨이퍼|정반|원판|연마면|다이 배열|실리콘|감광/.test(name)
   const optics=/렌즈|카메라|영상 센서|광원|광학/.test(name)
   const coil=/권선|코일|인덕터/.test(name)
   const rotor=/모터|회전자|고정자|베어링|허브|축$|임펠러|플라이휠|펌프|회전|풀리|스핀들|관성 휠/.test(name)
   if(rock){
     g=dot(0,0,r-1,'oxide',ice,.83)+dot(0,0,r-2,'glass','#43516c',.56)
     if(c==='#7888ad')g+=dot(0,0,r-3,'cells')
     g+=line('M-3 '+n(r-2)+'l3 -2 3 2',ice,.9)
   }else if(optics){
     g=dot(0,0,r-.5,'black',ink,.86)+dot(0,0,r*.9,'chrome',ice,.61)
      +dot(0,0,r*.83,'lens','#061322',1.26)+dot(-r*.23,-r*.29,r*.081,ice)
      +dot(r*.25,r*.31,r*.125,'#6e98ea77')+dot(-r*.38,-r*.09,r*.028,ice)
   }else if(c==='#293949'||c==='#1c2633'||/통로|구멍/.test(name)){
     g=dot(0,0,r-.2,'black',ink,.55)+dot(0,0,r*.94,'#111d28',shade,.6)
   }else if(coil){
     g+=dot(0,0,r*.88,'none','#6a3924',.66)+dot(0,0,r*.67,'none','#f7d394',.74)
   }else if(/가스 분배|가스 샤워|전극판|상부 전극/.test(name)){
     g+=dot(0,0,r*.93,'alloy',shade)+dot(0,0,r*.83,'mesh',ink)+dot(0,0,r*.87,'none',ice,1)
   }else if(/탐침|배선판|프로브/.test(name)){
     g+=dot(0,0,r*.94,'#295d58',ice)+dot(0,0,r*.48,'cells',ink)
     g+=repeat(64,i=>group('rotate('+n(360*i/64)+')',line('M'+n(r*.51)+' 0H'+n(r*.86),'#b5ca8f',1)+dot(r*.87,0,r*.015,'foil')))
   }else if(rotor||/정전 척|스테이지|필러|가열|하우징|챔버|진공|용기|대판|바닥|웨이퍼 척/.test(name)){
     g+=dot(0,0,r*.96,'none',shade,.7)+dot(0,0,r*.8,'none',ice,.79)
     g+=dot(0,0,r*.78,'none',ink,.75)+dot(0,0,r*.72,'brushed')
     if(r>23&&/챔버|하우징|커버|베이스|바닥|모터|펌프|회전자|고정자|회전 링/.test(name))g+=repeat(r>65?16:8,i=>stud(r*.876*Math.cos(i*tau/(r>65?16:8)),r*.876*Math.sin(i*tau/(r>65?16:8)),Math.min(r*.044,2.7)))
     if(rotor&&r>11){
       g+=dot(0,0,r*.53,'alloy',ink,.8)+dot(0,0,r*.48,'none',ice,.75)+dot(0,0,r*.34,'black',ink,.73)+dot(0,0,r*.235,'chrome',ice,.74)
       if(r>40&&/회전자|고정자/.test(name))g+=repeat(24,i=>group('rotate('+15*i+')',rect(r*.56,-r*.027,r*.195,r*.054,'black',.5)))
     }
   }else if(!/노즐|도체|와이어|배관|포트|배선|분기|유입구|연결부/.test(name)){
     g+=dot(0,0,r*.94,'none',shade,.63)+dot(0,0,r*.88,'none',ice,.65)+dot(0,0,r*.87,'brushed')
   }
 }
 return radial(x,y,r,ry/r,g+finish)
}
function axle(p,c){
 const [x,y]=p.reduce(([a,b],[u,v])=>[a+u/p.length,b+v/p.length],[0,0])
 const r=Math.abs(p[0][0]-x)+Math.abs(p[0][1]-y)
 if(r<4)return ''
 const scale=k=>p.map(([u,v])=>n(x+(u-x)*k)+','+n(y+(v-y)*k)).join(' ')
 let g='<polygon points="'+scale(.97)+'" fill="url(#ns-facet)" stroke="#ffffffac" stroke-width=".7"/>'
 g+='<polygon points="'+scale(.87)+'" fill="none" stroke="#13223391" stroke-width=".69"/>'
 if(c==='#405369'&&r>4){
   g+='<polygon points="'+scale(.72)+'" fill="url(#ns-alloy)" stroke="#112234ae" stroke-width=".84"/>'
   g+='<polygon points="'+scale(.53)+'" fill="url(#ns-black)" stroke="#ffffffaf" stroke-width=".5"/>'
 }
 return g
}
const polygon=(p,f,s=shade,t=.47)=>'<polygon points="'+p+'" fill="'+paint(f)+'"'+edge(s,t)+'/>'
function feature(raw,coords,c,context){
 const p=points(coords)
 // A projected annulus, rotor band, wheel, blade or flat contact.
 if(context.slug==='medical-mri'&&p.length===22){
   const lines=[p.slice(0,11),p.slice(11).reverse()]
   const bands=/코일|권선/.test(context.name)
   const rail=t=>lines[0].map(([x,y],i)=>n(x)+','+n(y+(lines[1][i][1]-y)*t)).join(' ')
   const edgeAt=(t,c,w)=>'<polyline points="'+rail(t)+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
   return raw+polygon(coords,'facet')+(bands?polygon(coords,'winding','#733617aa',.3):'')
     +edgeAt(.06,ice,.76)+edgeAt(.93,ink,.7)+(context.key==='L1-1'?edgeAt(.16,ice,.68)+edgeAt(.84,ice,.68):'')
 }
 if(p.length===82)return raw+ring(p,c,context)
 if(p.length===32||p.length===48)return raw+axle(p,c)
 if(p.length===4&&['#50596b','#697aa9'].includes(c))return raw+plane(p,(w,h)=>rect(0,0,w,h,c==='#697aa9'?'oxide':'black',.35,ink,.38)+rect(.66,.66,w-1.32,h-1.32,c==='#697aa9'?'cells':'brushed')+(w>10?rim(w,h,1):''))
 if(p.length===4&&/^(?:#e5b771|#cbd6e2|#d9a441|#e3bc74)$/.test(c))return polygon(coords,c==='#cbd6e2'?'ceramic':'foil',shade,.32)
 if(p.length===4&&['#223140','#20364a'].includes(c))return raw+plane(p,(w,h)=>w>6&&h>4?rect(.4,.4,w-.8,h-.8,'black',.55,ink,.5)+rect(.95,.95,w-1.9,h-1.9,'mesh',.24,ice,.34):'')
 if(p.length===4&&/^(?:#ff5265|#38d49c|#5285ff|#f5fafc)$/.test(c))return raw+polygon(coords,'flare',ink,.42)
 if(p.length<5&&Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])<5)return raw
 if(c==='#ffffff27'||c==='none'||c.length===9&&c.startsWith('#'))return raw
 return raw+polygon(coords,'facet',shade,.39)
}

function barrel(d,{name}){
 const m=d.match(/^M([-.\d]+) ([-.\d]+) v([-.\d]+) a([-.\d]+) ([-.\d]+) /)
 if(!m)return ''
 const [,x,y,h,r,v]=m.map(Number)
 if(h<5||r<6)return ''
 const arc=k=>'M'+n(x)+' '+n(y+k)+' a'+n(r)+' '+n(v)+' 0 0 0 '+n(2*r)+' 0'
 let g=line(arc(1.5),ice,.6)+line(arc(h-1.5),shade,.75)
 if(h>=13&&r>=13){
   if(/고정자|회전자|스프링|자심|권선|실리콘|차폐|코일|유도|단결정/.test(name))g+=repeat(Math.floor((h-3)/3),i=>line(arc(2.5+i*3),shade,.64)+line(arc(3.5+i*3),ice,.38))
   else if(h>18&&!/웨이퍼|광섬유|도체|용액|감광|전극|절연/.test(name)){
     for(const a of [h*.15,h*.85])g+=line(arc(a),ink,1.25)+line(arc(a-.8),ice,.64)
     if(/필터|모터|펌프|구동|발전기/.test(name)&&r>21)g+=repeat(23,i=>{
       const a=(i+1)*Math.PI/24
       return line('M'+n(x+r*(1+Math.cos(a)))+' '+n(y+v*Math.sin(a)+h*.24)+'v'+n(h*.52),shade,n(1.6*Math.sin(a)))
     })
   }
 }
 return g
}
// Hinges and protective shrouds have no box faces in the source.
function arm(xml){
 return xml.replace(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" stroke="#20364a" stroke-width="24"[^>]*\/><line [^>]*\/><line [^>]*\/>/,(_,x,y,X,Y)=>{
   const h=Math.hypot(X-x,Y-y)
   const angle=Math.atan2(Y-y,X-x)*180/Math.PI-90
   const sheath=rect(-11,-8,22,h+16,'foil',7,ink,1.1)+rect(-8,-5,2.8,h+7,ice,1.3)
    +rect(6,-4,2.3,h+8,shade,1)+rect(-3,12,1,h-24,'#fcf6c979')
   const collar=a=>rect(-12,a,24,5,'chrome',1,ink,.72)+rect(-12,a+.8,24,.75,ice,.3)
   return group('translate('+x+' '+y+') rotate('+n(angle)+')',sheath+[9,24,h-33,h-17].map(collar).join('')+
    repeat(2,i=>rect(-11,53+(h-109)*i,22,3,'#405467',.45,ink)))
 }).replace(/<circle cx="([^"]+)" cy="([^"]+)" r="18" [^>]*\/><circle [^>]*\/><circle [^>]*\/><circle [^>]*\/>/,(_,x,y)=>
   group('translate('+x+' '+y+')',dot(0,0,18,'black',ink,.76)+dot(0,0,15.8,'foil',ice,.62)+dot(0,0,10,'chrome',ink,1)+stud(0,0,6.4)+repeat(8,i=>stud(13*Math.cos(tau*i/8),13*Math.sin(tau*i/8),1.3))))
}
function trim(xml,{slug,key}){
 // The earlier diagrams reused a circuit-board primitive for these parts.
 // Keep their solid bodies, without the traces and board contact pads.
 if(slug==='ai-foil'&&key==='L0-1'||slug==='ai-manifold'&&key==='L1-1'){
   return xml.replace(/<line [^>]*stroke="#eec182"[^>]*\/>|<circle [^>]*fill="#(?:eec182|e4c389)"[^>]*\/>/g,'')
 }
 if(slug==='lng-unloader'&&['L1-0','L1-1'].includes(key))return arm(xml)
 if(slug==='battery-lfp-ess'&&key==='L5-0'){
   return xml.replace(/<polygon points="([^"]+)" fill="rgba\(150,160,172,.12\)"[^>]*\/>/g,(s,p)=>s+plane(points(p).reverse(),(w,h)=>rim(w,h,1.2)+rect(3,5,w-6,h*.13,'laminate',.5,shade)+rect(3,h*.82,w-6,h*.13,'laminate',.5,shade)))
 }
 if(slug==='display-led'&&key==='L2-1')return xml.replace(/<polygon points="([^"]+)" fill="#d6ffff28"[^>]*\/>/g,(s,p)=>s+polygon(p,'glass','#26445d77',.63))
 if(slug==='display-micro-led'&&key==='L2-0')return xml.replaceAll('fill="#20364a" stroke="none" stroke-width="0.6"','fill="url(#ns-black)" stroke="#cad6e1bc" stroke-width=".34"')
 if(slug==='power-genset-engine'&&['L0-0','L7-1'].includes(key)){
   // These two volumes are intentionally unfilled in the cutaway.
   return xml.replace(/<polygon points="([^"]+)"\/>/g,(_,p)=>polygon(p,'#bcccdc17','#2a3947b5',.82))
    .replaceAll('stroke="#1e1e1e"','stroke="#455562d9" stroke-dasharray="4 1.5"')
 }
 return xml
}

const qexp='<polygon points="([^"]+)" fill="([^"]+)"[^>]*/>'
const token=new RegExp(qexp+'|<ellipse cx="([^"]+)" cy="([^"]+)" rx="([^"]+)" ry="([^"]+)" fill="([^"]+)"[^>]*/>|<path d="([^"]+)" fill="url\\(#gC\\)"[^>]*/>|<circle [^>]+/>','g')
function decorate(xml,part){
 const units=[...xml.matchAll(token)]
 const result=[]
 let end=0
 for(let i=0;i<units.length;i++){
   const u=units[i],[raw,p,c,x,y,r,v,color,d]=u
   result.push(xml.slice(end,u.index))
   end=u.index+raw.length
   if(p){
     const b=units[i+1],t=units[i+2],left=p.split(' '),right=b?.[1]?.split(' '),roof=t?.[1]?.split(' ')
     // One box can have zero, three or four light overlays. Check shared
     // vertices to avoid joining unrelated panels painted one after another.
     if(left.length===4&&right?.length===4&&roof?.length===4&&left[2]===roof[2]&&right[2]===roof[2]&&right[3]===roof[1]&&left[3]===roof[3]&&!c.startsWith('url(')){
       const info={...part,c:t[2]}
       i+=2
       while(units[i+1]?.[2]?.startsWith('url(')&&[p,b[1],t[1]].includes(units[i+1][1]))i++
       end=units[i].index+units[i][0].length
       result.push(xml.slice(u.index,end))
       const [l,f,h]=[p,b[1],t[1]].map(points)
       result.push(plane(l.reverse(),(w,d)=>side(w,d,info,true)),plane(f.reverse(),(w,d)=>side(w,d,info,false)),plane(h,(w,d)=>top(w,d,info)))
     }else if(c.startsWith('url(')||c.startsWith('rgba('))result.push(raw)
     else result.push(feature(raw,p,c,part))
   }else if(d)result.push(raw+barrel(d,part))
   else if(x)result.push(raw+(color.startsWith('#')?roundTop(+x,+y,+r,+v,color,part):''))
   else result.push(raw.replace('fill="#fff3cd"','fill="url(#ns-ceramic)"').replace('fill="#e5b771"','fill="url(#ns-foil)"'))
 }
 return result.join('')+xml.slice(end)
}
// Extra clearance between the outer covers of fine stacks reveals the
// circuitry behind them. Translation leaves the assembled view untouched.
const spacing={
 'electronics-phone':1.64,'ai-gpu':1.8,'ai-tim':1.61,'ai-abf':1.53,'ai-foil':1.51,'ai-motherboard':1.53,
 'ai-superchip':1.61,'ai-cold-plate':1.52,'ai-cpu':1.36,'ai-asic':1.45,'ai-tray':1.43,
 'ai-ald':1.32,'ai-etch':1.28,'ai-fan':1.32,'automotive-motor':1.42,'ai-cpo':1.41,
 'agro-tractor':1.29,'automotive-platform':1.37,'medical-mri':1.55,'space-sat':1.29
}
export function surfaces(slug,m,rows){
 if(m.defs.length!==1648)throw Error('Unexpected source palette for '+slug)
 const names=new Map(rows.map(([key,name])=>[key,name]))
 const byShape=new Map(m.frames.flat().map(([key,i])=>[i,key]))
 const base=m.defs.match(/<filter .+?<\/filter>/)?.[0]||''
 m.shapes=m.shapes.map((s,i)=>{
   const key=byShape.get(i),name=names.get(key)
   if(!name)throw Error(slug+' missing part '+key)
   return trim(decorate(s,{key,name,slug}),{key,name,slug})
 })
 const ids=new Set(Array.from(m.shapes.join('').matchAll(/url\(#([^)]+)\)/g),v=>v[1]))
 m.defs=(Object.values(light).join('')+metal+grids+base).match(/<(?:linearGradient|radialGradient|pattern|filter) id="[^"]+"[\s\S]*?<\/(?:linearGradient|radialGradient|pattern|filter)>/g)
   .filter(s=>ids.has(s.split('"')[1])).join('')
 if(!m.defs||/NaN|undefined|Infinity/.test(m.shapes.join('')))throw Error('Invalid drawing for '+slug)
 for(const id of ids)if(!m.defs.includes('id="'+id+'"'))throw Error(slug+' missing material '+id)
 const gap=spacing[slug]||(/^(display|fuel-cell|electrolyzer)-/.test(slug)?1.19:1)
 if(gap!==1)for(const row of m.frames[0])row[3]=n(row[3]*gap)
 return m
}
