
{
const NS='http://www.w3.org/2000/svg',svg=document.getElementById('fig'),stack=document.getElementById('stack'),ov=document.getElementById('ov');
const C=Math.cos(Math.PI/6),S=.5,OX=360,OY=600,CU='#c2702b';
let MAP=null;const P=(x,y,z)=>{if(MAP){const m=MAP(x,y);x=m[0];y=m[1];}return[OX+(x-y)*C,OY+(x+y)*S-z];};

const pt=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}

const opq=c=>{const m=/rgba\(([^)]*)\)/.exec(c||'');if(!m)return null;const v=m[1].split(',').map(Number);return v[3]<1?'rgb('+v[0]+','+v[1]+','+v[2]+')':null;};
function box(g,x0,x1,y0,y1,z0,z1,m){
 [[P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1),m.l],[P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1),m.r],[P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1),m.t]].forEach(f=>{
  const a={points:pt(f.slice(0,4)),fill:f[4],class:'fc'+(m.d?' xd':'')};if(m.d)a['stroke-dasharray']=m.d;const o=opq(f[4]);if(o){a['data-tr']=f[4];a['data-op']=o;}el('polygon',a,g);});
 if(m.sh)el('polygon',{points:pt([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)]),fill:'url(#sh)'},g);
 if(!m.d){el('polygon',{points:pt([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)]),fill:'url(#gL)'},g);
  el('polygon',{points:pt([P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1)]),fill:'url(#gR)'},g);
  el('polygon',{points:pt([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)]),fill:'url(#gT)'},g);
  el('polyline',{points:pt([P(x0,y1,z1),P(x1,y1,z1),P(x1,y0,z1)]),fill:'none',stroke:'#fff','stroke-opacity':.75,'stroke-width':.8,class:'ln'},g);}}
function sil(g,x0,x1,y0,y1,z0,z1,d){const a={points:pt([P(x0,y0,z1),P(x1,y0,z1),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0),P(x0,y1,z1)]),class:'sil'+(d?' xd':'')};if(d)a['stroke-dasharray']=d;el('polygon',a,g);}
function ln(g,a,b,s,w,x){const o={x1:a[0].toFixed(1),y1:a[1].toFixed(1),x2:b[0].toFixed(1),y2:b[1].toFixed(1),stroke:s,'stroke-width':w||.9,class:'ln'};if(x)Object.assign(o,x);return el('line',o,g);}
function ball(g,x,y,z,r){const p=P(x,y,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:r,fill:'url(#gs)',class:'ball'},g);}
function dot(g,x,y,z,r,f){const p=P(x,y,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:r,fill:f},g);}
function grid(x0,x1,dx,y0,y1,dy){const a=[];for(let x=x0;x<=x1+.01;x+=dx)for(let y=y0;y<=y1+.01;y+=dy)a.push([x,y]);return a.sort((p,q)=>(p[0]+p[1])-(q[0]+q[1]));}
function topRect(g,x0,x1,y0,y1,z,fill,stroke,w){return el('polygon',{points:pt([P(x0,y0,z),P(x1,y0,z),P(x1,y1,z),P(x0,y1,z)]),fill:fill,stroke:stroke||'none','stroke-width':w||.6,class:'ln'},g);}

const LAYERS=[];
function layer(name,tip){const g=el('g',{class:'layer'},stack);const L={g,name,tip,subs:[]};LAYERS.push(L);return L;}
function sub(L,name,spec,sw,draw){const g=el('g',{class:'sub'},L.g);draw(g);const s={g,name,spec,sw};L.subs.push(s);
 const li=LAYERS.indexOf(L),si=L.subs.length-1;
 g.addEventListener('mouseenter',()=>{tip(name,spec);hoverBox(g,name);});
 g.addEventListener('mouseleave',()=>{resetTip();hoverBox(null);});
 g.addEventListener('click',e=>{e.stopPropagation();select(li+1,state.sel===li+1?si:-1);});
 return s;}


/* state */
const state={ex:true,sel:0,sub:-1,zoom:1};
const GAP=86,SG=32;
const tn=document.getElementById('tn'),ts=document.getElementById('ts');if(matchMedia('(hover:none)').matches)ts.textContent='부품을 누르면 이름이 뜨고 하위 소재가 펼쳐집니다.';const TN0=tn.textContent,TS0=ts.textContent;
function tip(a,b){tn.textContent=a;ts.textContent=b;}
function resetTip(){if(state.sel){const L=LAYERS[state.sel-1];if(state.sub>=0){const s=L.subs[state.sub];tip(s.name,s.spec);}else tip(L.name,L.tip);}else tip(TN0,TS0);}

function originalProjection(){
 if(MODEL.plate){
  if(!stack.querySelector('image')){
   const preview=el('image',{href:'assets/sage/supply/thumbs/'+MODEL.plate+'.webp?v=plates1',x:40,y:120,width:640,height:480},stack)
   preview.setAttribute('pointer-events','none')
   svg.setAttribute('viewBox','0 90 720 540')
  }
  return
 }
 const all=MODEL.layers.flatMap((L,i)=>L.parts.flatMap((p,j)=>p.shapes.map(o=>{
   const offset=(state.ex?i*GAP:0)+(state.sel===i+1?j*SG:state.sel&&state.sel<i+1?(MODEL.layers[state.sel-1].parts.length-1)*SG+12:0)
   const {x,y,z,w,d,h}=o
   return [P(x,y+d,z)[0],P(x+w,y,z)[0],P(x,y,z+h+offset)[1],P(x+w,y+d,z+offset)[1]]
 })))
 const lo=k=>Math.min(...all.map(a=>a[k])),hi=k=>Math.max(...all.map(a=>a[k]))
 const width=Math.max(280,hi(1)-lo(0)+84)
 svg.setAttribute('viewBox',[(lo(0)+hi(1)-width)/2,lo(2)-40,width,hi(3)-lo(2)+65].join(' '))

 LAYERS.forEach((L,li)=>{const n=li+1;
  L.subs.forEach((s,si)=>{let off=state.ex?li*GAP:0;if(state.sel===n)off+=si*SG;if(state.sel&&state.sel<n)off+=(LAYERS[state.sel-1].subs.length-1)*SG+12;
   s.g.style.transform='translate(0px,'+(-off)+'px)';});
 });
}
let project=originalProjection
function layout(){
 project(state)
 LAYERS.forEach((L,i)=>L.g.classList.toggle('on',state.sel===i+1))
 svg.classList.toggle('dim',state.sel>0);{const asm=!state.ex&&!state.sel;svg.classList.toggle('asm',asm);document.querySelectorAll('#stack [data-op]').forEach(p=>p.setAttribute('fill',p.getAttribute(asm?'data-op':'data-tr')));}
 document.getElementById('bEx').classList.toggle('on',state.ex);document.getElementById('bCo').classList.toggle('on',!state.ex);
 document.getElementById('bAll').classList.toggle('on',state.sel===0);
 document.getElementById('tEx').textContent=state.ex?'조립하기':'분해하기';
 document.querySelector('.sheet span:nth-child(4)').textContent=state.ex?'등각 · 분해':'등각 · 조립';resetTip();renderTree();showPanel();renderDetail();
 selBox(null);clearTimeout(layout.t);layout.t=setTimeout(drawSel,760);
}
function select(n,si){if(n)state.ex=true;document.getElementById('ci').style.display='none';document.querySelector('.side.right').scrollTop=0;state.sel=n;state.sub=n?si:-1;layout();}

/* selection overlay */
function svgRect(node){const rects=(node.fragments||[node]).map(g=>g.getBoundingClientRect())
 const edge=(side,fn)=>fn(...rects.map(r=>r[side]))
 const r=rects.length?{left:edge('left',Math.min),top:edge('top',Math.min),right:edge('right',Math.max),bottom:edge('bottom',Math.max)}:node.getBoundingClientRect(),m=svg.getScreenCTM().inverse();
 const a=new DOMPoint(r.left,r.top).matrixTransform(m),b=new DOMPoint(r.right,r.bottom).matrixTransform(m);return {x:a.x,y:a.y,w:b.x-a.x,h:b.y-a.y};}
let hov=null;
function hoverBox(node,label){if(hov){hov.remove();hov=null;}document.querySelectorAll('.row.hv').forEach(r=>r.classList.remove('hv'));
 if(!node)return;const r=svgRect(node);hov=el('g',{},ov);
 el('rect',{x:r.x-2,y:r.y-2,width:r.w+4,height:r.h+4,fill:'none',stroke:'#0d99ff','stroke-width':.6,'stroke-opacity':.45},hov);
 if(label){const t=el('text',{x:r.x+r.w+12,y:r.y+r.h/2+4,'font-size':11,'font-family':'Pretendard Variable, Pretendard, sans-serif','font-weight':600,fill:'#fff'},hov);t.textContent=label;
  const w=t.getComputedTextLength()+12;let x=r.x+r.w+8;const vb=svg.viewBox.baseVal;if(x+w>vb.x+vb.width-4)x=Math.max(vb.x+4,r.x-8-w);t.setAttribute('x',x+6);
  hov.insertBefore(el('rect',{x:x,y:r.y+r.h/2-9,width:w,height:18,rx:3,fill:'#1e1e1e','fill-opacity':.78}),t);}
 const hit=[...document.querySelectorAll('.row')].find(row=>{const n=+row.dataset.n;if(!n)return false;const L=LAYERS[n-1];return (row.dataset.s!==undefined?L.subs[+row.dataset.s].g:L.g)===node||(row.dataset.s===undefined&&(L.g.contains(node)||L.g.fragments?.includes(node))&&!(state.sel===n));});
 if(hit)hit.classList.add('hv');}
let selG=null;
function selBox(r,label){if(selG){selG.remove();selG=null;}if(!r)return;selG=el('g',{},ov);
 el('rect',{x:r.x-3,y:r.y-3,width:r.w+6,height:r.h+6,fill:'none',stroke:'#0d99ff','stroke-width':.75,'stroke-opacity':.6},selG);
 [[r.x-3,r.y-3],[r.x+r.w+3,r.y-3],[r.x-3,r.y+r.h+3],[r.x+r.w+3,r.y+r.h+3]].forEach(p=>el('rect',{x:p[0]-2,y:p[1]-2,width:4,height:4,fill:'#fff',stroke:'#0d99ff','stroke-width':.6,'stroke-opacity':.6},selG));
 const t=el('text',{x:r.x-3,y:r.y-10,'font-size':11,'font-family':'Pretendard Variable, Pretendard, sans-serif','font-weight':600,fill:'#fff'},selG);t.textContent=label;
 const w=t.getComputedTextLength()+12;const bg=el('rect',{x:r.x-3,y:r.y-25,width:w,height:18,rx:3,fill:'#0d99ff','fill-opacity':.82});selG.insertBefore(bg,t);t.setAttribute('x',r.x+3);}
function drawSel(){if(!state.sel){selBox(null);return;}const L=LAYERS[state.sel-1];const node=state.sub>=0?L.subs[state.sub].g:L.g;selBox(svgRect(node),state.sub>=0?L.subs[state.sub].name:L.name);}

/* detail view: the selected component alone, enlarged, in a second frame */
const cv=document.getElementById('cv'),fig2=document.getElementById('fig2');
/* section-cut detail drawings: each component sliced open, with numbered callouts */
const DC={cu:'#c2702b',sol:'#b8bcc4',si:'#9aa0ad',ox:'#dde2ea',abf:'#b08146',gl:'#efe7c8',rs:'#c9b16a',sr:'#2f6a45',ni:'#8a8e96',au:'#e3b23c',emc:'#2a2a2f',muf:'#45454c',uf:'#c9963e',ta:'#5d6270',diel:'#e4e8ef',fet:'#c8cfdc',fin:'#6b7da8',gate:'#4b5060',cap:'#8a6fd1',die:'#a7a2c2',air:'#fafafa'};
const shade=(h,k)=>{if(h[0]!=='#')return h;const n=parseInt(h.slice(1),16),f=c=>Math.max(0,Math.min(255,Math.round(c*k)));return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';};
function kit(g,W,D){
 const A={g,W,D,co:[]};
 A.Q=(x,y,z)=>[(x-y)*C,(x+y)*.5-z];
 A.F=(f,u,z)=>f==='L'?A.Q(u,D,z):A.Q(W,u,z);
 A.poly=(pts,fill,o)=>el('polygon',Object.assign({points:pt(pts),fill:fill,stroke:'rgba(0,0,0,.22)','stroke-width':.4,class:'ln','stroke-linejoin':'round'},o||{}),g);
 A.rect=(f,u0,u1,z0,z1,fill,o)=>A.poly([A.F(f,u0,z0),A.F(f,u1,z0),A.F(f,u1,z1),A.F(f,u0,z1)],fill,o);
 A.both=(u0,u1,v0,v1,z0,z1,fill,o)=>{A.rect('L',u0,u1,z0,z1,fill,o);A.rect('R',v0,v1,z0,z1,fill,o);};
 A.circ=(f,uc,zc,ru,rz,fill,lo,hi,o)=>{const p=[];for(let i=0;i<40;i++){const a=i/40*2*Math.PI;let z=zc+rz*Math.sin(a);if(lo!=null)z=Math.max(lo,Math.min(hi,z));p.push(A.F(f,uc+ru*Math.cos(a),z));}return A.poly(p,fill,o);};
 A.top=(pts,z,fill,o)=>A.poly(pts.map(p=>A.Q(p[0],p[1],z)),fill,o);
 A.trect=(x0,x1,y0,y1,z,fill,o)=>A.top([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z,fill,o);
 A.disk=(x,y,z,r,fill,half,o)=>{const p=[];for(let i=0;i<=32;i++){const a=half?Math.PI+i/32*Math.PI:i/32*2*Math.PI;p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}return A.top(p,z,fill,o);};
 A.sphere=(x,y,z,r)=>{const p=A.Q(x,y,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:r,fill:'url(#gs)',class:'ball'},g);};
 A.dots=(f,u0,u1,z0,z1,n,r,fill,seed,keep)=>{let s=seed||7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){const u=u0+rnd()*(u1-u0),z=z0+rnd()*(z1-z0);if(keep&&!keep(u,z))continue;const p=A.F(f,u,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:(r*(.6+rnd()*.8)).toFixed(2),fill:fill},g);}};
 A.strata=(x0,x1,y0,y1,list)=>{list.forEach(s=>{const [z0,z1,f]=s;
   A.poly([A.Q(x0,y1,z0),A.Q(x1,y1,z0),A.Q(x1,y1,z1),A.Q(x0,y1,z1)],shade(f,.94));
   A.poly([A.Q(x1,y0,z0),A.Q(x1,y1,z0),A.Q(x1,y1,z1),A.Q(x1,y0,z1)],shade(f,.82));});
  const t=list[list.length-1],b=list[0];A.poly([A.Q(x0,y0,t[1]),A.Q(x1,y0,t[1]),A.Q(x1,y1,t[1]),A.Q(x0,y1,t[1])],shade(t[2],1.06));
  A.zmin=Math.min(A.zmin==null?1e9:A.zmin,b[0]);
  A.poly([A.Q(x0,y1,b[0]),A.Q(x1,y1,b[0]),A.Q(x1,y1,t[1]),A.Q(x0,y1,t[1])],'url(#gL)',{stroke:'none'});
  A.poly([A.Q(x1,y0,b[0]),A.Q(x1,y1,b[0]),A.Q(x1,y1,t[1]),A.Q(x1,y0,t[1])],'url(#gR)',{stroke:'none'});
  A.poly([A.Q(x0,y0,t[1]),A.Q(x1,y0,t[1]),A.Q(x1,y1,t[1]),A.Q(x0,y1,t[1])],'url(#gT)',{stroke:'none'});
  el('polyline',{points:pt([A.Q(x0,y1,t[1]),A.Q(x1,y1,t[1]),A.Q(x1,y0,t[1])]),fill:'none',stroke:'#fff','stroke-opacity':.8,'stroke-width':.9,class:'ln'},g);
  el('polygon',{points:pt([A.Q(x0,y0,t[1]),A.Q(x1,y0,t[1]),A.Q(x1,y0,b[0]),A.Q(x1,y1,b[0]),A.Q(x0,y1,b[0]),A.Q(x0,y1,t[1])]),class:'sil'},g);};
 A.wires=(z,h,i,step,w)=>{/* alternate direction per metal layer */
  const sq=(f,len)=>{for(let u=6;u<len-6;u+=step)A.rect(f,u,u+w,z,z+h,DC.cu);},st=(f,len)=>{for(let u=8;u<len-8;u+=step*4)A.rect(f,u,Math.min(u+step*3,len-8),z,z+h,DC.cu);};
  if(i%2===0){sq('L',W);st('R',D);}else{st('L',W);sq('R',D);}};
 A.cyl=(x,y,z0,z1,r,fill)=>{const side=[],top=[];for(let i=0;i<=24;i++){const a=(-45+i*7.5)*Math.PI/180;side.push(A.Q(x+r*Math.cos(a),y+r*Math.sin(a),z0));}
  for(let i=24;i>=0;i--){const a=(-45+i*7.5)*Math.PI/180;side.push(A.Q(x+r*Math.cos(a),y+r*Math.sin(a),z1));}
  A.poly(side,fill);A.poly(side,'url(#gC)',{stroke:'none'});A.disk(x,y,z1,r,shade(fill,1.12));};
 A.ball=(x,y,z,r)=>{const p=A.Q(x,y,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:r,fill:'url(#gs)',class:'ball'},g);};
 A.call=(p,name,spec)=>A.co.push([p,name,spec]);
 return A;}

// Coordinates here are local to the owning part. The same geometry moves with
// its layer and remains selectable in both the exploded and assembled states.
const machineColors={
 strakes:'#c4d1d7',grains:'#ede5d4',plywood:'#e4b67b',insul:'#ffd584',barrier:'#388e93',corrugated:'#b9cbdc',
 outerWall:'#cdd6dd',coldWall:'#ffe6ab',innerWall:'#7fbac6',skirt:'#7990a4',
 sphereLNG:'#c6dae8',tankRoof:'#d9e2e8',innerArm:'#fe9d39',outerArm:'#ffd466',
 coupler:'#50969e',orvPanel:'#599bbc',crankshaft:'#648697',crosshead:'#d3e1ea',cylinderTop:'#48b29f',
 mirrorLeft:'#7eb2c2',mirrorRight:'#7eb2c2',waferDock:'#1e73b3',
 pixelMatrix:'#2b636e',flexTail:'#ac6824',clearFilm:'#93c0d2',softFilm:'#b4e1ec',
 diffuser:'#e5edfa',electronFilm:'#1aabbd',holeFilm:'#ea994a',polar:'#37547e',analyzer:'#426098',
 qdFilm:'#ffda93',liquid:'#8bdece',rgbEmitter:'#d94167',blueEmitter:'#3264ed',filterRGB:'#44b793',
 qdPixel:'#4ac196',pixelBank:'#192c47',lampBoard:'#f2f5f7',zoneBoard:'#183347',whiteLamp:'#ffce44',
 miniLamp:'#357dfa',smdHousing:'#354157',smdCover:'#aacddb',smdPixel:'#cc5063',microPads:'#e3bc74',
 microPixel:'#4ad896',microBank:'#253856',
 pvSilver:'#bac6d9',pvBuffer:'#77c5d2',pvElectron:'#478cbd',pvGrain:'#652b63',
 pvHole:'#e28a54',pvITO:'#70d4d1',pvSubstrate:'#a3d5e9',pvSilicon:'#234c89',
 pvJunction:'#36b2a9',pvSelective:'#f0a75b',pvWide:'#a43752',pvFullerene:'#644ca4',
 cab:'#72a5b4',bonnet:'#7cba48',hopper:'#d7e1e7',tractorRoof:'#7cba48',
 bridge:'#f16b43',hoist:'#f5b944',crab:'#e6edf2',gantryLeg:'#ee6946',
 alternator:'#53717d',diesel:'#f7b53c',radiator:'#405566',skid:'#535f6e',
 coldShell:'#479dba',warmShell:'#8e9fb3',compressor:'#28888e',expansion:'#d49a41',
 wetDeck:'#68849b',towerFan:'#dfe8ee',spray:'#96acbd',basin:'#48647c',
 drivetrain:'#59899e',towerMast:'#e5eff7',lensBarrel:'#5e7595',objective:'#24485c',
 cameraDeck:'#dce3eb',baffle:'#314c61',float:'#ffc035',deck:'#ffbc32',
 flange:'#cc794a',hoistDeck:'#edbb5a',stage:'#788da3',opticalFrame:'#aabccd',
 maskStage:'#ccd7df',mirror:'#7bbcce',lightSource:'#298398',
 pvFilm:'#dce7f0',panelGlass:'#c1dee7',access:'#7a92a7'
}
function drawMachine(g,{type:t,x,y,z,w,d,h}){
 const C=machineColors[t],navy='#20364a',iron='#546779',silver='#c1d1dc',white='#f5fafc',amber='#ffb336'
 const p=(a,b,c)=>P(x+a,y+b,z+c)
 const block=(a,b,c,W,D,H,color)=>box(g,x+a,x+a+W,y+b,y+b+D,z+c,z+c+H,
   {t:color,l:shade(color,.85),r:shade(color,.7)})
 const poly=(color,...points)=>el('polygon',{points:pt(points.map(q=>p(...q))),fill:color},g)
 const face=(a,b,c,W,H,color)=>poly(color,[a,b,c],[a+W,b,c],[a+W,b,c+H],[a,b,c+H])
 const end=(a,b,c,D,H,color)=>poly(color,[a,b,c],[a,b+D,c],[a,b+D,c+H],[a,b,c+H])
 const roof=(a,b,c,W,D,color)=>topRect(g,x+a,x+a+W,y+b,y+b+D,z+c,color)
 const rod=(a,b,color,width=1)=>ln(g,p(...a),p(...b),color,width,{'stroke-linecap':'round'})
 const rivet=(a,b,c,r=1,color=white)=>dot(g,x+a,y+b,z+c,r,color)
 const sub=(type,a,b,c,W,D,H)=>drawPart(g,{type,x:x+a,y:y+b,z:z+c,w:W,d:D,h:H})
 const drum=(a,b,c,r,H,color)=>{
   const [cx,cy]=p(a,b,c+H),rx=r*1.225,ry=r*.707
   if(H)el('path',{d:'M'+(cx-rx)+' '+cy+'v'+H+'a'+rx+' '+ry+' 0 0 0 '+2*rx+' 0v-'+H+'Z',fill:shade(color,.7)},g)
   el('ellipse',{cx,cy,rx,ry,fill:color,stroke:iron,'stroke-width':.5},g)
 }
 const bolts=(a,b,c,r,n,size=1)=>{for(let i=0;i<n;i++){
   const f=i*2*Math.PI/n
   rivet(a+r*Math.cos(f),b+r*Math.sin(f),c,size)
 }}
 // Horizontal shell along x. Trace the tangency points to keep the head round.
 function barrel(a,b,c,len,r,color,flange=true){
   const q=(s,angle,k=1)=>[s,b+r*k*Math.cos(angle),c+r*k*Math.sin(angle)]
   const ring=(s,k)=>Array.from({length:32},(_,j)=>q(s,j*Math.PI/16,k))
   for(const [start,stop,light] of [[0,3,.68],[3,6,.88],[6,9,1.07],[9,12,.9],[12,16,.75]]){
     const arc=s=>Array.from({length:stop-start+1},(_,i)=>q(s,(i+start)*Math.PI/16-Math.PI/4))
     poly(shade(color,light),...arc(a),...arc(a+len).reverse())
   }
   poly(shade(color,.6),...ring(a+len,1))
   if(flange){
     poly(silver,...ring(a+len,.94))
     poly(shade(color,.74),...ring(a+len,.78))
     for(let i=0;i<12;i++)rivet(...q(a+len,i*Math.PI/6,.86),1.4,navy)
   }
 }
 function fence(a,b,c,len,H=14){
   for(let i=0,n=Math.ceil(len/28);i<=n;i++)rod([a+i*len/n,b,c],[a+i*len/n,b,c+H],amber,1.6)
   for(const k of [.5,1])rod([a,b,c+H*k],[a+len,b,c+H*k],amber,1.5)
 }
 switch(t){
 case 'plywood':
   block(0,0,0,w,d,h,C)
   for(let i=1;i<h;i+=2)face(0,d,i,w,.7,'#986034')
   break
 case 'insul':
   block(0,0,0,w,d,h,C)
   for(let i=0;i<82;i++)rivet(3+(i*57)%234,d,2+i*i*7%(h-4),.9,'#ae8048')
   for(const a of [80,160])rod([a,0,h],[a,d,h],'#d8a05a',1)
   break
 case 'barrier':
   block(0,0,0,w,d,h,C)
   face(0,d,1,w,3,silver)
   for(let i=0;i<24;i++)rod([i*10,0,h],[i*10,d,h],'#62ccc7',1)
   break
 case 'grains':
   block(0,0,0,w,d,h,C)
   for(let i=0;i<50;i++)rivet(2+(i*29)%(w-4),d,2+((i*53)%101)/101*(h-4),1.8,i%3?'#a99982':white)
   break
 case 'strakes':
   block(0,0,0,w,d,2,C)
   for(const f of [.22,.5,.78]){
     const a=w*f
     roof(a,0,2,10,d,'#73899c')
     block(a-2,0,2,4,d,h-3,'#809aaf')
     rod([a,0,h-1],[a,d,h-1],'#445a6c',3)
     rod([a,0,h],[a,d,h],white,1.4)
     rod([a,d,2],[a,d,h-1],navy,1)
   }
   break
 case 'corrugated':{
   // A continuous stamped sheet. At a crossing, the smaller fold flows into the larger one.
   const high=h>15, xs=high?[.5]:[.18,.5,.82], ys=high?[.5]:[.27,.73]
   const axis=(span,centers,r)=>[[0,0],...centers.flatMap(f=>
     [0,.16,.82,1,.82,.16,0].map((v,i)=>[span*f+r*(i-3)/3,v])),[span,0]]
   const X=axis(w,xs,h*1.28),Y=axis(d,ys,h*.99)
   const at=(i,j)=>{
     const [a,u]=X[i],[b,v]=Y[j]
     return [a,b,2+(h-2)*(.9*u+.65*v-.55*u*v)]
   }
   for(let j=1;j<Y.length;j++)for(let i=1;i<X.length;i++){
     const A=at(i-1,j-1),B=at(i,j-1),D=at(i-1,j),E=at(i,j)
     const k=(B[2]-A[2]+D[2]-A[2])/h
     poly(k>.32?'#f3fbff':k>.02?'#d8e8f0':k<-.32?'#50697f':k<-.02?'#889eb3':C,A,B,E,D)
     if(j===Y.length-1||i===X.length-1){
       const edge=q=>[q[0],q[1],q[2]-2]
       if(j===Y.length-1)poly(iron,D,E,edge(E),edge(D))
       if(i===X.length-1)poly(navy,B,E,edge(E),edge(B))
     }
   }
   break
 }
 case 'outerWall':case 'coldWall':case 'innerWall':case 'skirt':{
   const r=w/2,full=t==='skirt'&&w<60
   const q=(i,k,Z)=>[r+k*Math.cos(i*Math.PI/16),r+k*Math.sin(i*Math.PI/16),Z]
   if(t==='innerWall')drum(r,r,0,r,4,C)
   for(let i=0;i<(full?32:22);i++){
     const j=i+9,a=q(j,r,0),b=q(j+1,r,0),A=q(j,r,h),B=q(j+1,r,h)
     const R=r-(t==='skirt'?4:8)
     poly(shade(C,.64+.18*Math.cos(i/6)),a,b,B,A)
     if(!full)poly(shade(C,.78+.17*Math.cos(i/4)),q(j,R,0),q(j+1,R,0),q(j+1,R,h),q(j,R,h))
     poly(C,A,B,q(j+1,R,h),q(j,R,h))
     if(!full&&(i===0||i===21)){
       const k=i===0?j:j+1
       poly(C,q(k,r,0),q(k,R,0),q(k,R,h),q(k,r,h))
     }
   }
   if(t==='skirt'&&full)for(const k of [0,h-6]){drum(r,r,k,r+6,6,silver);bolts(r,r,k+6,r+3,10)}
   break
 }
 case 'sphereLNG':{
   const r=w/2,[cx,cy]=p(r,r,r)
   el('circle',{cx,cy,r:r*1.225,fill:'url(#gs)',stroke:iron,'stroke-width':1},g)
   for(let i=-2;i<=2;i++){
     const a=r*Math.cos(i*.41)*1.225
     el('ellipse',{cx,cy:cy-r*Math.sin(i*.41),rx:a,ry:a*.577,fill:'none',stroke:i?iron:navy,'stroke-width':i?.55:3},g)
   }
   break
 }
 case 'tankRoof':
   for(let i=0;i<8;i++)drum(w/2,w/2,i*h/8,w/2*Math.sqrt(1-i/8),h/8,C)
   break
 case 'innerArm':case 'outerArm':{
   const inner=t==='innerArm'
   const start=inner?[0,18,0]:[0,18,h],stop=inner?[w,18,h]:[w,18,0]
   if(inner)block(0,0,0,39,36,38,iron)
   rod(start,stop,navy,24);rod(start,stop,C,19)
   rod([0,24,start[2]],[w,24,stop[2]],white,3)
   const joint=inner?[48,18,57]:start
   for(const [r,col] of [[18,iron],[14,amber],[8,navy],[4,silver]])rivet(...joint,r,col)
   break
 }
 case 'coupler':
   barrel(0,d/2,d/2,w,d/2-3,C)
   for(const a of [0,w-7])barrel(a,d/2,d/2,7,d/2,silver)
   break
 case 'orvPanel':
   for(let i=0;i<8;i++){
     drum(5+9*i,d/2,0,4.5,h,C)
     block(4+9*i,d/2,0,2,10,h,silver)
   }
   for(const H of [34,116])block(0,d,H,w,2,5,iron)
   break
 case 'crankshaft':
   barrel(0,29,29,w,11,iron)
   for(let i=0;i<3;i++){
     const a=44+85*i
     for(const k of [0,35])barrel(a+k,29,29,10,27,C)
     barrel(a+10,43,34,25,9,silver)
   }
   barrel(w-10,29,29,10,29,iron)
   break
 case 'crosshead':
   block(15,12,0,16,16,h,C)
   for(const H of [0,h-20])barrel(0,20,H,w,16,iron)
   block(0,0,h-20,w,d,20,silver)
   break
 case 'cylinderTop':
   block(0,0,0,w,d,h,C)
   drum(w/2,d/2,h,30,3,silver)
   bolts(w/2,d/2,h+4,26,10,2.4)
   break
 case 'pixelMatrix':
   block(0,0,0,w,d,h,C)
   for(let i=0;i<18;i++)rod([6+i*13.4,3,h],[6+i*13.4,d-3,h],'#75c3bc',1.1)
   for(let j=0;j<6;j++){
     rod([3,10+j*25,h],[w-3,10+j*25,h],'#d4b16c',1.6)
     for(let i=0;i<6;i++)roof(4+i*40,7+j*25,h,9,6,navy)
   }
   break
 case 'flexTail':
   block(0,0,0,w,d,2,C)
   for(let i=0;i<16;i++)roof(3+i*5,0,2,2,d,'#f5c36c')
   block(13,9,2,60,18,3,navy)
   roof(18,12,5,3,3,silver)
   break
 case 'clearFilm':case 'softFilm':case 'diffuser':case 'electronFilm':case 'holeFilm':
 case 'polar':case 'analyzer':case 'qdFilm':case 'liquid':{
   const opacity={clearFilm:'23',softFilm:'14',diffuser:'85',liquid:'90',polar:'ac',analyzer:'32',qdFilm:'86'}
   face(0,d,0,w,h,shade(C,.82))
   end(w,0,0,d,h,shade(C,.68))
   roof(0,0,h,w,d,C+(opacity[t]||'c1'))
   rod([0,0,h],[w,0,h],C)
   rod([0,0,h],[0,d,h],C)
   if(t==='liquid'){
     for(let i=0;i<70;i++){
       const a=i%10*23+12,b=12+21*Math.floor(i/10),k=5*Math.cos(i*1.8)
       rod([a-k,b-6,h],[a+k,b+6,h],'#398d9e',3)
     }
   }else if(t==='qdFilm'){
     for(let i=0;i<100;i++)rivet(5+((i*103)%229),5+(i*79)%139,h,2.5,i%2?'#e44356':'#0e9270')
   }else if(t==='polar'||t==='analyzer'){
     for(let i=1;i<20;i++)t==='polar'?rod([i*12,0,h],[i*12,d,h],'#b8dce5',.8):
       rod([0,i*7.5,h],[w,i*7.5,h],'#caebfa80',.75)
   }else if(t==='clearFilm'||t==='holeFilm'){
     poly('#ffffff27',[28,0,h],[74,0,h],[174,d,h],[146,d,h])
   }
   break
 }
 case 'rgbEmitter':case 'blueEmitter':case 'filterRGB':case 'qdPixel':case 'pixelBank':{
   const ink=['#ff5265','#38d49c','#5285ff']
   if(t!=='qdPixel')block(0,0,0,w,d,h,navy)
   if(t==='pixelBank'){
     for(let i=0;i<18;i++)roof(4+i*13,4,h,11,d-8,'#0c1929')
     break
   }
   for(let i=0;i<18;i++){
     const a=4+i*13,color=t==='blueEmitter'?'#3272fb':ink[i%3]
     const left=a+(t==='rgbEmitter'?1:0)
     roof(left,4,h,t==='rgbEmitter'?9:11,d-8,color)
     if(t==='qdPixel'&&i%3!==2)for(let j=0;j<12;j++)rivet(a+3+j%2*5,10+j*11,h,1.6,'#fff4c2')
     if(t!=='filterRGB')face(a,d,1,11,h-2,shade(color,.78))
   }
   const rows=t==='filterRGB'?8:5
   for(let j=1;j<rows;j++)roof(2,3+(d-6)*j/rows,h,w-4,t==='rgbEmitter'?4:2,navy)
   break
 }
 case 'lampBoard':case 'zoneBoard':
   block(0,0,0,w,d,h,C)
   for(let i=0;i<5;i++)roof(9,13+i*30,h,w-18,3,t==='zoneBoard'?'#638899':'#d0d8d9')
   if(t==='zoneBoard'){
     for(let j=0;j<3;j++)for(let i=0;i<4;i++)
       roof(i*60+1,j*50+1,h,58,48,(i+j)%2?'#4385a8':'#2a587c')
   }
   break
 case 'whiteLamp':case 'miniLamp':{
   const mini=t==='miniLamp',N=mini?12:5,M=mini?6:3
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
     const a=(i+.5)*w/N,b=(j+.5)*d/M
     if(mini){
       roof(a-6,b-6,h,12,12,'#bbebff')
       roof(a-4,b-4,h,8,8,C)
     }else{
       drum(a,b,0,14,h-3,silver)
       drum(a,b,h-3,11,3,white)
       rivet(a,b,h,6,C)
     }
   }
   break
 }
 case 'smdHousing':case 'smdCover':case 'smdPixel':
 case 'microPads':case 'microPixel':case 'microBank':{
   const micro=t.startsWith('micro'),M=micro?6:4,N=micro?10:6
   const W=w/N,D=d/M
   if(t==='microPads')block(0,0,0,w,d,2,'#20374a')
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
     const a=i*W,b=j*D
     if(t==='smdHousing'){
       block(a+2,b+2,0,W-4,D-4,h,C)
       roof(a+5,b+5,h,W-10,D-10,'#0e1927')
     }else if(t==='smdCover'){
       roof(a+4,b+4,h,W-8,D-8,'#d6ffff28')
       roof(a+5,b+5,h,W-10,2,'#ffffff80')
     }else if(t==='microBank'){
       roof(a,b,h,2,D,navy)
       roof(a,b,h,W,2,navy)
     }else if(t==='microPads'){
       for(let k=0;k<3;k++)roof(a+2+7*k,b+5,h,6,16,C)
     }else{
       for(let k=0;k<3;k++){
         const color=['#ff4764','#28ef91','#5297ff'][k]
         const x0=a+(micro?2.4:6)+k*(micro?7:10),y0=b+(micro?6:10)
         if(micro){
           face(x0,y0+13,0,5.5,h,shade(color,.62))
           roof(x0,y0,h,5.5,13,color)
         }
         else block(x0,y0,0,8,17,h,color)
       }
     }
   }
   break
 }
 case 'pvGrain':case 'pvWide':{
   // Facets stand for magnified polycrystalline grains. Keep shared vertices
   // deterministic so adjacent faces meet in the SVG thumbnail and the viewer.
   block(0,0,0,w,d,h,C)
   const cols=11,rows=8
   const vertex=(i,j)=>[
     w*(i+(i&&i<cols ? .32*Math.sin(i*13+j*71):0))/cols,
     d*(j+(j&&j<rows ? .32*Math.cos(i*29+j*9):0))/rows,h]
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const color=shade(C,.78+.073*((i*13+j*7+i*j)%7))
     poly(color,vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1))
   }
   poly('#ffdbc833',[0,0,h],[w*.23,0,h],[w*.61,d,h],[w*.52,d,h])
   break
 }
 case 'pvSilicon':
   block(0,0,0,w,d,h,C)
   for(let i=1;i<30;i++)rod([2,i*d/30,h],[w-2,i*d/30,h],'#577ec0',.85)
   for(let i=1;i<5;i++)rod([w*i/5,0,h],[w*i/5,d,h],'#a5c6de',1.5)
   break
 case 'pvSilver':
   block(0,0,0,w,d,h,C)
   if(h>1)roof(2,2,h,w-4,d-4,'#d2dbe4')
   break
 case 'pvSubstrate':case 'pvITO':case 'pvHole':case 'pvElectron':
 case 'pvSelective':case 'pvJunction':case 'pvFullerene':case 'pvBuffer':{
   // Keep the exposed edges solid, even where light passes through the top.
   face(0,d,0,w,h,shade(C,.8))
   end(w,0,0,d,h,shade(C,.64))
   roof(0,0,h,w,d,C+({pvSubstrate:'38',pvHole:'25',pvITO:'44',pvFullerene:'29'}[t]||'72'))
   rod([0,d,h],[0,0,h],C,1.5)
   rod([0,0,h],[w,0,h],C,1.5)
   if(t==='pvSubstrate'||t==='pvITO'||t==='pvJunction')
     poly('#ffffff38',[w*.12,0,h],[w*.29,0,h],[w*.7,d,h],[w*.58,d,h])
   break
 }
 case 'coldShell':case 'warmShell':{
   const r=d/2-3
   for(const a of [21,w-49])block(a,1,0,27,d-2,22,iron)
   barrel(0,d/2,49,w,r,C)
   for(const a of [4,32,w-41,w-10])barrel(a,d/2,49,6,r+1,silver,false)
   for(const b of [d/2-15,d/2+15]){
     barrel(w,d/2,49+b-d/2,9,11,C)
     barrel(w+9,d/2,49+b-d/2,1,7,navy,false)
   }
   for(const a of [42,w-43]){
     drum(a,d/2,81,11,17,iron)
     drum(a,d/2,97,16,5,C)
     drum(a,d/2,102,9,0,navy)
     bolts(a,d/2,102,12,8)
   }
   face(57,d-3,43,44,14,navy)
   for(let k=0;k<3;k++)face(61,d-3,46+k*3,28-k*4,1.2,silver)
   break
 }
 case 'compressor':
   for(const a of [10,99])block(a,4,0,17,91,23,iron)
   block(0,0,20,135,100,6,navy)
   barrel(6,49,55,90,29,C)
   for(let i=0;i<8;i++)barrel(9+i*9,49,55,3,31,'#389ca2',false)
   barrel(87,49,55,47,36,'#50898f')
   block(24,28,83,43,42,18,silver)
   block(27,30,101,37,38,3,iron)
   for(let i=0;i<2;i++){
     const b=12+i*75
     drum(119,b,0,10,54,iron)
     drum(119,b,11,14,5,silver)
   }
   break
 case 'expansion':
   drum(23,23,0,10,47,'#af773b')
   for(const H of [4,27,43])drum(23,23,H,17,5,C)
   drum(23,23,48,5,14,iron)
   drum(23,23,62,21,4,'#e36d49')
   drum(23,23,66,5,3,silver)
   bolts(23,23,66,13,6,2)
   break
 case 'skid':
   for(const b of [0,d-14])block(0,b,0,w,14,h,iron)
   for(const a of [0,45,156,272,w-16])block(a,0,0,16,d,h,iron)
   for(let i=0;i<8;i++)face(12+44*i,d,4,16,6,navy)
   break
 case 'alternator':
   block(0,4,0,w,d-8,13,iron)
   barrel(0,d/2,49,w,46,C)
   for(let i=0;i<11;i++)barrel(7+i*6,d/2,49,2,47,'#91abb9',false)
   block(15,21,91,62,72,26,C)
   block(12,18,117,68,78,4,silver)
   face(24,93,97,40,15,navy)
   for(const a of [17,75])for(const b of [22,92])rivet(a,b,121,1.6,iron)
   break
 case 'diesel':
   block(0,6,0,w,d-12,18,navy)
   block(0,6,18,w,d-12,63,C)
   for(let i=0;i<6;i++){
     const a=6+25*i
     block(a,9,81,21,94,15,'#e39829')
     block(a+1,13,96,19,86,13,amber)
     for(const b of [19,92])rivet(a+10,b,109,2,iron)
     rod([a+10,105,73],[a+10,116,53],iron,6)
     face(a+4,106,24,13,17,'#a97328')
   }
   barrel(9,116,53,155,7,iron)
   for(const a of [23,45,67]){
     drum(a,116,11,8,26,white)
     drum(a,116,37,9,5,iron)
     drum(a,116,26,8,4,'#3987b4')
   }
   barrel(0,41,126,100,14,iron)
   for(const a of [16,82])block(a,29,109,6,24,5,navy)
   rod([104,116,53],[123,116,92],iron,10)
   rod([123,116,92],[123,116,133],iron,10)
   rod([123,116,133],[147,116,140],iron,10)
   break
 case 'radiator':
   block(0,0,0,w,d,h,iron)
   end(w,7,8,d-14,h-16,navy)
   for(let i=12;i<h-7;i+=5)end(w,8,i,d-16,1,'#8599a6')
   for(const b of [13,d/2,d-13])end(w,b,7,3,h-14,iron)
   for(let i=4;i<w-2;i+=6)roof(i,7,h,2,d-14,navy)
   face(0,d,h-15,w,10,amber)
   for(const a of [7,w-7])for(const c of [7,h-7])rivet(a,d,c,1.8)
   break
 case 'basin':
   block(0,0,0,w,d,h,C)
   block(-3,-3,h-5,w+6,d+6,5,silver)
   roof(6,6,h,w-12,d-12,'#4a99b8')
   barrel(w,32,h/2,11,11,iron)
   break
 case 'wetDeck':
   block(0,0,0,w,d,h,C)
   for(let i=5;i<h-3;i+=8){
     face(0,d,i,w,4,navy)
     end(w,0,i,d,4,'#3d596c')
     rod([0,d,i+5],[w,d,i+5],silver,1.6)
   }
   for(let i=0;i<5;i++)block(i*(w-6)/4,d-1,0,6,5,h+46,silver)
   for(let i=0;i<4;i++)block(w-1,i*(d-6)/3,0,5,6,h+46,silver)
   for(let i=6;i<w-3;i+=7)roof(i,3,h,3,d-6,iron)
   break
 case 'spray':
   for(let i=0;i<5;i++){
     const b=14+i*36
     for(let j=0;j<6;j++)drum(20+j*34,b,0,5,10,'#4084bb')
     barrel(6,b,14,w-12,6,C,false)
   }
   block(90,4,17,17,d-8,13,'#4d86ac')
   break
 case 'towerFan':
   block(0,0,0,w,d,8,C)
   drum(w/2,d/2,8,85,17,iron)
   sub('fan',w/2-80,d/2-80,24,160,160,4)
   fence(0,1,8,w,22)
   fence(0,d,8,w,22)
   for(const a of [5,32])rod([a,d+6,-146],[a,d+6,27],iron,4)
   for(let i=0;i<14;i++)rod([5,d+6,-139+i*12],[32,d+6,-139+i*12],silver,2)
   break
 case 'pvFilm':case 'panelGlass':
   // The cell grid belongs underneath the cover. Retain a reflection in assembly.
   block(0,0,0,w,d,h,'#c2d8e2')
   for(const e of g.children)e.classList.add('pv-cover')
   if(t==='pvFilm')break
   for(const a of [0,w-4])block(a,0,-6,4,d,h+6,silver)
   for(const b of [0,d-4])block(0,b,-6,w,4,h+6,silver)
   poly('#faffff38',[15,4,h],[65,4,h],[170,d-4,h],[120,d-4,h])
   break
 case 'cab':
   block(0,0,0,w,d,h,navy)
   face(5,d,10,w-10,h-15,'#629ba9')
   end(w,5,9,d-10,h-14,'#345b72')
   poly('#a3d7dc',[7,d,11],[26,d,11],[58,d,h-5],[39,d,h-5])
   poly('#4d8295',[w,7,9],[w,18,9],[w,49,h-5],[w,38,h-5])
   face(32,d,7,4,h-11,navy)
   face(9,d,35,12,3,navy)
   rod([w-5,d,h-9],[w-5,d+14,h-9],navy,3)
   block(w-11,d+13,h-24,10,4,19,navy)
   rod([w,d/2,9],[w,d-18,h-22],navy,2)
   for(let i=0;i<3;i++)block(w-27,d+1,-61+i*18,27,16,4,iron)
   for(const a of [w-26,w-2])rod([a,d+4,-61],[a,d+4,0],iron,3)
   break
 case 'tractorRoof':
   block(0,0,0,w,d,h,C)
   for(const b of [7,d-19])end(w,b,1,12,h-2,white)
   drum(12,d-11,h,5,4,navy)
   drum(12,d-11,h+4,5,7,amber)
   break
 case 'bonnet':
   block(0,0,0,w,d,h,C)
   end(w,5,6,d-10,h-12,navy)
   for(let i=11;i<h-13;i+=4)end(w,8,i,d-16,1.6,iron)
   for(const b of [9,d-25])end(w,b,h-17,16,8,white)
   face(0,d,h-17,w,5,'#ffe377')
   for(let i=0;i<6;i++)face(w-48+i*6,d,11,3,27,navy)
   drum(8,14,h,5,62,iron)
   drum(8,14,h+61,6,5,navy)
   block(w-6,7,-10,20,d-14,12,iron)
   break
 case 'hopper':
   block(0,0,16,w,d,h-16,C)
   poly('#acb9c5',[0,d,16],[w,d,16],[w-17,d-15,0],[17,d-15,0])
   poly('#788e9c',[w,d,16],[w,0,16],[w-17,15,0],[w-17,d-15,0])
   face(w*.4,d,21,w*.2,h-28,iron)
   for(let i=0;i<4;i++)face(w*.4+2,d,25+i*6,8,1,white)
   for(const a of [6,w-12])face(a,d,h-12,6,12,navy)
   break
 case 'gantryLeg':
   block(0,0,0,w,d,h,C)
   for(const H of [4,14,24])face(0,d,H,w,5,white)
   for(const a of [2,w-3])rod([a,d,36],[a,d,h],silver,1.8)
   for(let i=40;i<h;i+=9)rod([2,d,i],[w-3,d,i],white,1.2)
   break
 case 'bridge':
   for(const b of [0,d-19]){
     block(0,b,0,w,19,17,C)
     block(0,b-2,17,w,23,4,iron)
     face(1,b+19,5,w-2,3,white)
     for(let i=0;i<w;i+=25)face(i,b+19,1,2,16,'#b94428')
     const m=139
     for(const a of [28,175])rod([a,b+9,20],[m,b+9,h],C,10)
     for(const a of [0,237,w-5])rod([a,b+9,20],[m,b+9,h],iron,2)
     fence(0,b+20,21,w,10)
   }
   for(const a of [1,146,w-10])block(a,19,0,9,d-38,17,'#d25435')
   block(132,0,h-4,14,d,6,C)
   break
 case 'crab':
   block(0,0,0,w,d,9,iron)
   for(const b of [26,d-25])barrel(12,b,20,w-24,11,silver)
   block(5,d-7,-32,36,29,36,'#e9eff3')
   face(8,d+22,-22,30,19,'#305d77')
   end(41,d-5,-22,25,19,navy)
   block(3,d-9,4,40,33,3,C)
   fence(4,d,9,w-8,13)
   break
 case 'hoist':
   block(0,0,0,w,d,h,C)
   for(const a of [0,w-18])block(a,-3,-3,18,d+6,19,iron)
   for(let i=24;i<w-23;i+=14)face(i,d,2,7,h-4,navy)
   break
 case 'drivetrain':
   block(0,0,0,w,d,4,iron)
   sub('roll',4,0,1,26,d,26)
   for(let i=2;i<d-2;i+=6)sub('roll',3,i,0,28,2,28)
   block(w-6,5,6,6,d-10,12,C)
   break
 case 'towerMast':
   for(let j=0;j<3;j++){
     const H=h/3
     drum(w/2,d/2,H*j,w/2+2-j,H,C)
     drum(w/2,d/2,H*j,w/2+2.6-j,1.5,iron)
   }
   drum(w/2,d/2,0,16,3,silver)
   bolts(w/2,d/2,3,14,10)
   face(6,d+2,4,8,15,iron)
   face(7,d+2,5,6,13,silver)
   break
 case 'lensBarrel':
   for(const [H,R,D,color] of [[0,1,7,iron],[7,.91,h-14,C],[h-7,.97,7,silver]]){
     drum(w/2,d/2,H,w/2*R,D,color)
   }
   for(const j of [.26,.48,.7])drum(w/2,d/2,j*h,w*.48,3,navy)
   bolts(w/2,d/2,h,w*.44,12,1.8)
   break
 case 'objective':
   for(const [k,color] of [[1,navy],[.87,'#295877'],[.79,'#347b9b'],[.63,'#153e61'],[.45,'#102540']])
     drum(w/2,d/2,0,w/2*k,h,color)
   rivet(w*.6,d*.39,h,w*.06,'#d9ffff')
   rivet(w*.68,d*.38,h,w*.02,'#90d6fe')
   break
 case 'cameraDeck':
   block(0,0,0,w,d,h,silver)
   for(const a of [6,w-12])for(const b of [6,d-12])block(a,b,h,6,6,4,navy)
   for(const b of [10,d-32])block(15,b,h,23,19,8,amber)
   for(const a of [10,w-22])roof(a,38,h,12,72,'#aebdce')
   break
 case 'baffle':
   // Cutaway facing the viewer keeps the lens group visible inside the tube.
   for(let j=0;j<20;j++){
     const q=(i,H,R=1)=>[w/2+w/2*R*Math.cos((i+10)*Math.PI/16),d/2+d/2*R*Math.sin((i+10)*Math.PI/16),H]
     poly(j<10?navy:'#314c61',q(j,0),q(j+1,0),q(j+1,h),q(j,h))
     poly(silver,q(j,h),q(j+1,h),q(j+1,h,.88),q(j,h,.88))
     for(let k=20;k<h;k+=33)rod(q(j,k),q(j+1,k),iron,2)
   }
   break
 case 'float':
   block(0,0,0,w,d,h,C)
   for(const b of [15,d-25]){
     block(0,b,h, w,10,2,iron)
     for(const a of [6,w-6])rivet(a,b+5,h+2,2)
   }
   for(let i=0;i<3;i++)face(9+i*17,d,5,9,h-10,navy)
   for(let i=0;i<3;i++)end(w,14+i*50,9,40,10,white)
   break
 case 'deck':
   block(0,0,0,w,d,h,C)
   for(const b of [26,d-34])block(6,b,h,w-12,9,3,iron)
   for(let j=0;j<2;j++){
     block(31+j*146,44,h,114,58,2,'#d49225')
     for(let i=0;i<7;i++)roof(37+j*146+i*15,49,h+2,8,48,'#eeb754')
   }
   for(let i=0;i<10;i++)face(8+i*32,d,5,19,9,i%2?white:navy)
   for(const b of [7,d-28])end(w,b,4,21,10,white)
   end(w,39,3,67,12,navy)
   break
 case 'flange':
   sub('winding',0,0,0,w,d,h)
   bolts(w/2,d/2,h,w*.448,24,4.5)
   for(let i=0;i<24;i++)rivet(w/2+w*.448*Math.cos(i*Math.PI/12),d/2+d*.448*Math.sin(i*Math.PI/12),h,3,navy)
   break
 case 'hoistDeck':
   block(0,0,0,w,d,h,C)
   fence(0,0,h,w,32)
   fence(0,d,h,w,32)
   barrel(90,35,h+19,58,19,'#367896')
   for(let i=0;i<6;i++)barrel(96+i*7,35,h+19,2,20,silver,false)
   break
 case 'waferDock':
   block(0,0,0,w,d,22,iron)
   block(1,0,22,w-2,6,h-22,silver)
   block(6,6,22,w-12,d-9,42,C)
   for(let i=0;i<6;i++)face(10,d-3,26+6*i,w-20,2,'#5e9cd7')
   block(4,6,64,w-8,d-7,5,navy)
   block(20,16,69,w-40,21,7,silver)
   face(9,d,7,44,7,navy)
   face(58,d,7,8,6,'#5bf0b9')
   break
 case 'mirrorLeft':case 'mirrorRight':{
   const sign=t==='mirrorLeft'?1:-1
   const rim=(a,H,r)=>[w/2+r*Math.cos(a),d/2+r*Math.sin(a),H+sign*13*Math.cos(a)]
   const ring=(H,r)=>Array.from({length:32},(_,i)=>rim(i*Math.PI/16,H,r))
   const arc=H=>Array.from({length:17},(_,i)=>rim(i*Math.PI/16-Math.PI/4,H,39))
   poly(iron,...arc(0),...arc(h).reverse())
   poly(silver,...ring(h,39))
   poly('#478ba6',...ring(h,34))
   poly('#aee5ee',...ring(h,29))
   for(let j=0;j<8;j++)rivet(...rim(j*Math.PI/4,h,36),1.4,navy)
   break
 }
 case 'stage':
   block(0,0,0,w,d,h,iron)
   block(4,4,h,w-8,d-8,3,silver)
   for(const a of [6,w-28]){
     block(a,10,h+3,22,d-20,8,navy)
     block(a+7,10,h+11,8,d-20,2,white)
   }
   for(let i=0;i<14;i++)face(16+i*31,d,8,21,9,navy)
   break
 case 'opticalFrame':
   for(const a of [0,w-12])for(const b of [0,d-12]){
     block(a,b,0,12,12,h,C)
     for(let i=0;i<4;i++)block(a-2,b-2,i*61,16,16,6,iron)
   }
   for(let i=0;i<6;i++){
     const H=49+i*38
     block(0,0,H,w,13,8,iron)
     block(i%2?22:w-41,12,H,20,103,8,silver)
   }
   break
 case 'maskStage':
   block(0,0,0,w,d,h,silver)
   roof(35,27,h,w-70,d-54,iron)
   roof(43,35,h,w-86,d-70,navy)
   for(const a of [8,w-23]){
     block(a,9,h,15,d-18,6,iron)
     for(let j=0;j<7;j++)rivet(a+7,17+j*23,h+6,2)
   }
   for(let i=0;i<5;i++)face(22+i*32,d,7,19,7,navy)
   break
 case 'mirror':
   drum(w/2,d/2,0,w/2,h,iron)
   drum(w/2,d/2,h,w*.435,2,'#75aebc')
   drum(w/2,d/2,h+2,w*.36,1,'#b1dfed')
   bolts(w/2,d/2,h,w*.47,8,1.3)
   break
 case 'lightSource':
   drum(w/2,d/2,0,w/2,h,C)
   for(const j of [0,.15,.69,.95])drum(w/2,d/2,j*h,w*.52,6,silver)
   drum(w/2,d/2,h,w*.38,6,navy)
   drum(w/2,d/2,h+6,w*.21,3,'#8acdeb')
   bolts(w/2,d/2,h+1,w*.44,10)
   break
 case 'access':
   block(0,0,0,w,d,h,C)
   for(const a of [0,w-10])block(a,0,0,10,d,h,'#b7c7d3')
   for(const a of [15,w-15])for(let c=8;c<h;c+=14)rivet(a,d,c,1.6,navy)
   break
 }
}

// Included in the common template runtime. Each part can contain several primitives.
const colors = {
 ...machineColors,
 thruster:'#ffc94c',rim:'#b8cddd',winding:'#cf7a43',liner:'#446782',jacket:'#ed9546',pipewall:'#8ca3b6',
 pixel:'#6684e8',emerald:'#5abc99',coral:'#db7152',roll:'#a4b5c6',tire:'#364454',brace:'#677f96',backbrace:'#839aab',arm:'#526579',backarm:'#758aa1',rotor:'#c7dbe9',pv:'#204580',wheel:'#98a6b8',impeller:'#527185',steel:'#c6d0db', rail:'#66778b', vent:'#8595a6', dark:'#354454', lid:'#dae2e9',
 pcb:'#318267', trace:'#c27e42', pin:'#e2ae52', chip:'#384151', die:'#8394be',
 dram:'#73749c', gold:'#edbb5a', resin:'#e5c493', glass:'#aad3d7', oxide:'#dce7f0',
 copper:'#cc794a', ceramic:'#ddc398', sink:'#a0acba', fins:'#c67b49', board:'#335565', shell:'#365973',stripe:'#408dd8',cargoBlue:'#4586c7',cargoTeal:'#25a9a1',cargoOrange:'#e98943',
 port:'#b8c8d7', slot:'#293442', tray:'#65768d', node:'#3e5c70', battery:'#56878e',
 fan:'#475567', pump:'#3c8eac', hole:'#344455', tube:'#5ca0ce', hot:'#db7152',
 coil:'#ba6539', wafer:'#7888ad', disk:'#9aa8bc', ball:'#b1b8c4', water:'#50adce',
 lens:'#9ad7df', fiber:'#f0c341', wire:'#313947', rubber:'#33373c', film:'#dfa969',
 via:'#cf8253', pad:'#cbd6e2', grid:'#e5b771', reel:'#769bb8', core:'#db9858'
}
function drawPart(g,{type:t,x,y,z,w,d,h}) {
 const col=colors[t],X=x+w,Y=y+d,Z=z+h,u=x+w/2,v=y+d/2,r=w/2
 if (!col || ![x,y,z,w,d,h].every(Number.isFinite) || Math.min(w,d,h)<=0)
   throw Error('Invalid geometry '+JSON.stringify({t,x,y,z,w,d,h}))
 if(machineColors[t])return drawMachine(g,{type:t,x,y,z,w,d,h})
 const paint=(c,a=x,b=X,l=y,k=Y,i=z,j=Z)=>box(g,a,b,l,k,i,j,
   {t:c,l:shade(c,.84),r:shade(c,.67),sh:t==='die'||t==='glass'})
 const line=(a,b,c,e,color,width=1)=>ln(g,P(a,b,Z),P(c,e,Z),color,width)
 const rect=(a,b,c,e,color)=>topRect(g,a,b,c,e,Z,color)
 const cyl=(a,b,i,j,R,c)=>{
   const p=P(a,b,j),rx=R*Math.SQRT2*C,ry=R/Math.SQRT2
   const path='M'+(p[0]-rx)+' '+p[1]+' v'+(j-i)+' a'+rx+' '+ry+' 0 0 0 '+2*rx+' 0 v'+(i-j)+'Z'
   for(const fill of [shade(c,.84),'url(#gC)'])el('path',{d:path,fill},g)
   el('ellipse',{cx:p[0],cy:p[1],rx,ry,fill:c,stroke:'#263340','stroke-width':.5},g)
 }
 switch(t){
 case 'rim':case 'liner':case 'winding':case 'jacket':case 'pipewall':{
   const ratio=t==='pipewall'?.89:t==='winding'?.79:t==='liner'?.84:t==='jacket'?.72:.63
   const arc=(rad,H,start,end)=>Array.from({length:end-start+1},(_,j)=>{
     const a=(j+start)*Math.PI/20-Math.PI/4
     return P(u+rad*Math.cos(a),v+rad*Math.sin(a),H)
   })
   const wall=(rad,a,b,fill)=>el('polygon',{points:pt([...arc(rad,Z,a,b),...arc(rad,z,a,b).reverse()]),fill},g)
   wall(r*ratio,20,40,shade(col,.59))
   wall(r,0,10,shade(col,.7))
   wall(r,10,20,shade(col,.85))
   el('polygon',{points:pt([...arc(r,Z,0,40),...arc(r*ratio,Z,0,40).reverse()]),fill:col,stroke:'#314a62','stroke-width':.5},g)
   return
 }
 case 'rotor':{
   const hub=51
   const center=(a,b)=>P(x+a,y+d,z+hub+b)
   for(let i=0;i<3;i++){
     const angle=i*2*Math.PI/3
     const pts=[[0,0],[-6,22],[-1,92],[2,92],[9,25],[4,0]]
     const turn=([a,b])=>center(a*Math.cos(angle)+b*Math.sin(angle)+w/2,b*Math.cos(angle)-a*Math.sin(angle))
     el('polygon',{points:pt(pts.map(turn)),fill:'#e5eff7',stroke:'#536e8b','stroke-width':1},g)
     el('polygon',{points:pt([[0,0],[2,92],[9,25],[4,0]].map(turn)),fill:'#a3bacb'},g)
   }
   return
 }
 case 'pv':
   paint(col)
   for(let i=1;i<7;i++)line(x+i*w/7,y,x+i*w/7,Y,'#6c91c5',.6)
   for(let i=1;i<4;i++)line(x,y+i*d/4,X,y+i*d/4,'#c0d6ee',.9)
   return
 case 'roll':case 'tire':case 'thruster':{
   // Trace just the visible half of the barrel, between the two parallel tangents.
   const ring=(a,k=1)=>Array.from({length:32},(_,i)=>{
     const angle=i*Math.PI/16-Math.atan2(w,h)
     return P(u+k*r*Math.cos(angle),a,z+h/2*(1+k*Math.sin(angle)))
   })
   const face=(pts,fill)=>el('polygon',{points:pt(pts),fill,stroke:'#354454','stroke-width':.5},g)
   const top=ring(y),bottom=ring(Y)
   for(const [a,b,f] of [[0,6,.65],[6,10,.83],[10,16,1.07]])
     face([...top.slice(a,b+1),...bottom.slice(a,b+1).reverse()],shade(col,f))
   face(bottom,col)
   if(t==='thruster'){
     face(ring(Y,.86),'#243449')
     for(let i=0;i<5;i++){
       const blade=[[.08,0],[.49,-.12],[.78,.27],[.72,.58],[.35,.61]]
       face(blade.map(([radius,offset])=>{
         const angle=2*Math.PI*i/5+offset
         return P(u+r*radius*Math.cos(angle),Y,z+h/2*(1+radius*Math.sin(angle)))
       }),'#c5dce6')
     }
     face(ring(Y,.21),'#e6a630')
     return
   }
   if(t==='tire'){
     // Offset lugs on the exposed half of the tread, then a recessed wheel hub.
     const at=(i,a)=>P(u+r*Math.cos(i*Math.PI/16-Math.atan2(w,h)),a,z+h/2*(1+Math.sin(i*Math.PI/16-Math.atan2(w,h))))
     for(let i=1;i<16;i++){
       ln(g,at(i,y+1),at(i-.45,v),'#1c2c3d',w*.038)
       ln(g,at(i-.45,v),at(i,Y-1),'#1c2c3d',w*.038)
     }
     face(ring(Y,.89),'#273646')
     face(ring(Y,.67),'#d4e1e8')
     face(ring(Y,.57),'#e2a732')
     for(let i=0;i<8;i++)dot(g,u+r*.39*Math.cos(i*Math.PI/4),Y,z+h/2+r*.39*Math.sin(i*Math.PI/4),w*.029,'#25394d')
   }else face(ring(Y,.58),'#778b9f')
   face(ring(Y,.23),'#405369')
   return
 }
 case 'brace':case 'backbrace':{
   // Inclined rectangular supports in the y-z plane, joined at their upper ends.
   const a=t==='brace'?y:Y-9,b=t==='brace'?Y-9:y
   const face=(points,fill)=>el('polygon',{points:pt(points),fill,stroke:'#354454','stroke-width':.65},g)
   face([P(x,a+9,z),P(X,a+9,z),P(X,b+9,Z),P(x,b+9,Z)],col)
   face([P(X,a,z),P(X,a+9,z),P(X,b+9,Z),P(X,b,Z)],shade(col,.73))
   face([P(x,b,Z),P(X,b,Z),P(X,b+9,Z),P(x,b+9,Z)],'#bdcdda')
   return
 }
 case 'arm':case 'backarm':{
   const a=t==='arm'?x:X,b=t==='arm'?X:x
   for(const l of [y,Y])el('polygon',{points:pt([P(a,l,z),P(a,l,z+7),P(b,l,Z),P(b,l,Z-7)]),fill:col,stroke:'#354454','stroke-width':1},g)
   el('polygon',{points:pt([P(a,y,z+7),P(a,Y,z+7),P(b,Y,Z),P(b,y,Z)]),fill:'#a1b2c2'},g)
   return
 }
 case 'wheel':
   for(const a of [x,X]){
     const disc=Array.from({length:48},(_,i)=>P(a,v+d/2*Math.cos(i*Math.PI/24),z+h/2*(1+Math.sin(i*Math.PI/24))))
     el('polygon',{points:pt(disc),fill:a===x?'#46586a':col,stroke:'#354454','stroke-width':.8},g)
   }
   return
 case 'impeller':
   cyl(u,v,z,z+8,r,col)
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     const edge=(k,t,H)=>P(u+Math.cos(a+t)*r*k,v+Math.sin(a+t)*r*k,H)
     const curve=H=>Array.from({length:10},(_,j)=>edge(.20+j*.084,j*.058,H))
     el('polygon',{points:pt([...curve(z+8),...curve(Z).reverse()]),fill:'#b7c8d7',stroke:'#46586a','stroke-width':.8},g)
   }
   cyl(u,v,z+8,Z,r*.2,'#c4ccd7')
   return
 case 'ball':ball(g,u,v,z+r,r);return
 case 'tube':case 'hot':case 'hole':case 'via':
   cyl(u,v,z,Z,r,col)
   if((t==='tube'||t==='hot')&&r>=5){
     for(const H of [z+.12*h,Z-Math.min(4,h*.27)])cyl(u,v,H,H+Math.min(3,h*.15),r*1.16,'#afbfca')
   }
   cyl(u,v,Z,Z,r*.66,'#293949');return
 case 'wafer':case 'disk':case 'pump':case 'lens':case 'coil':case 'wire':case 'fiber':
 case 'reel':case 'core':
   cyl(u,v,z,Z,r,col)
   if(t==='pump')cyl(u,v,Z,Z+4,r*.58,'#a3b6bf')
   if(t==='coil') {
     for(let i=0;i<7;i++){
       cyl(u,v,z+i*h/7,z+(i+.7)*h/7,r+1,col)
       cyl(u,v,z+(i+.7)*h/7,z+(i+1)*h/7,r-.4,'#7d4b30')
     }
     cyl(u,v,Z,Z,.87*r,col)
   }
   if(t==='wafer')for(let i=-.9;i<1;i+=.1){
     const a=r*Math.sqrt(1-i*i)
     line(u+r*i,v-a,u+r*i,v+a,'#c6d6e7',.65)
     line(u-a,v+r*i,u+a,v+r*i,'#c6d6e7',.65)
   }
   return
 case 'fan':
   paint(col)
   cyl(u,v,Z,Z,r*.94,'#1c2633')
   for(let i=0;i<9;i++){
     const a=i*Math.PI*2/9
     const blade=(t,k)=>P(u+Math.cos(a+t)*r*k,v+Math.sin(a+t)*r*k,Z)
     el('polygon',{points:pt([blade(0,.22),blade(.16,.87),blade(.46,.91),blade(.6,.62),blade(.25,.22)]),fill:'#708091'},g)
   }
   cyl(u,v,Z,Z+2,r*.25,'#aab5c1')
   for(const k of [.4,.58,.76,.92]){
     const [cx,cy]=P(u,v,Z+2)
     el('ellipse',{cx,cy,rx:r*k*1.225,ry:r*k*.707,fill:'none',stroke:'#abc1d2','stroke-width':1.2},g)
   }
   for(const a of [x+4,X-4])for(const b of [y+4,Y-4]){
     dot(g,a,b,Z,1.6,'#d8e1eb')
     ln(g,P(u,v,Z+2),P(a,b,Z+2),'#b7c8d8',1.35)
   }
   cyl(u,v,Z+2,Z+4,r*.14,'#899cab');return
 case 'fins':case 'sink':
   paint(col,x,X,y,Y,z,z+h*.13)
   for(let a=x;a<X-2;a+=Math.max(4,w/21))paint(col,a,a+2,y,Y,z+h*.13,Z)
   return
 case 'grid':case 'pad':
   for(let i=x;i<=X-3;i+=7)for(let j=y;j<=Y-3;j+=7)rect(i,i+3,j,j+3,col)
   return
 }
 paint(col)
 if(t.startsWith('cargo')){
     for(let a=x+5;a<X-3;a+=6){
       line(a,y+3,a,Y-3,shade(col,.84),1.5)
       ln(g,P(a,Y,z+3),P(a,Y,Z-3),shade(col,.63),1.6)
     }
     ln(g,P(X,v,z+2),P(X,v,Z-2),shade(col,.48),1.5)
     for(const a of [y+6,Y-6])ln(g,P(X,a,z+3),P(X,a,Z-3),'#cbd6de',1.5)
 }
 if(t==='vent'||t==='rail'){
   for(let a=x+6;a<X-4;a+=6)line(a,y+d*.18,a,y+d*.82,'#46586a',1.6)
 }
 if(t==='pcb'||t==='trace'||t==='die'||t==='board'){
   const ink=t==='die'?'#dce8ff':'#eec182'
   for(let i=0;i<10;i++){
     const a=x+w*(.05+.044*i),b=y+d*(.1+i*.027)
     line(a,y+d*.04,a,b,ink,.8);line(a,b,a+w*.24,b+d*.24,ink,.8)
     line(a+w*.24,b+d*.24,X-w*.05,b+d*.24,ink,.8)
     dot(g,X-w*.05,b+d*.24,Z,1.3,ink)
   }
   if(t==='die')for(let i=0;i<4;i++)for(let j=0;j<3;j++)
     rect(x+w*(.04+i*.24),x+w*(.23+i*.24),y+d*(.05+j*.31),y+d*(.32+j*.31),'#697aa9')
   else for(const a of [x+4,X-4])for(const b of [y+4,Y-4])dot(g,a,b,Z,2,'#e4c389')
 }
 if(t==='chip'||t==='dram'){
   rect(x+.15*w,X-.15*w,y+.15*d,Y-.15*d,'#50596b')
   dot(g,x+w*.09,Y-d*.09,Z,1.4,'#ede9dd')
 }
 if(t==='slot')rect(x+2,X-2,y+d*.35,Y-d*.35,'#d1a350')
 if(t==='port'||t==='node'||t==='tray'||t==='battery'){
   const n=t==='port'?1:Math.max(2,Math.floor(w/26))
   for(let i=0;i<n;i++){
     const a=x+(i+.09)*w/n,b=a+.82*w/n
     el('polygon',{points:pt([P(a,Y,z+h*.2),P(b,Y,z+h*.2),P(b,Y,Z-h*.2),P(a,Y,Z-h*.2)]),fill:'#223140'},g)
     ln(g,P(a,Y,z+h*.31),P(b,Y,z+h*.31),t==='node'?'#5bc7df':'#97aa7a',1)
     if(b-a>12&&h>=12&&t!=='port'){
       for(let j=0;j<4;j++)ln(g,P(a+2+j*1.8,Y,z+h*.42),P(a+2+j*1.8,Y,z+h*.7),'#59778a',.85)
       dot(g,b-2,Y,z+h*.64,1,t==='battery'?'#ffb339':'#5eefd1')
     }
   }
 }
 if(t==='film'||t==='resin')for(let i=1;i<140;i++)
   dot(g,x+(i*67%149)*w/149,y+(i*i*53%151)*d/151,Z,.95,'#fff3cd')
}

// Typical cross sections, shared only by parts with the same construction.
// Each row gives material, annotation and relative thickness.
const cuts = {
 invarWall:[['plywood','상자 상판',20],['strakes','인바 띠판',5]],
 perliteBox:[['plywood','바닥 합판',9],['grains','팽창 펄라이트',48],['plywood','상판',9]],
 tankWall:[['insul', '단열 패널', 39], ['plywood', '합판', 17], ['corrugated', '스테인리스강', 7]],
 ply:[['plywood', '단판', 28], ['resin', '접착층', 7], ['plywood', '단판', 28]],
 foamcell:[['insul', '경질 발포체', 28], ['film', '보강 섬유', 7], ['insul', '발포체', 28]],
 triplex:[['barrier', '유리섬유 직물', 28], ['steel', '알루미늄박', 7], ['barrier', '유리섬유 직물', 28]],
 coldTank:[['steel','알루미늄 합금',23],['resin','단열재',37],['lid','보호층',5]],
 lngPipe:[['steel','저온용 강관',13],['water','유체 통로',40],['steel','저온용 강관',13]],
 perlite:[['steel','내조 벽',10],['ceramic','단열 충전재',38],['tray','외조 벽',18]],
 orvTube:[['glass','해수막',10],['steel','전열관 벽',12],['water','관 내부',36]],
 euvResist:[['die','실리콘 웨이퍼',40],['oxide','패턴 전사층',12],['film','감광막',9]],
 euvMask:[['rail','흡수체 패턴',10],['steel','다층 반사막',27],['glass','저팽창 기판',32]],
 dispTFT:[['steel', '게이트 전극', 10], ['oxide', '절연막', 14], ['die', '반도체', 18], ['copper', '접촉 금속', 12]],
 dispElectrode:[['die', '전자 수송층', 25], ['steel', '얇은 금속 전극', 10], ['oxide', '광학 보조층', 21]],
 sealFilm:[['oxide', '무기막', 12], ['resin', '유기막', 32], ['oxide', '무기막', 12]],
 dispCGL:[['die', '아래 전자 수송층', 14], ['electronFilm', 'n형 층', 16], ['holeFilm', 'p형 층', 16], ['dram', '위 정공 수송층', 14]],
 dispQD:[['oxide', '차단막', 9], ['qdFilm', '퀀텀닷 분산층', 40], ['oxide', '차단막', 9]],
 polarizer:[['film', '보호막', 17], ['polar', '편광층', 22], ['film', '보호막', 17]],
 liquidCrystal:[['oxide', '아래 배향막', 9], ['liquid', '액정', 42], ['oxide', '위 배향막', 9]],
 colorGlass:[['film', '보호막', 10], ['emerald', '컬러 필터', 26], ['glass', '유리 기판', 24]],
 ledChip:[['die', 'n형 반도체', 24], ['pixel', '활성층', 12], ['dram', 'p형 반도체', 22]],
 whiteLED:[['steel', '패키지 기판', 15], ['pixel', '청색 LED', 20], ['gold', '형광체 수지', 24]],
 smdLED:[['steel', '리드 프레임', 18], ['pixel', 'LED 칩', 19], ['glass', '봉지 수지', 23]],
 pscBack:[['pvSilver','은 전극',28],['pvBuffer','BCP 완충층',10],['pvElectron','전자 수송층',19]],
 pscCore:[['pvElectron','PCBM',12],['pvGrain','페로브스카이트',39],['pvHole','산화니켈',12]],
 pscFront:[['pvHole','정공 수송층',13],['pvITO','ITO 전극',14],['pvSubstrate','유리 기판',38]],
 tandemBase:[['pvSilver','후면 금속',12],['pvSilicon','실리콘 셀',41],['pvJunction','재결합층',10]],
 tandemLink:[['pvSilicon','하부 셀',21],['pvJunction','중간 ITO',12],['pvSelective','정공 접촉층',8],['pvWide','상부 흡수층',22]],
 tandemCore:[['pvSelective','정공 접촉층',9],['pvWide','혼합 할라이드',31],['pvFullerene','풀러렌',13],['pvBuffer','산화주석',9]],
 tandemFront:[['pvBuffer','보호막',14],['pvITO','투명 전극',26],['pvSilver','집전선',17]],
 xray:[['steel','음극',12],['glass','진공 공간',41],['rail','양극 표적',16]],
 scintillator:[['pcb','판독 회로',14],['die','광다이오드',22],['ceramic','섬광체',32]],
 superwire:[['copper','안정화 구리',25],['steel','초전도 선재',31],['resin','절연층',8]],
 piezo:[['gold','아래 전극',7],['ceramic','압전 재료',49],['gold','위 전극',7]],
 acoustic:[['resin','음향 전달 소재',47],['glass','접촉면',12]],
 absorber:[['rail','흡음 복합재',52],['resin','접합층',7]],
 concrete:[['tray', '철근', 48], ['steel', '콘크리트', 16]],
 stackcell:[['rail', '유로판', 13], ['board', '전극', 14], ['film', '전해질막', 12], ['board', '반대쪽 전극', 14], ['rail', '반대쪽 유로판', 13]],
 pvcell:[['steel', '후면 접촉부', 13], ['die', '실리콘 흡수층', 42], ['oxide', '반사 방지막', 13]],
 organic:[['dram', '정공 수송층', 13], ['battery', '발광층', 42], ['die', '전자 수송층', 13]],
 capacitor:[['pad', '금속 전극', 13], ['film', '유전체 필름', 42], ['steel', '반대쪽 전극', 13]],
 magnet:[['steel', '자석 소재', 48], ['pad', '표면 보호층', 16]],
 strip:[['steel', '금속 지지대', 48], ['dark', '탄소계 접촉재', 16]],
 rubber:[['rubber', '고무층', 48], ['rail', '보강층', 16]],
 rope:[['steel', '강선 다발', 48], ['rail', '바깥 강선', 16]],
 airway:[['steel', '외벽', 13], ['glass', '공기 통로', 42], ['steel', '반대쪽 벽', 13]],
 pcb:[['pcb','표면 보호막',5],['trace','구리 회로',8],['resin','절연 코어',43],['copper','상부 배선',8],['pcb','솔더 마스크',5]],
 chip:[['pcb','패키지 기판',19],['gold','전기 접점',6],['die','실리콘 칩',28],['dark','보호 몰딩',18]],
 die:[['die','실리콘 기저',44],['oxide','소자 영역',6],['resin','다층 배선 절연막',23],['pad','접속 패드',5]],
 metal:[['steel','금속 모재',59],['lid','표면 가공부',4]],
 copper:[['copper','구리 도체',52],['trace','도체 표면',4]],
 plastic:[['rubber','수지 본체',50],['dark','성형 표면',6]],
 port:[['dark','절연 하우징',42],['copper','접점 금속',12],['gold','접촉면 도금 예시',4]],
 cable:[['rubber','피복',76],['dark','외피 표면',4]],
 optic:[['glass','클래딩',76],['oxide','보호 코팅',5]],
 fluid:[['steel','통로 벽',13],['water','유체 통로',48],['steel','상부 벽',13]],
 sink:[['steel','베이스',19],['pad','방열 핀',68]],
 motor:[['rail','자성 코어',36],['copper','코일 권선',28],['resin','권선 절연부',6]],
 cell:[['copper','음극 집전체',6],['dark','음극층',26],['oxide','분리막',7],['dram','양극층',26],['steel','양극 집전체',6]],
 optical:[['glass','광학 재료',48],['lens','빛의 입출사면',5]],
 film:[['resin','절연 수지',60],['film','접합면',4]],
 tim:[['die','발열체',23],['pad','열전달층',19],['copper','냉각부',26]],
 si:[['die','실리콘',51],['pad','웨이퍼 표면',4]],
 ceramic:[['ceramic','세라믹',52],['oxide','표면',4]],
 mlcc:[['ceramic','유전체',68],['ceramic','보호층',6]],
 laser:[['die','하부 반도체',32],['hot','활성층',7],['dram','상부 반도체',32],['gold','금속 전극',4]],
 mesh:[['resin','매트릭스 수지',60],['resin','접착면',5]],
 filter:[['steel','지지망',12],['oxide','여과재',46],['rail','고정부',9]],
 board:[['pcb','인쇄회로기판',17],['gold','접속부',6],['chip','실장 부품',36]],
 mirror:[['steel','반사경 기판',40],['die','반사 다층막',18],['oxide','표면 보호막',3]]
}
const notes = {
 invarWall:['인바 막을 받칩니다.','저팽창 철·니켈 합금입니다.'],
 perliteBox:['상자의 바닥입니다.','다공성 입자가 단열합니다.','하중을 분산합니다.'],
 tankWall:['열 유입을 줄입니다.', '멤브레인을 받칩니다.', 'LNG와 직접 맞닿습니다.'],
 ply:['나뭇결을 엇갈리게 놓습니다.', '얇은 판을 붙입니다.', '패널의 하중을 나눕니다.'],
 foamcell:['작은 기포가 열 전달을 줄입니다.', '발포체 안에서 강도를 높입니다.', '저온에서도 형태를 유지합니다.'],
 triplex:['금속박을 보호합니다.', '액체의 통과를 막습니다.', '두 면에 붙여 보강합니다.'],
 coldTank:['액화천연가스를 담습니다.','외부에서 들어오는 열을 줄입니다.','단열재를 보호합니다.'],
 lngPipe:['극저온 유체와 외부를 분리합니다.','액체나 기체가 흐릅니다.','온도 변화에 따른 수축을 견딥니다.'],
 perlite:['저온 액체를 담는 안쪽 벽입니다.','팽창 펄라이트 입자 사이에서 열 전달을 줄입니다.','외부 구조를 지지합니다.'],
 orvTube:['아래로 흐르며 열을 내줍니다.','해수의 열을 전달합니다.','LNG가 열을 받으며 기화합니다.'],
 euvResist:['회로를 만드는 바탕입니다.','현상한 무늬를 식각으로 옮길 막입니다.','극자외선을 받은 곳에서 화학 반응이 시작됩니다.'],
 euvMask:['선택한 부분에서 반사를 줄입니다.','극자외선을 반사합니다.','열에 의한 변형을 줄입니다.'],
 dispTFT:['전류가 흐를지 정합니다.', '게이트를 전기적으로 분리합니다.', '전류가 흐르는 길입니다.', '신호 배선과 연결합니다.'],
 dispElectrode:['전자를 발광부로 보냅니다.', '전자를 공급하고 빛을 통과시킵니다.', '빛이 밖으로 나오는 것을 돕습니다.'],
 sealFilm:['수분 침투를 줄입니다.', '표면을 고르게 만듭니다.', '산소와 수분을 차단합니다.'],
 dispCGL:['아래 발광부로 전자를 보냅니다.', '전자 공급을 돕습니다.', '정공 공급을 돕습니다.', '위 발광부로 정공을 보냅니다.'],
 dispQD:['수분을 막습니다.', '청색광 일부를 다른 색으로 바꿉니다.', '산소와 수분을 차단합니다.'],
 polarizer:['편광층을 지지합니다.', '특정 방향의 편광을 통과시킵니다.', '편광층을 보호합니다.'],
 liquidCrystal:['분자의 초기 방향을 정합니다.', '전기장에 반응해 방향이 바뀝니다.', '맞은편 분자의 방향을 정합니다.'],
 colorGlass:['필터 표면을 보호합니다.', '필요한 색만 통과시킵니다.', '색 필터를 받칩니다.'],
 ledChip:['전자를 공급합니다.', '전자와 정공이 만나 빛을 냅니다.', '정공을 공급합니다.'],
 whiteLED:['전기와 열을 전달합니다.', '푸른빛을 냅니다.', '일부 빛을 변환해 백색을 만듭니다.'],
 smdLED:['기판에서 전기를 받습니다.', '색을 내는 반도체입니다.', '빛을 통과시키며 칩을 보호합니다.'],
 pscBack:['외부 회로와 연결됩니다.','금속과의 접촉을 개선합니다.','전자를 아래로 전달합니다.'],
 pscCore:['전자를 후면으로 보냅니다.','빛을 받아 전하가 생깁니다.','정공을 앞면으로 보냅니다.'],
 pscFront:['정공을 모읍니다.','빛과 전기가 모두 통합니다.','빛이 들어오는 받침입니다.'],
 tandemBase:['외부 단자와 연결됩니다.','긴 파장까지 활용합니다.','두 셀을 직렬로 연결합니다.'],
 tandemLink:['전자가 접점으로 이동합니다.','전자와 정공이 만납니다.','정공을 접점으로 보냅니다.','짧은 파장을 주로 흡수합니다.'],
 tandemCore:['정공을 아래로 보냅니다.','조성에 따라 흡수 범위가 바뀝니다.','전자를 위로 보냅니다.','전극 형성 시 아래층을 보호합니다.'],
 tandemFront:['아래 유기층을 보호합니다.','전류를 금속선에 전달합니다.','가느다란 선이 전류를 모읍니다.'],
 xray:['전자를 방출합니다.','전자가 이동하는 공간입니다.','전자가 부딪혀 X선이 나옵니다.'],
 scintillator:['전기 신호를 모읍니다.','빛을 전기 신호로 바꿉니다.','X선을 가시광으로 바꿉니다.'],
 superwire:['전류를 우회시키는 경로입니다.','저온에서 저항 없이 전류가 흐릅니다.','이웃 권선을 절연합니다.'],
 piezo:['전기 신호를 전달합니다.','전압과 진동을 서로 변환합니다.','반대쪽 전극입니다.'],
 acoustic:['음파가 통과하는 매질입니다.','다른 층으로 소리를 전달합니다.'],
 absorber:['진동 에너지를 흡수합니다.','압전 소자 뒤에 고정합니다.'],
 concrete:['인장 하중을 지탱합니다.', '압축 하중을 받습니다.'],
 stackcell:['반응물과 생성물이 지나는 길입니다.', '전하가 오가면서 반응이 일어납니다.', '이온을 전달하고 양쪽 기체를 분리합니다.', '짝을 이루는 반응이 진행됩니다.', '전극을 지지하고 유체를 분배합니다.'],
 pvcell:['전하를 회수하는 금속 부분입니다.', '빛으로 전자와 정공이 생깁니다.', '입사광의 반사를 줄입니다.'],
 organic:['정공을 발광 영역으로 보냅니다.', '전자와 정공이 만나 빛을 냅니다.', '전자를 발광 영역으로 보냅니다.'],
 capacitor:['전하를 모으는 면입니다.', '전극을 절연합니다.', '반대 부호의 전하가 모입니다.'],
 magnet:['자기장을 유지합니다.', '부식과 표면 손상을 줄이는 처리 예시입니다.'],
 strip:['접촉재를 집전장치에 고정합니다.', '전차선에 미끄러지며 전류를 전달합니다.'],
 rubber:['하중을 받을 때 변형되며 충격을 줄입니다.', '고무의 과도한 변형을 제한합니다.'],
 rope:['여러 가닥을 꼬아 인장 하중을 나눕니다.', '도르래와 닿는 부분입니다.'],
 airway:['외부와 공기 통로를 구분합니다.', '압력 차로 공기가 흐릅니다.', '공기가 새는 것을 막습니다.'],
 pcb:['바깥쪽 회로를 보호합니다.','신호와 전류가 지나는 길입니다.','배선을 서로 절연합니다.','다른 층의 신호를 이어 줍니다.','납땜할 자리만 노출합니다.'],
 chip:['칩과 보드 사이 신호를 분배합니다.','칩 아래 전극과 연결합니다.','회로가 새겨져 있는 부분입니다.','외부 충격과 습기를 막습니다.'],
 die:['회로를 지지하는 결정입니다.','전류를 제어하는 소자가 놓입니다.','금속선 사이를 절연합니다.','외부와 신호를 교환합니다.'],
 metal:['기계적 하중을 받습니다.','다른 부품이나 공기에 닿는 면입니다.'],
 copper:['전류와 열이 이동합니다.','맞닿는 재료와의 경계입니다.'],
 plastic:['모양을 유지하고 절연합니다.','바깥으로 드러나는 경계입니다.'],
 port:['접촉 단자 사이의 간격을 유지합니다.','접속부로 전류를 보냅니다.','접촉면의 산화를 줄입니다.'],
 cable:['서로 다른 전선을 절연합니다.','마찰과 충격을 줄입니다.'],
 optic:['빛을 코어 주변에 가둡니다.','유리 표면의 흠집을 줄입니다.'],
 fluid:['안팎을 분리합니다.','물이 지나가면서 열을 옮깁니다.','통로를 닫아 누출을 막습니다.'],
 sink:['칩에서 받은 열을 분산합니다.','열이 빠져나갈 표면을 늘립니다.'],
 motor:['자속을 모읍니다.','전류가 자기장을 만듭니다.','권선 사이의 단락을 막습니다.'],
 cell:['음극의 전자를 모읍니다.','충전할 때 리튬을 받아들입니다.','전극끼리 닿지 않게 합니다.','방전 때 리튬을 받아들입니다.','양극을 단자와 연결합니다.'],
 optical:['빛이 지나가는 매질입니다.','경계에서 반사와 굴절이 일어납니다.'],
 film:['절연과 고정을 담당합니다.','상대 부품과 맞닿는 면입니다.'],
 tim:['열이 발생하는 면입니다.','공기 틈을 채워 열을 전달합니다.','전달받은 열을 분산합니다.'],
 si:['반도체 소자를 만드는 결정입니다.','막을 형성하거나 회로를 만드는 면입니다.'],
 ceramic:['형상을 유지하는 바탕입니다.','다른 물질과 맞닿는 경계입니다.'],
 mlcc:['이웃 전극 사이를 절연합니다.','내부 전극을 감쌉니다.'],
 laser:['전하를 공급합니다.','전자와 정공의 결합으로 빛이 나옵니다.','빛을 활성층 부근에 가둡니다.','전류가 들어오는 통로입니다.'],
 mesh:['섬유 사이를 채워 고정합니다.','다음 층을 붙이는 면입니다.'],
 filter:['여과재를 받칩니다.','통로보다 큰 입자를 붙잡습니다.','여과재의 위치를 유지합니다.'],
 board:['부품의 신호를 연결합니다.','부품의 전극과 기판을 잇습니다.','회로 기능을 수행합니다.'],
 mirror:['거울의 형상을 유지합니다.','여러 경계면에서 반사된 빛이 겹칩니다.','반사층이 손상되지 않도록 덮습니다.']
}
function section(A,cut) {
 const {W,D}=A,rows=cuts[cut]
 if (!rows) throw Error('Unknown cross section '+cut)
 let z=0
 const slabs=rows.map(([c,label,h],i)=>{
   if((cut==='tankWall'||cut==='invarWall')&&i===rows.length-1){
     A.call(A.F('L',27,z+3),label,notes[cut][i])
   }else A.call(cut==='tandemFront'&&i===2?A.F('L',51,z+h/2):cut==='sink'&&i===1?A.Q(164,D,z+h/2):A.F(i%2?'R':'L',i%2?D*.48:W*.34,z+h/2),label,notes[cut][i])
   z+=h
   return [z-h,z,colors[c]]
 })
 if(cut==='tankWall'||cut==='invarWall'){
   A.strata(0,W,0,D,slabs.slice(0,-1))
   const invar=cut==='invarWall',base=slabs.at(-1)[0]
   const arc=invar?[[0,0],[72,0],[82,3],[87,11],[87,43],[93,43],[93,11],[98,3],[108,0],[W,0]]:
     [[0,0],[39,0],[51,2],[58,8],[68,31],[75,40],[83,44],[90,45],[97,44],[105,40],[112,31],[122,8],[129,2],[141,0],[W,0]]
   const pt=(i,y)=>A.Q(arc[i][0],y,base+arc[i][1]+3)
   for(let i=1;i<arc.length;i++){
     const slope=arc[i][1]-arc[i-1][1]
     A.poly([pt(i-1,0),pt(i,0),pt(i,D),pt(i-1,D)],slope>0?'#e2edf7':slope<0?'#718aa0':'#b0c7db')
   }
   el('polyline',{points:arc.map((_,i)=>pt(i,D).join(',')).join(' '),fill:'none',stroke:'#37566c','stroke-width':4,'stroke-linejoin':'round'},A.g)
   if(invar){
     A.cyl(90,D,base+44,base+48,5,'#46657c')
     A.call(A.Q(90,D,base+47),'세운 용접부','띠판의 가장자리를 잇습니다.')
   }else A.call(A.Q(90,D,base+48),'주름 꼭대기','굽힘으로 열변형을 흡수합니다.')
   return
 }
 if(cut==='perliteBox'){
   A.strata(0,W,0,D,slabs)
   A.dots('L',3,W-3,12,54,180,2.8,'#a6977d')
   A.dots('R',4,D-4,12,54,130,2.5,'#a6977d')
   for(const x of [0,57,114,173])A.rect('L',x,x+7,9,57,colors.plywood)
   return
 }
 if(cut==='tandemFront'){
   A.strata(0,W,0,D,slabs.slice(0,2))
   for(let x=8;x<W;x+=40)A.strata(x,x+7,0,D,slabs.slice(2))
   return
 }
 if(cut==='euvMask'){
   A.strata(0,W,0,D,slabs.slice(1))
   for(let i=0;i<W;i+=40)A.strata(i,i+20,0,D,slabs.slice(0,1))
   for(let i=11;i<36;i+=4)A.rect('L',0,W,i,i+2,DC.ni)
   return
 }
 if(cut==='sink'){
   A.strata(0,W,0,D,slabs.slice(0,1))
   for(let i=0;i<W;i+=20)A.strata(i,i+8,0,D,slabs.slice(1))
   return
 }
 A.strata(0,W,0,D,slabs)
 if(cut==='dispQD'||cut==='liquidCrystal'){
   for(const f of ['L','R']){
     const span=f==='L'?W:D
     if(cut==='dispQD'){
       A.dots(f,4,span-4,12,46,44,2.5,'#e84b61')
       A.dots(f,6,span-6,15,44,29,2,'#238568')
     }else for(let i=7;i<span-5;i+=10)A.rect(f,i,i+3,16,43,'#2e807f')
   }
 }
 if(cut==='pcb'||cut==='die'){
   for(let i=0;i<3;i++)A.wires((cut==='die'?51:18)+i*(cut==='die'?7:12),3,i,19,6)
   for(let i=10;i<W;i+=32)A.trect(i,i+14,8,D-8,z,DC.au)
   A.rect('L',131,138,cut==='die'?49:5,z,DC.cu)
   A.call(A.F('L',135,z-12),'비아','층 사이를 잇는 금속 통로')
 }
 if(['film','mesh','filter','tim'].includes(cut)){
   for(const f of ['L','R'])A.dots(f,3,(f==='L'?W:D)-3,cut==='tim'?26:15,cut==='tim'?39:54,140,2.3,'#fff5d9')
   if(cut==='mesh')for(let i=8;i<W;i+=13)A.circ('L',i,31,5,5,DC.gl)
 }
 if(cut==='mlcc'||cut==='mirror'){
   for(let i=0;i<8;i++){
     const a=cut==='mlcc'?6+i*8:40+i*2
     A.rect('L',cut==='mlcc'?i%2*20:0,W-(cut==='mlcc'?(1-i%2)*20:0),a,a+1.7,DC.ni)
   }
   if(cut==='mlcc')A.call(A.F('L',130,46),'내부 전극','번갈아 반대편 단자에 연결')
 }
 if(['cable','optic','motor'].includes(cut)){
   const optical=cut==='optic',r=optical?7:16
   for(const i of optical?[90]:[45,90,135]){
     A.circ('L',i,38,22,22,DC.ox)
     A.circ('L',i,38,r,r,optical?colors.lens:DC.cu)
   }
   A.call(A.F('L',90,38),optical?'광섬유 코어':'구리 선재','')
 }
}
const DETAIL={},DNAME={},DSIZE={},DKEY={},DLINK={},LV={}
MODEL.layers.forEach(({name,tip:desc,parts},i)=>{
 const L=layer(name,desc)
 LV[name]='l'
 parts.forEach(({name,spec,cut,shapes,swatch,level},j)=>{
   const key='p'+i+'_'+j
   LV[name]=level
   DKEY[name]=key
   DNAME[key]=name
   DSIZE[key]=[180,120]
   DETAIL[key]=A=>section(A,cut)
   sub(L,name,spec,colors[swatch||shapes[0].type],g=>shapes?.forEach(shape=>drawPart(g,shape)))
 })
})

function wrap(s,n){const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).trim().length>n&&line){out.push(line);line=w;}else line=(line+' '+w).trim();});if(line)out.push(line);return out;}

const DH={list:[],i:0,sig:'',s:null};
const f2p=document.getElementById('f2p'),f2f=document.getElementById('f2f');
function renderDetail(){
 if(!state.sel||state.sub<0){cv.classList.remove('split');DH.sig='';return;}
 const s=LAYERS[state.sel-1].subs[state.sub],sig=state.sel+':'+state.sub;
 if(sig!==DH.sig){DH.sig=sig;DH.s=s;{const c=document.getElementById('ci');if(c)c.style.display='none';}DH.list=[DKEY[s.name]||(s.name.startsWith('DRAM')?'dram':'clone')];DH.i=0;}
 {const was=cv.classList.contains('split');cv.classList.add('split');drawDetail();if(!was&&matchMedia('(max-width:960px)').matches)setTimeout(()=>document.getElementById('frame2').scrollIntoView({behavior:'smooth',block:'nearest'}),80);}}
function goDetail(k){DH.list=DH.list.slice(0,DH.i+1);DH.list.push(k);DH.i++;drawDetail();}
/* mobile2: 휴대폰 폭에서는 상세도의 번호 설명 글자가 5~6px로 줄어 안 읽힘 → 그림엔 번호만, 설명은 그림 아래 목록으로 */
let m2L=null;
function m2legend(){const f=document.getElementById('frame2');let L=document.getElementById('m2leg');
 if(!m2L||!m2L.length){if(L)L.style.display='none';fig2.style.height='';return;}
 if(!L){L=document.createElement('ol');L.id='m2leg';f.appendChild(L);L.addEventListener('click',e=>e.stopPropagation());}
 L.innerHTML='';m2L.forEach(it=>{const li=document.createElement('li');li.innerHTML='<i></i><b></b><span></span>';
  li.querySelector('i').textContent=it.num;li.querySelector('b').textContent=it.link?it.name+' ›':it.name;li.querySelector('span').textContent=it.spec||'';
  if(it.link)li.classList.add('lk');li.addEventListener('click',()=>{showInfo(it.name,it.spec,it.where);if(it.link)goDetail(it.link);});L.appendChild(li);});
 L.style.display='block';fig2.style.height='56%';}
function drawDetail(){
 const key=DH.list[DH.i],s=DH.s,title=key==='clone'?s.name:DNAME[key];
 fig2.innerHTML='';
 const root=el('g',{},fig2);
 if(key!=='clone'){const [W,D]=DSIZE[key],body=el('g',{},root),A=kit(body,W,D);DETAIL[key](A);const links=DLINK[key]||{};
  if(A.zmin!=null){const z=A.zmin,sh=el('polygon',{points:pt([A.Q(-6,-6,z),A.Q(W+10,-6,z),A.Q(W+10,D+10,z),A.Q(-6,D+10,z)].map(p=>[p[0]+6,p[1]+14])),fill:'rgba(0,0,0,.22)',filter:'url(#blur)'});body.insertBefore(sh,body.firstChild);}
  /* two label columns (left and right of the block), each sorted top to bottom, so leader lines don't cross */
  const b=body.getBBox(),cx=b.x+b.width*.5,lg=el('g',{},root),FF='Pretendard Variable, Pretendard, sans-serif';
  const m2c=document.getElementById('frame2').getBoundingClientRect().width<440;m2L=m2c?[]:null;
  const cols={L:{x:b.x-(m2c?14:30),items:[]},R:{x:b.x+b.width+(m2c?14:30),items:[]}};
  A.co.forEach(c=>cols[c[0][0]<cx?'L':'R'].items.push(c));
  let num=0;
  ['L','R'].forEach(side=>{const col=cols[side],lx=col.x,dir=side==='R'?1:-1;let last=-1e9;
   col.items.sort((p,q)=>p[0][1]-q[0][1]).forEach(c=>{const[p,name,spec]=c,lines=spec&&!m2c?wrap(spec,15):[],link=links[name];num++;
    const ly=Math.max(p[1],last+(m2c?17:14));last=m2c?ly:ly+4+lines.length*11+10;
    const ex=lx-dir*14,cg=el('g',{},lg),ink=link?'#0d99ff':'#1e1e1e';
    el('polyline',{points:pt([p,[ex,ly],[lx,ly]]),fill:'none',stroke:ink,'stroke-width':.55,'stroke-opacity':.75,class:'ln'},cg);
    el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:link?2.4:1.8,fill:'#fff',stroke:ink,'stroke-width':.7},cg);
    const nx=lx+dir*7,tx=lx+dir*18,anc=side==='R'?'start':'end';
    el('circle',{cx:nx,cy:ly,r:m2c?8:6.5,fill:ink},cg);
    el('text',{x:nx,y:ly+(m2c?3.8:3.2),'text-anchor':'middle','font-size':m2c?10.5:8.5,'font-weight':600,fill:'#fff','font-family':FF},cg).textContent=num;
    if(m2c)m2L.push({num,name,spec,link});else el('text',{x:tx,y:ly+3.6,'text-anchor':anc,'font-size':10.5,'font-weight':600,fill:ink,'font-family':FF},cg).textContent=link?name+' ›':name;
    lines.forEach((ln2,j)=>{el('text',{x:tx,y:ly+16+j*11,'text-anchor':anc,'font-size':8.5,fill:'#757575','font-family':FF},cg).textContent=ln2;});
    {const bb=cg.getBBox();el('rect',{x:bb.x-3,y:bb.y-3,width:bb.width+6,height:bb.height+6,fill:'transparent'},cg);
     cg.style.cursor='pointer';const where=(DH.list.map(k=>k==='clone'?s.name:DNAME[k]).slice(0,DH.i+1).join(' › '));if(m2c)m2L[m2L.length-1].where=where;
     cg.addEventListener('click',e=>{e.stopPropagation();showInfo(name,spec,where);if(link)goDetail(link);});
     cg.addEventListener('mouseenter',()=>{cg.style.opacity=.7;tip(name,link?'눌러서 설명 보기 + '+DNAME[link]+' 상세도로 이동':'눌러서 오른쪽에 설명 보기');});
     cg.addEventListener('mouseleave',()=>{cg.style.opacity=1;resetTip();});}});});
  /* 위쪽 칩: 지금 보는 부품 이름 */
  {const bb=body.getBBox(),label=DH.i===0?s.name:DNAME[key],cg=el('g',{style:'cursor:pointer'},lg);
   const t=el('text',{x:bb.x+bb.width/2,y:bb.y-22,'text-anchor':'middle','font-size':11,'font-weight':600,fill:'#fff','font-family':FF},cg);t.textContent=label;
   const tb=t.getBBox();const r=el('rect',{x:tb.x-12,y:tb.y-5,width:tb.width+24,height:tb.height+10,rx:(tb.height+10)/2,fill:'#1e1e1e'},cg);cg.insertBefore(r,t);
   const sp=DH.i===0?s.spec:'',lyr=LAYERS[state.sel-1].name;
   cg.addEventListener('click',e=>{e.stopPropagation();showInfo(label,sp,DH.i===0?lyr+' › '+s.name:DH.list.map(k=>k==='clone'?s.name:DNAME[k]).slice(0,DH.i+1).join(' › '));});
   cg.addEventListener('mouseenter',()=>{cg.style.opacity=.8;tip(label,'눌러서 오른쪽에 설명 보기');});cg.addEventListener('mouseleave',()=>{cg.style.opacity=1;resetTip();});}
 }else{const c=s.g.cloneNode(true);c.removeAttribute('style');c.setAttribute('class','');root.appendChild(c);}
 const b=root.getBBox(),pad=Math.max(b.width,b.height)*.06;
 fig2.setAttribute('viewBox',[b.x-pad,b.y-pad,b.width+pad*2,b.height+pad*2].map(v=>v.toFixed(1)).join(' '));
 m2legend();
 document.getElementById('f2l').textContent=DH.list.map(k=>k==='clone'?s.name:DNAME[k]).slice(0,DH.i+1).join(' › ');
 document.getElementById('f2n').textContent=title;
 document.getElementById('f2s').textContent=key!=='clone'?'단면 개념도 · 비례 아님':'확대';
 f2p.disabled=DH.i<=0;f2f.disabled=DH.i>=DH.list.length-1;}
f2p.addEventListener('click',e=>{e.stopPropagation();if(DH.i>0){DH.i--;drawDetail();}});
f2f.addEventListener('click',e=>{e.stopPropagation();if(DH.i<DH.list.length-1){DH.i++;drawDetail();}});
document.getElementById('f2x').addEventListener('click',e=>{e.stopPropagation();select(state.sel,-1);});
document.getElementById('frame2').addEventListener('click',e=>e.stopPropagation());

/* layer tree (top layer first, as in design tools) */
const ICG='<svg class="ic" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx="1" fill="none" stroke="#757575" stroke-dasharray="2 1.5"/></svg>';
const ICF='<svg class="ic" viewBox="0 0 16 16"><path d="M5 2v12M11 2v12M2 5h12M2 11h12" stroke="#757575" fill="none"/></svg>';
const CHV='<span class="chev"><svg width="8" height="8" viewBox="0 0 8 8"><path d="M2 1l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></span>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 8단계 표시 (docs/taxonomy.md): l=부품(대) m=부품(중) s=부품(소) mat=소재. 여러 단계가 섞인 묶음 층은 표시 안 함. 끝이 공백인 키는 번호가 붙는 이름의 앞부분 */

const LVT={l:'대',m:'중',s:'소',mat:'소재'},LVN={l:'부품(대)',m:'부품(중)',s:'부품(소)',mat:'소재'};
function lvOf(n){if(LV[n])return LV[n];const k=Object.keys(LV).find(k=>k.endsWith(' ')&&n.startsWith(k));return k?LV[k]:'';}
function lvB(n){const c=lvOf(n);return c?'<span class="lv'+(c==='mat'?' mat':'')+'" title="'+LVN[c]+'">'+LVT[c]+'</span>':'';}
const LVKEY='<li class="lvk" aria-hidden="true"><span class="lv">대</span><span class="lv">중</span><span class="lv">소</span>부품 단계<span class="lv mat">소재</span>물질</li>';
function renderTree(){
 window.wmoParts ||= {LAYERS,state,select,installProjection(fn){project=fn;layout()}};
 let h='<li class="row'+(state.sel===0?' on':'')+' open" data-n="0" style="--d:0">'+CHV+ICF+'<span class="nm">'+esc(MODEL.title)+'</span><span class="ct">프레임</span></li>'+LVKEY;
 for(let li=LAYERS.length-1;li>=0;li--){const L=LAYERS[li],n=li+1,open=state.sel===n;
  h+='<li class="row'+(open&&state.sub<0?' on':'')+(open?' open':'')+'" data-n="'+n+'" style="--d:1">'+CHV+ICG+lvB(L.name)+'<span class="nm">'+esc(L.name)+'</span><span class="ct">'+L.subs.length+'</span></li>';
  if(open)for(let si=L.subs.length-1;si>=0;si--){const s=L.subs[si];
   h+='<li class="row sub'+(state.sub===si?' on':'')+'" data-n="'+n+'" data-s="'+si+'" style="--d:2"><span class="chev"></span><i class="ic" style="border-radius:3px;background:'+s.sw+';box-shadow:inset 0 0 0 1px rgba(0,0,0,.15);width:12px;height:12px;margin:0 2px"></i>'+lvB(s.name)+'<span class="nm">'+esc(s.name)+'</span></li>';}}
 tree.innerHTML=h;}
const tree=document.getElementById('tree');
tree.addEventListener('click',e=>{const r=e.target.closest('.row');if(!r)return;const n=+r.dataset.n;
 if(r.dataset.s!==undefined)select(n,+r.dataset.s);else if(n&&state.sel===n&&state.sub<0)select(0,-1);else select(n,-1);});
tree.addEventListener('mouseover',e=>{const r=e.target.closest('.row');if(!r||!+r.dataset.n){hoverBox(null);return;}const L=LAYERS[+r.dataset.n-1];const s2=r.dataset.s!==undefined?L.subs[+r.dataset.s]:null;hoverBox(s2?s2.g:L.g,s2?s2.name:L.name);if(s2)tip(s2.name,s2.spec);else tip(L.name,L.tip);});
tree.addEventListener('mouseleave',()=>{hoverBox(null);resetTip();});

/* inspector */
function showPanel(){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',+p.dataset.p===state.sel));
 if(!state.sel)return;const L=LAYERS[state.sel-1],box=document.querySelector('.panel[data-p="'+state.sel+'"] .fills');
 box.innerHTML=L.subs.map((s,si)=>'<div class="fill" data-s="'+si+'"'+(state.sub===si?' style="background:#e5f4ff"':'')+'><i style="background:'+s.sw+'"></i><span>'+esc(s.name)+'</span><code>'+s.sw.replace('#','').toUpperCase()+'</code></div>').join('');syncDetails();}
document.querySelectorAll('.fills').forEach(f=>f.addEventListener('click',e=>{const r=e.target.closest('.fill');if(r)select(state.sel,+r.dataset.s);}));


/* 상세도: 위쪽 칩(지금 보는 부품) + 번호 항목을 누르면 오른쪽 '선택한 부분' 카드에 설명 */
const ciBox=document.getElementById('ci');
function findDesc(name){const a=norm(name);let best='';document.querySelectorAll('.panel details').forEach(d=>{const sm=d.querySelector('summary');if(!sm)return;const b=norm(sm.textContent);if(!best&&(a===b||b.startsWith(a)||a.startsWith(b)||b.includes(a)))best=(d.querySelector('p')||{}).textContent||'';});return best;}
function showInfo(name,spec,where){if(!ciBox)return;document.getElementById('cin').textContent=name;document.getElementById('ciw').textContent=where||'';
 const more=findDesc(name);document.getElementById('cis').textContent=[spec,more].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' ');
 ciBox.style.display='block';ciBox.parentElement.scrollTop=0;}
document.getElementById('cix').addEventListener('click',()=>{ciBox.style.display='none';});
/* 부품 검색: 이름·설명에서 찾아 그 층을 펼치고 부품을 선택 */
(function(){const q=document.getElementById('sq'),box=document.getElementById('sr');if(!q)return;
 const N=t=>t.toLowerCase().replace(/\s+/g,'');
 const IDX=[];LAYERS.forEach((L,li)=>{IDX.push({n:li+1,si:-1,name:L.name,spec:L.tip});L.subs.forEach((s,si)=>IDX.push({n:li+1,si,name:s.name,spec:s.spec,ly:L.name}));});
 let hits=[],cur=0;
 const go=h=>{state.ex=true;select(h.n,h.si);box.style.display='none';q.blur();};
 const show=()=>{const v=N(q.value);if(!v){box.style.display='none';return;}
  hits=IDX.map(h=>{const a=N(h.name),b=N(h.spec||'');const sc=a.startsWith(v)?3:a.includes(v)?2:b.includes(v)?1:0;return{h,sc};}).filter(x=>x.sc).sort((x,y)=>y.sc-x.sc).slice(0,8).map(x=>x.h);cur=0;
  box.innerHTML=hits.length?hits.map((h,i)=>'<div data-i="'+i+'" style="padding:7px 9px;border-radius:6px;cursor:pointer;font-size:12.5px;'+(i===0?'background:#e5f4ff':'')+'"><b style="font-weight:600">'+esc(h.name)+'</b><div style="font-size:11px;color:#757575">'+esc(h.ly?h.ly+' · ':'층 · ')+esc((h.spec||'').slice(0,40))+'</div></div>').join(''):'<div style="padding:8px;font-size:12px;color:#757575">맞는 부품이 없어요</div>';
  box.style.display='block';};
 q.addEventListener('input',show);q.addEventListener('focus',show);
 q.addEventListener('keydown',e=>{if(e.key==='Enter'&&hits[cur]){e.preventDefault();go(hits[cur]);}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hits.length)return;cur=(cur+(e.key==='ArrowDown'?1:hits.length-1))%hits.length;box.querySelectorAll('[data-i]').forEach((d,i)=>d.style.background=i===cur?'#e5f4ff':'');}
  else if(e.key==='Escape'){box.style.display='none';q.blur();}});
 box.addEventListener('mousedown',e=>{const d=e.target.closest('[data-i]');if(d){e.preventDefault();go(hits[+d.dataset.i]);}});
 document.addEventListener('click',e=>{if(!e.target.closest('#sw'))box.style.display='none';});
})();
/* 오른쪽 설명(접는 항목)을 누르면 왼쪽 트리·그림도 그 부품으로 */
const norm=t=>t.replace(/\(.*?\)/g,'').replace(/[\s·+]/g,'').toLowerCase();
function subOf(n,txt){if(!n)return -1;const a=norm(txt);return LAYERS[n-1].subs.findIndex(s=>{const b=norm(s.name);return a===b||a.startsWith(b)||b.startsWith(a)||b.includes(a)||(a.length>=3&&b.includes(a.slice(0,3))&&a.includes(b.slice(0,3)));});}
document.querySelectorAll('.panel').forEach(p=>{const n=+p.dataset.p;p.querySelectorAll('details>summary').forEach(sm=>{const si=LAYERS[n-1].subs.findIndex(s=>s.name===sm.textContent);if(si<0)return;sm.dataset.s=si;sm.title='누르면 그림에서 이 부품을 선택';
 sm.addEventListener('click',()=>{const d=sm.parentElement;setTimeout(()=>{if(d.open&&!(state.sel===n&&state.sub===si))select(n,si);},0);});});});
function syncDetails(){if(!state.sel||state.sub<0)return;const p=document.querySelector('.panel[data-p="'+state.sel+'"]');if(!p)return;p.querySelectorAll('details>summary[data-s]').forEach(sm=>{const on=+sm.dataset.s===state.sub;sm.parentElement.open=on;sm.style.color=on?'#0d99ff':'';});}


/* controls */
document.getElementById('cv').addEventListener('click',e=>{if(!e.target.closest('.tb')&&state.sel)select(0,-1);});
document.getElementById('bAll').addEventListener('click',()=>select(0,-1));
document.getElementById('bEx').addEventListener('click',()=>{state.ex=true;layout();});
document.getElementById('bCo').addEventListener('click',()=>{state.ex=false;select(0,-1);});
document.getElementById('tEx').addEventListener('click',()=>{state.ex=!state.ex;select(0,-1);});
const zw=document.getElementById('zw'),zv=document.getElementById('zv');
function zoom(d){state.zoom=Math.min(2,Math.max(.5,Math.round((state.zoom+d)*10)/10));zw.style.transform='scale('+state.zoom+')';zv.textContent=Math.round(state.zoom*100)+'%';selBox(null);setTimeout(drawSel,220);}
document.getElementById('zIn').addEventListener('click',()=>zoom(.1));
document.getElementById('zOut').addEventListener('click',()=>zoom(-.1));
const ro=new ResizeObserver(()=>drawSel());ro.observe(document.getElementById('frame'));

layout();


/* mobile2: 휴대폰처럼 그림이 작게 그려지면 부품 이름표(11px 고정)가 6~7px로 줄어 안 읽힘 → 그림 크기에 맞춰 이름표만 키움 */
function m2LK(){const w=svg.getBoundingClientRect().width,vb=svg.viewBox.baseVal;if(!w||!vb||!vb.width)return 1;return Math.min(2.4,Math.max(1,vb.width/w*0.95));}
function m2fit(g){if(!g)return;const k=m2LK();if(k<1.08)return;const box=g.querySelector('rect');if(!box)return;
 const B={x:+box.getAttribute('x'),y:+box.getAttribute('y'),w:+box.getAttribute('width'),h:+box.getAttribute('height')};
 const vb=svg.viewBox.baseVal;
 [...g.children].filter(t=>t.tagName==='text').forEach(t=>{const r=t.previousElementSibling;if(!r||r.tagName!=='rect'||r===box)return;
  const L={x:+r.getAttribute('x'),y:+r.getAttribute('y'),w:+r.getAttribute('width'),h:+r.getAttribute('height')};
  let ax,ay;if(L.x>=B.x+B.w-1){ax=L.x;ay=L.y+L.h/2;}else if(L.x+L.w<=B.x+1){ax=L.x+L.w;ay=L.y+L.h/2;}else{ax=L.x;ay=L.y+L.h;}
  const x0=ax+(L.x-ax)*k,x1=ax+(L.x+L.w-ax)*k;let dx=0;if(x1>vb.x+vb.width-4)dx=vb.x+vb.width-4-x1;if(x0+dx<vb.x+4)dx=vb.x+4-x0;
  const s=document.createElementNS(NS,'g');s.setAttribute('transform','translate('+(ax+dx)+' '+ay+') scale('+k+') translate('+(-ax)+' '+(-ay)+')');
  g.insertBefore(s,r);s.appendChild(r);s.appendChild(t);});}
if(typeof hoverBox==='function'){const _h=hoverBox;hoverBox=function(){const o=_h.apply(this,arguments);try{m2fit(hov);}catch(e){}return o;};}
if(typeof selBox==='function'){const _s=selBox;selBox=function(){const o=_s.apply(this,arguments);try{m2fit(selG);}catch(e){}return o;};}
}
