/* 정밀 구조도의 공용 엔진. 제품마다 다른 것은 페이지의 PAGE(글, 층, 그리는 코드)뿐이다.
   PAGE 는 scripts/page/build.mjs 가 data/pages/<이름>/ 에서 만든다. 고칠 때는 이 파일만 고친다.
   좌표: x 는 오른쪽 아래, y 는 왼쪽 아래, z 는 위. 보는 쪽은 (1,1,1) 방향이다. */
{
const NS='http://www.w3.org/2000/svg',svg=document.getElementById('fig'),stack=document.getElementById('stack'),ov=document.getElementById('ov');
const C=Math.cos(Math.PI/6),S=.5,OX=309,OY=600,RD=Math.PI/180;
const P=(x,y,z)=>[OX+(x-y)*C,OY+(x+y)*S-z],PP=q=>P(q[0],q[1],q[2]);
const pt=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}

/* ── 빛과 색 ── 위에서 앞쪽으로 비스듬히 비춘다. 윗면이 가장 밝고 오른쪽(+x) 면이 가장 어둡다 */
const unitV=v=>{const n=Math.hypot(...v)||1;return v.map(q=>q/n);},LT=unitV([.05,.42,.9]),HV=unitV([.35,.65,.95]);
function lit(h,n,gloss,thin){const g=gloss==null?.3:gloss,d=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),s=Math.pow(Math.max(0,n[0]*HV[0]+n[1]*HV[1]+n[2]*HV[2]),14),k=thin?.8+.26*d:.7+.35*d,w=g*s,v=parseInt(h.slice(1),16);
 return '#'+[v>>16,v>>8&255,v&255].map(c=>{c=Math.min(255,c*k);return Math.round(c+(255-c)*w).toString(16).padStart(2,'0');}).join('');}
const CUT='#e2e4e4',INK='#23262b';
/* 자주 쓰는 실제 재질의 색 */
const MAT={steel:'#c3c8cd',steelD:'#949ba2',dark:'#5d656e',iron:'#7f868c',stainless:'#c9ced3',alu:'#cfd3d8',aluD:'#a9afb6',cast:'#a7adb1',copper:'#c9804c',copperD:'#a9642f',brass:'#c9a552',gold:'#dcb24a',tin:'#d3d6da',nickel:'#c5c0b6',solder:'#c4c8cd',silicon:'#9aa1ae',siliconD:'#7e8694',die:'#a7abb5',mold:'#33353a',black:'#2b2d31',plastic:'#44474d',pcb:'#2f7550',pcbK:'#23282d',pcbB:'#28497a',fr4:'#c3ad72',abf:'#b98a4e',ceramic:'#e7dfcc',ceramicW:'#eef0ee',porcelain:'#a4513a',rubber:'#3a3b3e',epoxy:'#c8a46a',xlpe:'#e9e6da',semicon:'#3c3d41',lead:'#8f969e',paint:'#bfc6c2',paintG:'#a9b5b4',paintD:'#9aa19f',bearing:'#c9a23b',paintB:'#8fa6ae',paintY:'#d9b24a',concrete:'#dad7d0',glass:'#cfe3ea',water:'#8db4d8',insul:'#e4d9b4',wood:'#c8a878',red:'#b5523f',white:'#eceded',bronze:'#c9a23b',casing:'#9aa19f',frame:'#bfc6c2'};
const GDEF={};(()=>{const d=svg.querySelector('defs')||svg.insertBefore(document.createElementNS(NS,'defs'),svg.firstChild),G=(id,a,st)=>{GDEF[id]=a;GDEF[id].st=st;const g=el('linearGradient',Object.assign({id},a),d);st.forEach(([o,c,p])=>el('stop',{offset:o,'stop-color':c,'stop-opacity':p},g));},W='#fff',K='#0b0f18';
 G('nT',{x1:0,y1:0,x2:1,y2:1},[[0,W,.2],[.5,W,0],[1,K,.1]]);G('nL',{x1:0,y1:0,x2:0,y2:1},[[0,W,.1],[.4,W,0],[1,K,.18]]);G('nR',{x1:0,y1:0,x2:.35,y2:1},[[0,K,0],[1,K,.22]]);
 G('nM',{x1:0,y1:.1,x2:1,y2:.9},[[0,W,.06],[.26,W,.42],[.4,W,.1],[.62,K,.1],[.8,W,.16],[1,K,.14]]);})();
/* 면의 결: 자르기 전 면의 자리에 맞추고, 바탕색과 섞어 불투명한 색으로 만든다. 비치는 결을 덧칠하면 조각의 경계가 실선으로 보인다 */
const UG={};function grain(t,c){const k=t.g+t.gid+c;if(UG[k])return UG[k];const a=GDEF[t.g],[x0,x1,y0,y1]=t.gb,v=parseInt(c.slice(1),16),e=el('linearGradient',{id:'u'+Object.keys(UG).length,gradientUnits:'userSpaceOnUse',gradientTransform:'matrix('+[x1-x0||1,0,0,y1-y0||1,x0,y0].map(n=>n.toFixed(1)).join(' ')+')',x1:a.x1,y1:a.y1,x2:a.x2,y2:a.y2},svg.querySelector('defs'));
 a.st.forEach(([o,q,p])=>{const w=parseInt(q==='#fff'?'ffffff':q.slice(1),16),m=n=>{const b=v>>n&255;return Math.round(b+((w>>n&255)-b)*p).toString(16).padStart(2,'0');};el('stop',{offset:o,'stop-color':'#'+m(16)+m(8)+m(0)},e);});return UG[k]='url(#'+e.getAttribute('id')+')';}
const RG={};function ballFill(c){if(!c)return'url(#gs)';if(RG[c])return RG[c];const id='rb'+Object.keys(RG).length,g=el('radialGradient',{id,cx:'35%',cy:'32%',r:'72%'},svg.querySelector('defs'));[[0,lit(c,HV,.75)],[.5,c],[1,lit(c,[1,0,0],0)]].forEach(([o,k])=>el('stop',{offset:o,'stop-color':k},g));return RG[c]='url(#'+id+')';}

/* ── 덩어리 만들기 ── 부품은 면의 모음이고, 면마다 바깥쪽을 안다. 뒤를 보는 면은 버린다 */
let GID=0;const TOL=.004,cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const newell=p=>{let x=0,y=0,z=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1]);}const n=Math.hypot(x,y,z);return n<1e-9?null:[x/n,y/n,z/n];};
const AX={x:(a,u,v)=>[a,u,v],y:(a,u,v)=>[u,a,v],z:(a,u,v)=>[u,v,a]};
const segs=(r,n)=>n||Math.max(10,Math.min(44,Math.round(9+Math.sqrt(r)*3.2)));
const ringUV=(u,v,r,n,d0,d1)=>{const a=[];const c=d1==null;for(let i=0;i<(c?n:n+1);i++){const t=(c?i/n*360:d0+(d1-d0)*i/n)*RD;a.push([u+r*Math.cos(t),v+r*Math.sin(t)]);}return a;};
const seen=n=>n[0]+n[1]+n[2]>1e-5;
function builder(bodies,part){
 let M=null,cur=null;
 const T=p=>M?[M[0]*p[0]+M[1]*p[1]+M[2]*p[2]+M[3],M[4]*p[0]+M[5]*p[1]+M[6]*p[2]+M[7],M[8]*p[0]+M[9]*p[1]+M[10]*p[2]+M[11]]:p,TN=n=>M?[M[0]*n[0]+M[1]*n[1]+M[2]*n[2],M[4]*n[0]+M[5]*n[1]+M[6]*n[2],M[8]*n[0]+M[9]*n[1]+M[10]*n[2]]:n;
 const mulM=(A,B)=>{if(!A)return B;const r=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<3;k++)s+=A[i*4+k]*B[k*4+j];if(j===3)s+=A[i*4+3];r.push(s);}return r;};
 /* 기울었는가: 모서리의 흰 빛은 똑바로 선 것에만 준다. 크기만 바꾼 것은 기운 것이 아니다 */
 const tilt=()=>M&&M[10]/Math.hypot(M[2],M[6],M[10])<.999;
 const body=(convex,fn)=>{const old=cur;cur={part,convex,items:[]};fn();if(cur.items.length){box3(cur);bodies.push(cur);}cur=old;};
 /* 면 하나. hint = 바깥쪽 방향, e = 그릴 모서리(true 전부, 배열이면 모서리마다) */
 const face=(pts,hint,c,o)=>{o=o||{};let p=pts.map(T),n=newell(p);if(!n)return false;if(p.length>3&&!isConvex(p,n)){const h=hint||pts.reduce(()=>null,null),e=o.e===undefined||o.e===true?p.map(()=>true):o.e||p.map(()=>false);if(!seen(h&&dot3(n,TN(h))<0?mul3(n,-1):n)&&!o.two)return false;const gid=o.g?++GID:0,gb=o.g?boxOf(p):null;for(const[tri,ed]of ears(pts,p,n,e))face(tri,hint,c,Object.assign({},o,{e:ed,g:o.g,gid,gb}));return true;}let e=o.e===undefined?true:o.e;const h=hint&&TN(hint);if(h&&dot3(n,h)<0){p=p.slice().reverse();n=mul3(n,-1);if(Array.isArray(e)){const m=e.length;e=e.map((_,i)=>e[(2*m-2-i)%m]);}}
  if(!seen(n)){if(!o.two)return false;p=p.slice().reverse();n=mul3(n,-1);if(Array.isArray(e)){const m=e.length;e=e.map((_,i)=>e[(2*m-2-i)%m]);}}
  const nn=o.ns?unitV(TN(o.ns)):n;cur.items.push({k:'f',p,n,c:o.raw?c:lit(c,seen(nn)?nn:n,o.gl,o.thin),e,ew:o.ew,eo:o.eo,ec:o.ec,a:o.a,g:o.g,fl:o.fl,gid:o.g?o.gid||++GID:0,gb:o.g?o.gb||boxOf(p):null,whole:!o.gid});return true;};
 const wrapBody=(convex,fn)=>cur?fn():body(convex,fn);
 const B={
  /* 이동·회전: 안에서 그린 것 전체에 걸린다 */
  move(d,fn){const k=M;M=mulM(M,[1,0,0,d[0],0,1,0,d[1],0,0,1,d[2]]);fn(B);M=k;},
  turn(ax,deg,c,fn){const k=M,a=deg*RD,s=Math.sin(a),q=Math.cos(a),R={x:[1,0,0,0,q,-s,0,s,q],y:[q,0,s,0,1,0,-s,0,q],z:[q,-s,0,s,q,0,0,0,1]}[ax],t=[0,1,2].map(i=>c[i]-(R[i*3]*c[0]+R[i*3+1]*c[1]+R[i*3+2]*c[2]));M=mulM(M,[R[0],R[1],R[2],t[0],R[3],R[4],R[5],t[1],R[6],R[7],R[8],t[2]]);fn(B);M=k;},
  /* 확대: 안에서 그린 것 전체를 점 c 를 가운데 두고 k 배로 키운다. 큰 제품에서 작은 장치의 층만 크게 보일 때 쓰고, 배율을 scale 에 적는다 */
  grow(k,c,fn){const m=M;M=mulM(M,[k,0,0,c[0]*(1-k),0,k,0,c[1]*(1-k),0,0,k,c[2]*(1-k)]);fn(B);M=m;},
  /* 여러 면을 한 덩어리로 묶는다(오목하면 convex 를 false 로) */
  solid(fn,convex){body(!!convex,()=>fn((p,h,c,o)=>face(p,h,c,o)));},
  /* 상자. o: t,l,r 면마다 다른 색 · no:'t' 그리지 않을 면 · m:1 금속 광택 · a 투명도(분해할 때만) */
  box(x0,x1,y0,y1,z0,z1,c,o){o=o||{};const no=o.no||'',big=(x1-x0)*(y1-y0)>260,hi=!no.includes('t')&&o.e===undefined&&z1-z0>1.5&&Math.min(x1-x0,y1-y0)>5&&!tilt(),SD=hi?['s',true,'h','s']:undefined,q=(k,g)=>Object.assign({},o,{e:o.e!==undefined?o.e:k==='t'&&hi?['s',no.includes('r')?'s':'h',no.includes('l')?'s':'h','s']:k==='l'||k==='r'?SD:undefined,g:o.g===0?null:k==='t'?(big?(o.m?'nM':'nT'):null):g});body(true,()=>{
   if(!no.includes('l'))face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],o.l||c,q('l',(x1-x0)*(z1-z0)>260?'nL':null));
   if(!no.includes('r'))face([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[1,0,0],o.r||c,q('r',(y1-y0)*(z1-z0)>260?'nR':null));
   if(!no.includes('t'))face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],o.t||c,q('t'));
   if(M){face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],o.l||c,q('l'));face([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],[-1,0,0],o.r||c,q('r'));face([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],c,q('b'));}});},
  /* 세로 모서리가 둥근 상자 */
  rbox(x0,x1,y0,y1,z0,z1,r,c,o){r=Math.min(r,(x1-x0)/2,(y1-y0)/2);const p=[],n=o&&o.n||5;[[x1-r,y1-r,0],[x0+r,y1-r,90],[x0+r,y0+r,180],[x1-r,y0+r,270]].forEach(([u,v,a])=>{for(let i=0;i<=n;i++){const t=(a+90*i/n)*RD;p.push([u+r*Math.cos(t),v+r*Math.sin(t)]);}});B.prism('z',p,z0,z1,c,Object.assign({smooth:30},o||{}));},
  /* 단면(poly: [u,v]…)을 축 방향으로 늘인 기둥. x축이면 u=y,v=z · y축이면 u=x,v=z · z축이면 u=x,v=y. holes 로 구멍을 뚫는다 */
  prism(ax,poly,a0,a1,c,o){o=o||{};const f=AX[ax];let ar=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];ar+=p[0]*q[1]-q[0]*p[1];});if(ar<0)poly=poly.slice().reverse();const n=poly.length,smooth=o.smooth||18;
   let convex=!(o.holes&&o.holes.length);for(let i=0;convex&&i<n;i++){const a=poly[i],b=poly[(i+1)%n],d=poly[(i+2)%n];if((b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0])<-1e-6)convex=false;}
   const hiP=ax==='z'&&o.e===undefined&&Math.abs(a1-a0)>1.5&&!(o.no||'').includes('t')&&!tilt();body(convex,()=>{const side=(pl,inw)=>{const m=pl.length,N=pl.map((p,i)=>{const q=pl[(i+1)%m],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,k=inw?-1:1;return[(q[1]-p[1])/L*k,-(q[0]-p[0])/L*k];}),V=N.map(q=>seen(TN(f(0,q[0],q[1])))),sh=N.map((q,i)=>{const p=N[(i+m-1)%m];return Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1])))/RD>smooth;});
     pl.forEach((p,i)=>{const q=pl[(i+1)%m],h=f(0,N[i][0],N[i][1]);if(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-6)return;const lo=sh[i]||V[(i+m-1)%m]!==V[i],hi=sh[(i+1)%m]||V[(i+1)%m]!==V[i];face([f(a0,p[0],p[1]),f(a0,q[0],q[1]),f(a1,q[0],q[1]),f(a1,p[0],p[1])],h,o.s||c,Object.assign({},o,{g:null,e:[hiP&&!inw?'s':true,hi,hiP&&!inw&&V[i]?'h':true,lo]}));});};
    side(poly,false);(o.holes||[]).forEach(h=>{let a=0;h.forEach((p,i)=>{const q=h[(i+1)%h.length];a+=p[0]*q[1]-q[0]*p[1];});side(a<0?h.slice().reverse():h,true);});
    const pe=poly.map((p,i)=>{if(!hiP)return true;const q=poly[(i+1)%n];return seen(TN([q[1]-p[1],-(q[0]-p[0]),0]))?'h':'s';}),[cp,ce]=keyhole(poly,o.holes||[],pe);const d=f(1,0,0),big=Math.abs(ar)/2>260;[[a1,1],[a0,-1]].forEach(([a,s])=>{if(s>0&&o.no&&o.no.includes('t'))return;face(cp.map(p=>f(a,p[0],p[1])),mul3(d,s),(s>0?o.t:o.b)||c,Object.assign({},o,{e:ce,g:big&&o.g!==0&&s>0?(o.m?'nM':ax==='z'?'nT':ax==='x'?'nR':'nL'):null}));});});},
  /* 원기둥. z축이면 (u,v)=(x,y), x축이면 (y,z), y축이면 (x,z). o.r1 끝 반지름, o.arc 남길 각도(45도가 보는 쪽) */
  cyl(ax,u,v,a0,a1,r,c,o){o=o||{};const r1=o.r1==null?r:o.r1;if(o.arc)return B.rev(ax,u,v,[[a0,0],[a0,r],[a1,r1],[a1,0]],c,o);if(a1<a0)return B.cyl(ax,u,v,a1,a0,r1,c,Object.assign({},o,{r1:r}));
   const f=AX[ax],n=segs(Math.max(r,r1),o.n),R0=ringUV(u,v,r,n),R1=ringUV(u,v,r1,n),L=Math.hypot(a1-a0,r-r1)||1;body(true,()=>{const N=R0.map((_,i)=>{const t=(i+.5)/n*2*Math.PI;return f((r-r1)/L,Math.cos(t)*(a1-a0)/L,Math.sin(t)*(a1-a0)/L);}),V=N.map(q=>seen(TN(q))),d=f(1,0,0),up=seen(TN(d)),dn=seen(TN(mul3(d,-1)));
    for(let i=0;i<n;i++){if(!V[i])continue;const j=(i+1)%n;face([f(a0,...R0[i]),f(a0,...R0[j]),f(a1,...R1[j]),f(a1,...R1[i])],N[i],o.s||c,Object.assign({},o,{g:null,e:[!dn&&!o.nl,!V[j]&&!o.nl,!up&&!o.nl,!V[(i+n-1)%n]&&!o.nl]}));}
    if(up&&r1>.05&&!(o.no||'').includes('t'))face(R1.map(q=>f(a1,...q)),d,o.t||c,Object.assign({},o,{g:null}));if(dn&&r>.05)face(R0.map(q=>f(a0,...q)),mul3(d,-1),o.b||c,Object.assign({},o,{g:null}));});},
  /* 속 빈 관. o.arc=[90,360] 처럼 남길 각도를 주면 보는 쪽이 잘려 속이 보인다 */
  tube(ax,u,v,a0,a1,r0,r1,c,o){B.rev(ax,u,v,[[a0,r0],[a1,r0],[a1,r1],[a0,r1]],c,o);},
  /* 회전체. prof 는 (축 방향 자리, 반지름) 의 닫힌 도형. o.open 이면 겉면 선만. o.cut 자른 면의 색, o.ins 안쪽 면의 색 */
  rev(ax,u,v,prof,c,o){o=o||{};const f=AX[ax],arc=o.arc||[0,360],full=arc[1]-arc[0]>=359.9,mr=Math.max(...prof.map(p=>p[1])),n=Math.max(3,Math.round(segs(mr,o.n)*(arc[1]-arc[0])/360)),m=prof.length,sm=o.smooth||20;let pr=prof;
   if(!o.open){let ar=0;pr.forEach((p,i)=>{const q=pr[(i+1)%m];ar+=p[0]*q[1]-q[0]*p[1];});if(ar>0)pr=pr.slice().reverse();}const K=o.open?m-1:m,flip=o.in?-1:1;
   /* 도형을 시계 방향으로 돌면 바깥은 왼쪽이다 */
   const E=[];for(let i=0;i<K;i++){const p=pr[i],q=pr[(i+1)%m],L=Math.hypot(q[0]-p[0],q[1]-p[1]);E.push(L<1e-6||p[1]<.01&&q[1]<.01?null:[-(q[1]-p[1])/L*flip,(q[0]-p[0])/L*flip,L]);}
   const sharp=(i,j)=>{const a=E[i],b=E[j];if(!a||!b)return true;return Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1])))/RD>sm;},ang=i=>(arc[0]+(arc[1]-arc[0])*i/n)*RD,nrm=(e,t)=>f(e[0],e[1]*Math.cos(t),e[1]*Math.sin(t));
   body(false,()=>{for(let i=0;i<K;i++){const e=E[i];if(!e)continue;const p=pr[i],q=pr[(i+1)%m],pv=o.open&&!i?null:(i+K-1)%K,nx=o.open&&i===K-1?null:(i+1)%K,flat=Math.abs(e[1])<.02,inner=e[1]<-.05;
     if(flat&&full&&(p[1]<.05||q[1]<.05)){face(ringUV(u,v,Math.max(p[1],q[1]),n).map(w=>f(p[0],...w)),f(e[0],0,0),c,Object.assign({},o,{g:null}));continue;}
     for(let s=0;s<n;s++){const t=(ang(s)+ang(s+1))/2,N=nrm(e,t);if(!seen(TN(N)))continue;const vis=(g,w)=>g!=null&&E[g]&&seen(TN(nrm(E[g],w))),sd=(ang(1)-ang(0)),L0=!full&&!s?false:!seen(TN(nrm(e,t-sd))),L1=!full&&s===n-1?false:!seen(TN(nrm(e,t+sd)));const lo=!o.nl&&(pv==null||sharp(i,pv)||!vis(pv,t)),hi=!o.nl&&(nx==null||sharp(i,nx)||!vis(nx,t));
      const w=(a,r,k)=>f(a,u+r*Math.cos(ang(k)),v+r*Math.sin(ang(k)));let pts=[w(p[0],p[1],s),w(p[0],p[1],s+1),w(q[0],q[1],s+1),w(q[0],q[1],s)],ed=[lo&&p[1]>.05,L1&&!flat,hi&&q[1]>.05,L0&&!flat];if(p[1]<.01){pts=[pts[0],pts[2],pts[3]];ed=[ed[1],ed[2],ed[3]];}else if(q[1]<.01){pts=[pts[0],pts[1],pts[2]];ed=[ed[0],ed[1],ed[3]];}
      face(pts,N,inner?(o.ins||c):o.cf?o.cf(i):c,Object.assign({},o,{g:null,e:ed}));}}
    if(!full&&!o.open&&!o.nocut)[[arc[0],-1],[arc[1],1]].forEach(([d,s])=>{const t=d*RD,h=f(0,-Math.sin(t)*s,Math.cos(t)*s);face(pr.map(p=>f(p[0],u+p[1]*Math.cos(t),v+p[1]*Math.sin(t))),h,o.cut||CUT,{e:true,gl:0});});});},
  /* 굽은 관. R = 굽힘 반지름 */
  pipe(pts,r,c,o){o=o||{};const q=(o.R?bend(pts,o.R):pts),n=o.n||Math.max(8,Math.min(20,Math.round(7+r*1.3))),m=q.length,Tn=q.map((p,i)=>unitV(sub3(q[Math.min(m-1,i+1)],q[Math.max(0,i-1)])));let e1=null;const F=Tn.map(t=>{if(!e1){const h=Math.abs(t[2])<.9?[0,0,1]:[1,0,0];e1=unitV(cross(t,h));}else e1=unitV(sub3(e1,mul3(t,dot3(e1,t))));return[e1,cross(t,e1)];}),rr=o.rr||(()=>r),RR=q.map((p,i)=>Array.from({length:n},(_,k)=>{const a=k/n*2*Math.PI,g=rr(i/(m-1));return add3(p,add3(mul3(F[i][0],g*Math.cos(a)),mul3(F[i][1],g*Math.sin(a))));})),NN=q.map((p,i)=>Array.from({length:n},(_,k)=>{const a=(k+.5)/n*2*Math.PI;return add3(mul3(F[i][0],Math.cos(a)),mul3(F[i][1],Math.sin(a)));}));
   for(let i=0;i<m-1;i++)body(true,()=>{const nr=NN[i].map((a,k)=>add3(a,NN[i+1][k])),V=nr.map(a=>seen(TN(a)));for(let k=0;k<n;k++){if(!V[k])continue;const j=(k+1)%n;face([RR[i][k],RR[i][j],RR[i+1][j],RR[i+1][k]],nr[k],o.cf?o.cf(i,k):c,Object.assign({},o,{g:null,e:[!i&&!o.nl,!V[j],i===m-2&&!o.nl,!V[(k+n-1)%n]]}));}
    if(!i&&!o.open)face(RR[0],mul3(Tn[0],-1),o.end||c,o);if(i===m-2&&!o.open)face(RR[m-1],Tn[m-1],o.end||c,o);});},
  /* 가는 전선: 굵은 선으로 그린다. w = 화면 굵기 */
  wire(pts,w,c,o){o=o||{};if(M)w*=Math.hypot(M[0],M[4],M[8]);const q=o.R?bend(pts,o.R):pts;for(let i=0;i<q.length-1;i++)body(true,()=>cur.items.push({k:'w',p:[T(q[i]),T(q[i+1])],w,c}));},
  /* 둥근 점 무늬(볼 자리, 비아 구멍). list = [[u,v]…] · w 화면 지름 */
  dots(ax,a,list,w,c,o){o=o||{};const f=AX[ax],k=o.raw?c:lit(c,[0,0,1],0),key='D'+w+k+(o.a||''),group=(g,I)=>el('path',{d:I.map(t=>'M'+fmt(PP(t.at))+'h.01').join(''),fill:'none',stroke:k,'stroke-width':w,'stroke-opacity':o.a==null?1:o.a,'stroke-linecap':'round'},g);const up=sub3(T(f(1,0,0)),T([0,0,0])),w2=w*.58+.55,fr=up.map(v=>w2*Math.sqrt(Math.max(0,1-v*v)));body(true,()=>list.forEach(p=>{const c=T(f(a+.03,p[0],p[1]));cur.items.push({k:'u',key,group,at:c,r:.01,w2,up,pts:[sub3(c,fr),add3(c,fr)]});}));},
  /* 글자: ax 축에 수직인 면 a 위에 쓴다. (u,v) 는 글자의 왼쪽 아래. 면을 똑바로 보았을 때 읽히는 방향이다 */
  text(ax,a,u,v,str,size,c,o){o=o||{};const f=AX[ax],p=T(f(a+.04,u,v)),X=T(f(a+.04,u+1,v)),Y=T(f(a+.04,u,v+(ax==='z'?1:-1))),q=PP(p),x=PP(X),y=PP(Y);const E=size*str.length*.6,box=[[0,-.25],[E/size,-.25],[E/size,.8],[0,.8]].map(([i,j])=>T(f(a+.04,u+i*size,v+(ax==='z'?-j:j)*size)));body(true,()=>cur.items.push({k:'u',at:T(f(a+.04,u+size*str.length*.3,v)),r:.01,box,pts:box,draw:g=>{const e=el('text',{transform:'matrix('+[x[0]-q[0],x[1]-q[1],y[0]-q[0],y[1]-q[1],q[0],q[1]].map(n=>n.toFixed(4)).join(' ')+')','font-size':size,'font-weight':o.w||700,fill:c,'fill-opacity':o.a==null?1:o.a,'font-family':'Pretendard Variable, Pretendard, sans-serif','letter-spacing':o.ls||0,'pointer-events':'none'},g);e.textContent=str;}}));},
  /* 같은 색 무늬 여럿을 한 덩어리로: 패드, 배선, 글자 자리. list = [[u,v]…] 의 배열. o.ec 테두리 색 · o.ew 굵기 */
  flats(ax,a,list,c,o){o=o||{};const f=AX[ax];body(true,()=>list.forEach(q=>face(q.map(p=>f(a+.02,p[0],p[1])),f(1,0,0),c,Object.assign({e:o.ec?true:null,gl:.1,fl:1},o))));},
  /* 납작한 무늬: ax 축에 수직인 면 a 위에 [u,v] 도형을 얹는다 */
  flat(ax,a,poly,c,o){o=o||{};const f=AX[ax];body(true,()=>face(poly.map(p=>f(a+.02,p[0],p[1])),f(1,0,0),c,Object.assign({e:o.ec?true:null,gl:.1},o)));},
  rect(ax,a,u0,u1,v0,v1,c,o){B.flat(ax,a,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],c,o);},
  disc(ax,a,u,v,r,c,o){B.flat(ax,a,ringUV(u,v,r,o&&o.n||Math.max(8,Math.min(32,Math.round(8+r*2)))),c,o);},
  /* 선: 여러 가닥을 한 묶음으로. 면 위의 무늬에 쓴다 */
  lines(list,w,op,c){list.forEach(q=>{for(let i=0;i<q.length-1;i++)body(true,()=>cur.items.push({k:'l',p:[T(q[i]),T(q[i+1])].map(p=>add3(p,[.03,.03,.03])),w:w||.5,op:op==null?.5:op,c:c||INK}));});},
  /* 촘촘한 선 무늬를 한 획으로: 타일의 이음선처럼 수천 가닥이어도 도형은 하나다. 자르지 않으므로 바탕 면보다 늘 앞에 놓이게 무리를 따로 떼어 준다 */
  hatch(list,w,op,c){const L=list.map(q=>q.map(T)),A=L.flat();if(!A.length)return;const lo=[0,1,2].map(k=>Math.min(...A.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...A.map(p=>p[k])));body(true,()=>cur.items.push({k:'u',at:mul3(add3(lo,hi),.5),r:.01,pts:[lo,hi],draw:g=>el('path',{d:L.map(q=>'M'+q.map(p=>fmt(PP(p))).join('L')).join(''),fill:'none',stroke:c||INK,'stroke-width':w||.5,'stroke-opacity':op==null?.5:op,'stroke-linejoin':'round',class:'ln'},g)}));},
  /* 공: 솔더볼, 구슬 */
  ball(x,y,z,r,c){const p=T([x,y,z]);body(true,()=>cur.items.push({k:'u',at:p,r,draw:g=>{const q=PP(p);el('circle',{cx:q[0].toFixed(1),cy:q[1].toFixed(1),r:(r*1.12).toFixed(2),fill:ballFill(c),class:'ball'},g);}}));},
  /* 짧은 핀·볼트 하나 */
  pin(ax,u,v,a0,a1,r,c,o){B.pins(ax,[[u,v]],a0,a1,r,c,o);},
  /* 기판 위에 자주 앉는 부품. (x,y) 는 가운데, z 는 바닥
     cap: 칩 커패시터·저항(양 끝이 은빛). l 길이 · w 폭 · h 높이 · o.y 이면 길이가 y 방향 · o.c 몸통 색 · o.t 양 끝 색 */
  cap(x,y,z,l,w,h,o){o=o||{};const c=o.c||'#c8a67a',t=o.t||'#d6d9dc',e=l*(o.e||.24),X=!o.y,L=l/2,W=w/2,k={eo:.34,ew:.4,g:null};body(true,()=>[[-L,e-L,t],[e-L,L-e,c],[L-e,L,t]].forEach(([a,b,q],i)=>{const[x0,x1,y0,y1]=X?[x+a,x+b,y-W,y+W]:[x-W,x+W,y+a,y+b];
   face([[x0,y0,z+h],[x1,y0,z+h],[x1,y1,z+h],[x0,y1,z+h]],[0,0,1],q,k);if(X||i===2)face([[x0,y1,z],[x1,y1,z],[x1,y1,z+h],[x0,y1,z+h]],[0,1,0],q,k);if(!X||i===2)face([[x1,y0,z],[x1,y1,z],[x1,y1,z+h],[x1,y0,z+h]],[1,0,0],q,k);}));},
  /* chip: 검은 몰드의 반도체 칩. o.n 한 변의 다리 수(0 이면 다리 없음) · o.c 몸통 색 · 모서리에 1번 핀 자국 */
  chip(x0,x1,y0,y1,z,h,o){o=o||{};const n=o.n||0,c=o.c||MAT.mold,t=o.t||MAT.tin,s=Math.min(x1-x0,y1-y0),q=o.lead||s*.07,lw=n?Math.min((x1-x0)/n,(y1-y0)/n)*.45:0;if(n){const L=[];for(let i=0;i<n;i++){const u=x0+(x1-x0)*(i+.5)/n,v=y0+(y1-y0)*(i+.5)/n;L.push([[u-lw/2,y1],[u+lw/2,y1],[u+lw/2,y1+q],[u-lw/2,y1+q]],[[u-lw/2,y0-q],[u+lw/2,y0-q],[u+lw/2,y0],[u-lw/2,y0]],[[x1,v-lw/2],[x1+q,v-lw/2],[x1+q,v+lw/2],[x1,v+lw/2]],[[x0-q,v-lw/2],[x0,v-lw/2],[x0,v+lw/2],[x0-q,v+lw/2]]);}B.flats('z',z,L,t,{ec:INK,eo:.25,ew:.3});}
   B.box(x0,x1,y0,y1,z+(n?.06:0),z+h,c,{g:s>12?undefined:0});if(o.dot!==0)B.disc('z',z+h,x0+s*.16,y0+s*.16,s*.05+.15,lit(c,HV,.5),{raw:true});},
  /* coil: 전력 인덕터(쇳가루를 눌러 만든 상자, 양 끝에 단자) */
  coil(x0,x1,y0,y1,z,h,o){o=o||{};const c=o.c||'#5b5e63',X=(x1-x0)>=(y1-y0),e=(X?x1-x0:y1-y0)*.16;B.box(x0,x1,y0,y1,z,z+h,c);const T=o.t||'#c9ccd0';if(X){B.rect('y',y1,x0,x0+e,z,z+h*.55,T,{e:true,eo:.3});B.rect('y',y1,x1-e,x1,z,z+h*.55,T,{e:true,eo:.3});B.rect('x',x1,y0+(y1-y0)*.12,y1-(y1-y0)*.12,z,z+h*.55,T,{e:true,eo:.3});}else{B.rect('x',x1,y0,y0+e,z,z+h*.55,T,{e:true,eo:.3});B.rect('x',x1,y1-e,y1,z,z+h*.55,T,{e:true,eo:.3});B.rect('y',y1,x0+(x1-x0)*.12,x1-(x1-x0)*.12,z,z+h*.55,T,{e:true,eo:.3});}},
  /* screw: 위에서 조이는 나사. z = 머리 밑면, r 머리 반지름, h 머리 높이. o.len 몸통 길이 · o.d 몸통 반지름 · o.drive 'star' | 'hex' | 'cross' | 'none' */
  screw(x,y,z,r,h,o){o=o||{};const c=o.c||MAT.steelD,d=o.drive||'star',k=r*.46;if(o.len)B.cyl('z',x,y,z-o.len,z,o.d||r*.5,o.cs||c);B.rev('z',x,y,[[z,0],[z,r],[z+h*.55,r],[z+h,r*.82],[z+h,0]],c,{smooth:50});
   if(d==='none')return;const p=[];if(d==='cross'){const w=k*.32;[[w,w],[w,k],[-w,k],[-w,w],[-k,w],[-k,-w],[-w,-w],[-w,-k],[w,-k],[w,-w],[k,-w],[k,w]].forEach(q=>p.push([x+q[0],y+q[1]]));}else{const m=d==='hex'?6:12;for(let i=0;i<m;i++){const a=i/m*2*Math.PI,g=d==='hex'||i%2?k:k*.62;p.push([x+g*Math.cos(a),y+g*Math.sin(a)]);}}B.flat('z',z+h,p,lit(c,[1,0,0],0),{raw:true});},
  /* 핀·기둥·볼트를 한꺼번에. 하나하나 자르지 않고 통째로 앞뒤를 가린다. o.hex 볼트 머리 */
  pins(ax,list,a0,a1,r,c,o){o=o||{};const f=AX[ax],n=o.hex?6:o.n||(r<1.2?10:16),d=f(1,0,0),up=seen(TN(d)),A=up?a1:a0,Z=up?a0:a1,sc=lit(c,unitV(TN(f(0,.7,.7))),0),tc=lit(o.t||c,unitV(TN(up?d:mul3(d,-1))),.3);list.forEach(([u,v])=>{const R=ringUV(u,v,r,n),top=R.map(q=>T(f(A,...q))),bot=R.map(q=>T(f(Z,...q))),at=T(f((a0+a1)/2,u,v));body(true,()=>cur.items.push({k:'u',at,r:Math.max(r,Math.abs(a1-a0)/2),pts:top.concat(bot),pin:[top,bot,sc,tc]}));});},
  /* 격자로 놓인 핀·볼 여럿. kind: 'pin' | 'ball'. 하나하나 앞뒤를 가리고 그릴 때만 묶는다. 반지름 1.7 아래는 점으로 찍어 수백 개라도 가볍다
     o: z0 바닥(볼은 가운데) · z1 핀 꼭대기 · r 반지름 · c 색 · t 핀 윗면 색 */
  field(kind,list,o){const r=o.r,z0=o.z0,z1=o.z1==null?z0:o.z1,c=o.c||MAT.tin,ball=kind==='ball',small=r<1.7,w2=small?r*1.33+.8:r+.8,key='F'+kind+r+c+(o.t||'')+(small?'':'b'),L=list.slice().sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
   const sc=lit(c,unitV([.6,.7,.15]),0),tc=lit(o.t||c,[0,0,1],.35),hc=lit(c,HV,.9);
   const ln=(g,d,k,w,op)=>el('path',{d,fill:'none',stroke:k,'stroke-width':w.toFixed(2),'stroke-opacity':op,'stroke-linecap':'round'},g),dot=q=>'M'+fmt(q)+'h.01';
   const group=!small?(ball?(g,I)=>I.forEach(t=>{const q=PP(t.at);el('circle',{cx:q[0].toFixed(1),cy:q[1].toFixed(1),r:(r*1.12).toFixed(2),fill:ballFill(c),class:'ball'},g);})
     :(g,I)=>{const n=r<4?12:18,D=a=>'M'+a.map(fmt).join('L')+'Z';I.forEach(t=>{const R=ringUV(0,0,r,n).map(q=>[q[0]*1,q[1]*1]),A=R.map(q=>PP(add3(t.e[1],[q[0],q[1],0]))),Z=R.map(q=>PP(add3(t.e[0],[q[0],q[1],0])));el('path',{d:D(hull(A.concat(Z))),fill:sc,stroke:INK,'stroke-opacity':.4,'stroke-width':.4,class:'ln'},g);el('path',{d:D(A),fill:tc,stroke:INK,'stroke-opacity':.25,'stroke-width':.3,class:'ln'},g);});})
    :ball?(g,I)=>{const Q=I.map(t=>PP(t.at)),d=Q.map(dot).join('');ln(g,d,INK,r*2.24+.5,.5);ln(g,d,sc,r*2.24,1);ln(g,Q.map(q=>dot([q[0]-r*.32,q[1]-r*.38])).join(''),hc,r*.8,.95);}
     :(g,I)=>{const d=I.map(t=>'M'+fmt(PP(t.e[0]))+'L'+fmt(PP(t.e[1]))).join(''),w=r*2.3;ln(g,d,INK,w+.45,.45);ln(g,d,sc,w,1);ln(g,I.map(t=>dot(PP(t.e[1]))).join(''),tc,w*.86,1);};
   body(true,()=>L.forEach(([x,y])=>{const p=T([x,y,z0]),q=T([x,y,z1]);cur.items.push({k:'u',key,group,at:ball?p:mul3(add3(p,q),.5),r:Math.max(r,(z1-z0)/2),w2,up:[0,0,1],pts:[add3(p,[-w2,-w2,ball?-r:0]),add3(q,[w2,w2,ball?r:0])],e:[p,q]});}));}
 };
 return B;}
/* 화면에서 차지하는 네모 */
function boxOf(p){const q=[1e9,-1e9,1e9,-1e9];for(const a of p){const s=PP(a);if(s[0]<q[0])q[0]=s[0];if(s[0]>q[1])q[1]=s[0];if(s[1]<q[2])q[2]=s[1];if(s[1]>q[3])q[3]=s[1];}return q;}
/* 볼록한지, 아니면 삼각형으로 나눈다. 원래 모서리였던 변만 모서리로 남긴다 */
function isConvex(p,n){for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length];if(dot3(cross(sub3(b,a),sub3(c,b)),n)<-1e-6)return false;}return true;}
function ears(src,p,n,e){const u=unitV(Math.abs(n[2])<.9?cross([0,0,1],n):cross([0,1,0],n)),v=cross(n,u),q=p.map(a=>[dot3(a,u),dot3(a,v)]),L=p.map((_,i)=>i),E=p.map((_,i)=>[i,(i+1)%p.length]),real=new Map(E.map((a,i)=>[a.join(),e[i]])),out=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),gone=new Set(),memo=[];let guard=0;
 /* 한 모서리를 떼면 그 이웃과, 떼어 낸 점에 막혀 있던 모서리만 다시 본다. 나머지는 앞서 잰 값을 쓴다 */
 const ear=(a,b,c)=>{const ar=cr(q[a],q[b],q[c]);if(ar<=1e-7)return[a,c,-1,-1];for(const k of L){if(k===a||k===b||k===c)continue;const w=q[k];if(Math.hypot(w[0]-q[a][0],w[1]-q[a][1])<1e-6||Math.hypot(w[0]-q[b][0],w[1]-q[b][1])<1e-6||Math.hypot(w[0]-q[c][0],w[1]-q[c][1])<1e-6)continue;if(cr(q[a],q[b],w)>=-1e-9&&cr(q[b],q[c],w)>=-1e-9&&cr(q[c],q[a],w)>=-1e-9)return[a,c,-1,k];}
  const l=Math.max(Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1]),Math.hypot(q[b][0]-q[c][0],q[b][1]-q[c][1]),Math.hypot(q[c][0]-q[a][0],q[c][1]-q[a][1]));return[a,c,ar/(l*l),-1];};
 while(L.length>3&&guard++<4000){let best=-1,bq=1e-7;for(let i=0;i<L.length;i++){const a=L[(i+L.length-1)%L.length],b=L[i],c=L[(i+1)%L.length];let m=memo[b];if(!m||m[0]!==a||m[1]!==c||m[3]>=0&&gone.has(m[3]))m=memo[b]=ear(a,b,c);if(m[2]>bq){bq=m[2];best=i;}}
  if(best<0){let k=-1;for(let i=0;i<L.length&&k<0;i++){const a=L[(i+L.length-1)%L.length],b=L[i],c=L[(i+1)%L.length];if(Math.abs(cr(q[a],q[b],q[c]))<=1e-7)k=i;}if(k<0)break;gone.add(L[k]);L.splice(k,1);continue;}
  const a=L[(best+L.length-1)%L.length],b=L[best],c=L[(best+1)%L.length];out.push([a,b,c]);gone.add(b);L.splice(best,1);}
 if(L.length===3)out.push(L.slice());return out.map(t=>[t.map(i=>src[i]),t.map((i,k)=>real.get(i+','+t[(k+1)%3])||false)]);}
/* 구멍을 바깥 테두리와 실금으로 이어 한 줄의 도형으로 만든다. 실금은 모서리로 그리지 않는다 */
function keyhole(poly,holes,pe){let p=poly.slice(),e=pe?pe.slice():poly.map(()=>true);for(const h0 of holes){let a=0;h0.forEach((q,i)=>{const r=h0[(i+1)%h0.length];a+=q[0]*r[1]-r[0]*q[1];});const h=a>0?h0.slice().reverse():h0;let best=[1e9,0,0];p.forEach((q,i)=>h.forEach((r,j)=>{const d=Math.hypot(q[0]-r[0],q[1]-r[1]);if(d<best[0])best=[d,i,j];}));const[,i,j]=best,H=h.slice(j).concat(h.slice(0,j));p=p.slice(0,i+1).concat(H,[H[0]],p.slice(i));e=e.slice(0,i).concat([false],H.map(()=>true),[false],e.slice(i));}
 return[p,e];}
function hull(p0){const p=p0.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);}return lo.slice(0,-1).concat(up.slice(0,-1));}
/* 꺾이는 곳을 둥글게 */
function bend(q,R){const o=[q[0]];for(let i=1;i<q.length-1;i++){const a=q[i-1],b=q[i],c=q[i+1],d=(u,v)=>Math.hypot(...sub3(u,v)),r=Math.min(R,d(a,b)/2,d(b,c)/2),m=(u,v,t)=>u.map((x,j)=>x+(v[j]-x)*t),s=m(b,a,r/(d(a,b)||1)),e=m(b,c,r/(d(b,c)||1));for(let k=0;k<=6;k++){const t=k/6;o.push(m(m(s,b,t),m(b,e,t),t));}}o.push(q[q.length-1]);return o.filter((p,i)=>!i||Math.hypot(...sub3(p,o[i-1]))>.01);}

/* ── 앞뒤 가리기 ── 덩어리 사이에 평면을 세워 먼 쪽부터 늘어놓는다. 평면에 걸린 면은 그 자리에서 자른다.
   그래서 서로 얽힌 부품도 가림이 틀리지 않는다. 그리는 순서를 손으로 정하지 않는다 */
const itemPts=t=>t.k==='u'?(t.pts||[add3(t.at,[-t.r,-t.r,-t.r]),add3(t.at,[t.r,t.r,t.r])]):t.p;
/* 점, 핀, 볼은 자르지 않고 한쪽에 넣는다. 그려지는 폭의 보는 쪽 끝으로 따져야 잘린 면의 경계에 걸린 것이 반쪽으로 덮이지 않는다 */
const ahead=(t,n)=>t.box?Math.max(...t.box.map(p=>dot3(n,p))):dot3(n,t.at)+(t.w2?t.w2*Math.sqrt(Math.max(0,1-dot3(n,t.up)**2)):0);
function box3(b){const q=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const t of b.items)for(const p of itemPts(t))for(let k=0;k<3;k++){if(p[k]<q[2*k])q[2*k]=p[k];if(p[k]>q[2*k+1])q[2*k+1]=p[k];}b.bb=q;return b;}
/* 면을 평면 n·p=d 로 자른다 → [뒤, 앞]. 잘린 자리는 모서리로 그리지 않는다 */
function split(t,n,d){const D=t.p.map(p=>dot3(n,p)-d);if(t.k!=='f'){const[a,b]=t.p,m=D[0]/(D[0]-D[1]),c=add3(a,mul3(sub3(b,a),m)),x=Object.assign({},t,{p:[a,c]}),y=Object.assign({},t,{p:[c,b]});return D[0]<0?[x,y]:[y,x];}
 const m=t.p.length,E=t.e===true?t.p.map(()=>true):t.e,X=t.x||[],A=[],Ae=[],Ax=[],B=[],Be=[],Bx=[];for(let i=0;i<m;i++){const j=(i+1)%m,p=t.p[i],q=t.p[j],a=D[i],b=D[j],e=E?E[i]:false,sa=a<-TOL?-1:a>TOL?1:0,sb=b<-TOL?-1:b>TOL?1:0;
  if(sa<=0){A.push(p);Ae.push(sa===0&&sb>0?false:e);Ax.push(sa===0&&sb>0||!!X[i]);}if(sa>=0){B.push(p);Be.push(sa===0&&sb<0?false:e);Bx.push(sa===0&&sb<0||!!X[i]);}
  if(sa*sb<0){const c=add3(p,mul3(sub3(q,p),a/(a-b)));if(sa<0){A.push(c);Ae.push(false);Ax.push(true);B.push(c);Be.push(e);Bx.push(!!X[i]);}else{B.push(c);Be.push(false);Bx.push(true);A.push(c);Ae.push(e);Ax.push(!!X[i]);}}}
 const mk=(p,e,x)=>p.length>2?Object.assign({},t,{p,e,x,whole:false}):null;return[mk(A,Ae,Ax),mk(B,Be,Bx)];}
function sortBodies(all){const out=[],AXN=[[1,0,0],[0,1,0],[0,0,1]];let budget=0;
 const emit=b=>{if(b.convex||b.items.length<2)out.push(...b.items.map(t=>[b.part,t]));else polyBSP(b.items.map(t=>[b.part,t]));};
 const cutBody=(b,ax,v)=>{const lo=[],hi=[],n=AXN[ax];for(const t of b.items){if(t.k==='u'){(ahead(t,n)<v?lo:hi).push(t);continue;}let mn=1e9,mx=-1e9;for(const p of t.p){if(p[ax]<mn)mn=p[ax];if(p[ax]>mx)mx=p[ax];}if(mx<=v+TOL&&!(mn>=v-TOL))lo.push(t);else if(mn>=v-TOL)hi.push(t);else{const[a,c]=split(t,n,v);a&&lo.push(a);c&&hi.push(c);}}
  return[lo,hi].map(it=>it.length?box3({part:b.part,convex:b.convex,items:it}):null);};
 const solid=(L,deep)=>{if(!L.length)return;if(L.length===1)return emit(L[0]);
  const n=L.length,step=Math.max(1,Math.floor(n/26));let best=null;
  for(let i=0;i<n;i+=step){/* 선이 지나는 자리를 그대로 자르면 이웃 면의 이음 테두리가 가는 선을 덮는다. 선의 폭만큼 비켜 자른다 */const q=L[i].bb,l=L[i].items,gap=l.length===1&&l[0].k==='l'?l[0].w*.58+.55:0;for(let k=0;k<6;k++){const ax=k>>1,v=q[k]+(k&1?gap:-gap);let f=0,b=0,s=0;for(let j=0;j<n;j++){const w=L[j].bb,lo=w[2*ax],hi=w[2*ax+1];if(lo>=v-TOL)f++;else if(hi<=v+TOL)b++;else if(L[j].items.length===1&&L[j].items[0].k==='u'){ahead(L[j].items[0],AXN[ax])<v?b++:f++;s+=.02;}else s++;}
    if(!f||!b)continue;const cost=s*6+Math.abs(f-b)*.35;if(!best||cost<best[0])best=[cost,ax,v,s];}}
  if(best&&best[3]<n*.5||best&&deep<60&&best[3]<n-1){const[,ax,v]=best,lo=[],hi=[];for(const b of L){const w=b.bb;if(w[2*ax]>=v-TOL)hi.push(b);else if(w[2*ax+1]<=v+TOL)lo.push(b);else if(b.items.length===1&&b.items[0].k==='u')(ahead(b.items[0],AXN[ax])<v?lo:hi).push(b);else{const[a,c]=cutBody(b,ax,v);a&&lo.push(a);c&&hi.push(c);}}
   if(lo.length&&hi.length&&(lo.length<n||hi.length<n)&&++budget<60000){solid(lo,deep+1);solid(hi,deep+1);return;}}
  polyBSP(L.flatMap(b=>b.items.map(t=>[b.part,t])));};
 /* 평면으로 나뉘지 않는 덩어리들은 면 하나하나로 */
 const depth=t=>{const p=t.k==='u'?[t.at]:t.p;return p.reduce((s,q)=>s+q[0]+q[1]+q[2],0)/p.length;};
 function polyBSP(I){const stackL=[[I,0]];const rec=(L,deep)=>{if(L.length<2){out.push(...L);return;}const F=L.filter(t=>t[1].k==='f');if(!F.length||deep>400){out.push(...L.slice().sort((a,b)=>depth(a[1])-depth(b[1])));return;}
   const st=Math.max(1,Math.floor(F.length/14));let best=null;for(let i=0;i<F.length;i+=st){const f=F[i][1],n=f.n,d=dot3(n,f.p[0]);let a=0,b=0,s=0;for(const[,t]of L){let mn=1e9,mx=-1e9;if(t.k==='u')mn=mx=ahead(t,n)-d;else for(const p of t.p){const v=dot3(n,p)-d;if(v<mn)mn=v;if(v>mx)mx=v;}if(mx<=TOL)b++;else if(mn>=-TOL)a++;else s++;}const cost=s*5+Math.abs(a-b)*.3;if(!best||cost<best[0])best=[cost,n,d,a,b,s];}
   const[,n,d]=best,lo=[],on=[],hi=[];for(const x of L){const t=x[1];if(t.k==='u'){(ahead(t,n)<d?lo:hi).push(x);continue;}let mn=1e9,mx=-1e9;for(const p of t.p){const v=dot3(n,p)-d;if(v<mn)mn=v;if(v>mx)mx=v;}if(mn>=-TOL&&mx<=TOL)on.push(x);else if(mx<=TOL)lo.push(x);else if(mn>=-TOL)hi.push(x);else{const[a,c]=split(t,n,d);a&&lo.push([x[0],a]);c&&hi.push([x[0],c]);}}
   /* 뒤를 보는 면은 이미 버렸으므로 법선은 늘 보는 쪽을 향한다 */
   rec(lo,deep+1);out.push(...on);rec(hi,deep+1);};rec(stackL[0][0],0);}
 solid(all,0);return out;}

/* 순서대로 늘어놓은 면을 부품별 조각으로 묶는다. 화면에서 겹치지 않으면 앞 조각에 합친다 */
function fragments(list){const NX=150,all=[],bbx=t=>{const q=[1e9,-1e9,1e9,-1e9];for(const p of itemPts(t)){const s=PP(p);if(s[0]<q[0])q[0]=s[0];if(s[0]>q[1])q[1]=s[0];if(s[1]<q[2])q[2]=s[1];if(s[1]>q[3])q[3]=s[1];}return q;};
 const X=[1e9,-1e9,1e9,-1e9],bb=list.map(([,t])=>{const q=bbx(t);if(q[0]<X[0])X[0]=q[0];if(q[1]>X[1])X[1]=q[1];if(q[2]<X[2])X[2]=q[2];if(q[3]>X[3])X[3]=q[3];return q;}),cell=Math.max(X[1]-X[0],X[3]-X[2],1)/NX,W=Math.ceil((NX+2)/32);
 list.forEach(([part,t],i)=>{const q=bb[i],x0=Math.floor((q[0]-X[0]-.4)/cell),x1=Math.floor((q[1]-X[0]+.4)/cell),y0=Math.max(0,Math.floor((q[2]-X[2]-.4)/cell)),y1=Math.min(NX+1,Math.floor((q[3]-X[2]+.4)/cell)),hit=f=>{for(let y=y0;y<=y1;y++)for(let x=Math.max(0,x0);x<=x1;x++)if(f.m[y*W+(x>>5)]>>>(x&31)&1)return true;return false;};
  let at=null;for(let k=all.length-1;k>=0&&k>all.length-400;k--){const f=all[k];if(f.part===part){at=f;break;}if(hit(f))break;}if(!at){at={part,items:[],m:new Uint32Array(W*(NX+2)),ar:0};all.push(at);}
  at.items.push(t);at.ar+=(q[1]-q[0])*(q[3]-q[2]);for(let y=y0;y<=y1;y++)for(let x=Math.max(0,x0);x<=x1;x++)at.m[y*W+(x>>5)]|=1<<(x&31);});return all;}
const fmt=p=>p[0].toFixed(1)+' '+p[1].toFixed(1);
/* 같은 평면에 있는 같은 색 조각은 한 길로 합친다. 사이에 겹치는 것이 있으면 합치지 않는다 */
const shapeOf=t=>t.k==='u'?hull(itemPts(t).map(PP)):t.p.map(PP);
/* 두 볼록 도형이 화면에서 정말 겹치나 */
const hits=(A,B)=>{for(const[P0,Q0]of[[A,B],[B,A]])for(let i=0;i<P0.length;i++){const a=P0[i],b=P0[(i+1)%P0.length],x=b[1]-a[1],y=a[0]-b[0],L=Math.hypot(x,y);if(L<1e-6)continue;let p0=1e9,p1=-1e9,q0=1e9,q1=-1e9;for(const p of P0){const d=(p[0]*x+p[1]*y)/L;if(d<p0)p0=d;if(d>p1)p1=d;}for(const p of Q0){const d=(p[0]*x+p[1]*y)/L;if(d<q0)q0=d;if(d>q1)q1=d;}if(p1<=q0+.05||q1<=p0+.05)return false;}return true;};
function gather(items){const G=[],bx=t=>{const q=[1e9,-1e9,1e9,-1e9];for(const p of itemPts(t)){const s=PP(p);if(s[0]<q[0])q[0]=s[0];if(s[0]>q[1])q[1]=s[0];if(s[1]<q[2])q[2]=s[1];if(s[1]>q[3])q[3]=s[1];}return q;},ovl=(a,b)=>a[0]<b[1]-.05&&b[0]<a[1]-.05&&a[2]<b[3]-.05&&b[2]<a[3]-.05;
 for(const t of items){const q=bx(t),key=t.k==='f'&&t.g?'g'+t.gid:t.k==='f'?'f'+t.n.map(v=>v.toFixed(3)).join()+dot3(t.n,t.p[0]).toFixed(1)+t.c+(t.a==null?'':t.a):t.k==='l'?'l'+t.c+t.w+t.op:t.k==='w'?'w'+t.c+t.w:t.key||null;let at=null;const S=shapeOf(t);if(key)for(let k=G.length-1;k>=0&&k>G.length-600;k--){const f=G[k];if(f.key===key){at=f;break;}if(ovl(f.bb,q)&&f.bs.some((b,i)=>ovl(b,q)&&hits(f.ps[i],S)))break;}
  if(at){at.items.push(t);at.bs.push(q);at.ps.push(S);at.bb=[Math.min(at.bb[0],q[0]),Math.max(at.bb[1],q[1]),Math.min(at.bb[2],q[2]),Math.max(at.bb[3],q[3])];}else G.push({key,items:[t],bs:[q],ps:[S],bb:q});}
 return G;}
function paintItems(g,items){for(const G of gather(items)){const t=G.items[0];
  if(t.k==='f'){const all=G.items,one=all.length===1,plain=e=>e===true||Array.isArray(e)&&e.every(v=>v===true),E=one&&t.whole&&plain(t.e),D=()=>all.map(t=>'M'+t.p.map(p=>fmt(PP(p))).join('L')+'Z').join(''),F=t.g?grain(t,t.c):t.c,a={fill:F,'stroke-linejoin':'round',class:'ln'};if(E){a.stroke=t.ec||INK;a['stroke-opacity']=t.eo==null?.42:t.eo;a['stroke-width']=t.ew||.5;}else{a.stroke=F;a['stroke-width']=t.whole||t.fl?.45:.9;if(!t.whole)a.class='ln sm';}if(t.a!=null){a['fill-opacity']=t.a;a.class='ln xo';if(!E)a['stroke-opacity']=0;}
   if(one)el('polygon',Object.assign({points:pt(t.p.map(PP))},a),g);else el('path',Object.assign({d:D()},a),g);
   /* 얹은 무늬가 잘린 자리: 바탕 면은 .9 로 넓혀 덮는데 무늬는 .45 라 바탕색 실금이 남는다. 잘린 변을 제 옆변의 방향으로 조금 늘려 덮는다 */
   if(t.fl&&!t.whole&&t.a==null){const far=(a,b)=>{const v=sub3(a,b);return add3(a,mul3(v,.85/(Math.hypot(...v)||1)));},s=all.flatMap(({p:Q,x})=>(x||[]).map((v,k)=>{const m=Q.length,a=Q[k],b=Q[(k+1)%m];return v?'M'+[a,far(a,Q[(k+m-1)%m]),far(b,Q[(k+2)%m]),b].map(q=>fmt(PP(q))).join('L')+'Z':'';})).join('');if(s)el('path',{d:s,fill:F},g);}
   /* 모서리: true 안쪽 · 's' 바깥 윤곽 · 'h' 앞쪽 윗모서리의 흰 선 */
   if(!E){const d={i:[],s:[],h:[]};for(const t of all){if(!t.e)continue;const q=t.p.map(PP);q.forEach((p,k)=>{const v=t.e===true?true:t.e[k];if(v)d[v===true?'i':v].push('M'+fmt(p)+'L'+fmt(q[(k+1)%q.length]));});}
    [['i',t.ec||INK,t.eo==null?.42:t.eo,t.ew||.5],['s',t.ec||INK,t.eo==null?.62:t.eo,t.ew||.7],['h','#fff',.5,.8]].forEach(([k,c,o,w])=>{if(d[k].length)el('path',{d:d[k].join(''),fill:'none',stroke:c,'stroke-opacity':o,'stroke-width':w,'stroke-linecap':k==='h'?'round':t.fl&&!t.whole?'square':'butt',class:'ln'},g);});}}
  else if(t.k==='l')el('path',{d:G.items.map(t=>'M'+fmt(PP(t.p[0]))+'L'+fmt(PP(t.p[1]))).join(''),fill:'none',stroke:t.c,'stroke-width':t.w,'stroke-opacity':t.op,class:'ln'},g);
  else if(t.k==='w'){const eq=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<.05,L=G.items.map(t=>t.p.slice());for(let m=true;m;){m=false;for(let i=0;i<L.length&&!m;i++)for(let j=0;j<L.length&&!m;j++){if(i===j)continue;const a=L[i],b=L[j];if(eq(a[a.length-1],b[0])){L[i]=a.concat(b.slice(1));L.splice(j,1);m=true;}else if(j>i&&eq(a[a.length-1],b[b.length-1])){L[i]=a.concat(b.slice(0,-1).reverse());L.splice(j,1);m=true;}else if(j>i&&eq(a[0],b[0])){L[i]=b.slice(1).reverse().concat(a);L.splice(j,1);m=true;}}}
   const D=(dy)=>L.map(r=>'M'+r.map(p=>{const q=PP(p);return fmt(dy?[q[0]-dy*.7,q[1]-dy]:q);}).join('L')).join(''),s=(c,w,op,dy,cap)=>el('path',{d:D(dy),fill:'none',stroke:c,'stroke-width':w.toFixed(2),'stroke-linejoin':'round','stroke-linecap':cap||'round','stroke-opacity':op},g);s(INK,t.w+.8,.55,0,'butt');s(lit(t.c,[.5,.6,.1]),t.w,1);if(t.w>1.2)s(lit(t.c,[0,.3,.95]),t.w*.4,.85,t.w*.16);}
  else if(t.group)t.group(g,G.items);
  else if(t.pin){const[a,b,s,c]=t.pin,A=a.map(PP);el('polygon',{points:pt(hull(A.concat(b.map(PP)))),fill:s,stroke:INK,'stroke-opacity':.42,'stroke-width':.4,class:'ln'},g);el('polygon',{points:pt(A),fill:c,stroke:INK,'stroke-opacity':.3,'stroke-width':.3,class:'ln'},g);}
  else t.draw(g);}}

/* ── 층과 부품 ── */
const LAYERS=PAGE.layers.map(L=>({name:L.name,tip:L.tip,ex:L.ex,gs:[],subs:L.parts.map(p=>({name:p.name,spec:p.spec,sw:p.c,frags:[]}))}));
const partOf={};LAYERS.forEach((L,li)=>L.subs.forEach((s,si)=>{if(partOf[s.name])throw Error('부품 이름이 겹칩니다: '+s.name);partOf[s.name]={L,s,li,si};}));
const DETAIL={},BOD={ex:[],asm:[]},drawnP={};let ground=null,aside=null,dual=false;
/* 부품 그리기: part(이름, b=>{…}) 두 모습이 같을 때 · part(이름,{asm:b=>…, ex:b=>…}) 조립(실제 비율)과 분해(두께 과장)가 다를 때 */
const part=(name,f)=>{const q=partOf[name];if(!q)throw Error('page.mjs 에 없는 부품입니다: '+name);drawnP[name]=1;const two=typeof f!=='function';if(two)dual=true;[['ex',two?f.ex:f],['asm',two?f.asm:f]].forEach(([k,fn])=>{if(fn)fn(builder(BOD[k],q));});};
const detail=(key,f)=>{if(!PAGE.detail[key])throw Error('page.mjs 에 없는 상세도입니다: '+key);DETAIL[key]=f;};
/* 상세도 도우미의 색 */
const DC={cu:'#c2702b',sol:'#b8bcc4',si:'#9aa0ad',ox:'#dde2ea',abf:'#b08146',gl:'#efe7c8',rs:'#c9b16a',sr:'#2f6a45',ni:'#8a8e96',au:'#e3b23c',emc:'#2a2a2f',muf:'#45454c',uf:'#c9963e',ta:'#5d6270',diel:'#e4e8ef',steel:'#b4bac2',steelD:'#8e959e',alu:'#cfd3d8',ins:'#e9ddb6',rub:'#3f4146',cer:'#e2dccb',hot:'#e0341b',cool:'#4f86c4',water:'#8db4d8',air:'#fafafa',gas:'#dbe7f2',oil:'#e3c77d',conc:'#dad7d0',fet:'#c8cfdc',fin:'#6b7da8',gate:'#4b5060',cap:'#8a6fd1',die:'#a7a2c2',adh:'#d8c88e',ele:'#cfe1f3',pe:'#f1f2f5',gr:'#3b3b40',ts:'#e6c85a'};
const shade=(h,k)=>{if(h[0]!=='#')return h;const n=parseInt(h.slice(1),16),f=c=>Math.max(0,Math.min(255,Math.round(c*k)));return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';};
const grid=(x0,x1,dx,y0,y1,dy)=>{const a=[];for(let x=x0;x<=x1+.01;x+=dx)for(let y=y0;y<=y1+.01;y+=dy)a.push([x,y]);return a.sort((p,q)=>(p[0]+p[1])-(q[0]+q[1]));},range=(n,f)=>Array.from({length:n},(_,i)=>f?f(i):i),rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* 상세도: L면(y=D, 가로 u=x)이 자른 면이다. A.call(점, 이름, 설명)로 번호를 단다 */
const LF=(A,u0,u1,z0,z1,f,o)=>A.rect('L',u0,u1,z0,z1,f,o),RF=(A,u0,u1,z0,z1,f,o)=>A.rect('R',u0,u1,z0,z1,f,o),LP=(A,p,f,o)=>A.poly(p.map(q=>A.F('L',q[0],q[1])),f,o),RPf=(A,p,f,o)=>A.poly(p.map(q=>A.F('R',q[0],q[1])),f,o),ringP=(cx,cz,r,n)=>range(n||40,i=>{const a=i/(n||40)*2*Math.PI;return[cx+r*Math.cos(a),cz+r*Math.sin(a)];});
/* 앞면 도형에 뒤로 d 만큼 두께를 준 덩어리 */
/* 앞면 도형을 따라 늘인 면들을 뒤에 있는 것부터 늘어놓는다. x-z 가 같은 두 점은 화면에서 겹치고, 그때 x+z 가 큰 쪽이 앞이다. 접힌 띠에서 뒤의 면이 앞으로 나오지 않게 한다 */
function backFirst(F){const U=p=>p[0]-p[1],S=([a,b],u)=>{const k=(U(a)-u)/(U(a)-U(b));return a[0]+a[1]+(b[0]+b[1]-a[0]-a[1])*k;},behind=(s,t)=>{const l=Math.max(U(s[1]),U(t[1])),h=Math.min(U(s[0]),U(t[0]));return h-l<.01||S(s,(l+h)/2)<=S(t,(l+h)/2)+.001;},out=[],L=F.slice();while(L.length){const k=L.findIndex(s=>L.every(t=>t===s||behind(s,t)));out.push(L.splice(Math.max(0,k),1)[0]);}return out;}
function ext(A,p,d,fill,o){const D=A.D,n=p.length;let ar=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1];}const q=ar<0?p.slice().reverse():p;
 backFirst(q.map((a,i)=>[a,q[(i+1)%n]]).filter(([a,b])=>(b[1]-a[1])-(b[0]-a[0])>.01).sort((s,t)=>(s[0][0]+s[1][0]-s[0][1]-s[1][1])-(t[0][0]+t[1][0]-t[0][1]-t[1][1]))).forEach(([a,b])=>{const nx=b[1]-a[1],nz=-(b[0]-a[0]),L=Math.hypot(nx,nz)||1,i=q.indexOf(a),dir=j=>{const s=q[(j+n)%n],t=q[(j+n+1)%n],l=Math.hypot(t[0]-s[0],t[1]-s[1])||1;return[(t[0]-s[0])/l,(t[1]-s[1])/l];},u=dir(i),bend=j=>{const v=dir(j);return u[0]*v[0]+u[1]*v[1]<.82;},soft=!bend(i-1)||!bend(i+1),c=shade(fill,soft?.76+.32*Math.max(0,Math.min(1,.5+(nz-nx)/L*.6)):nz>nx?1.08:.76);A.poly([A.Q(a[0],D,a[1]),A.Q(b[0],D,b[1]),A.Q(b[0],D-d,b[1]),A.Q(a[0],D-d,a[1])],c,soft?{stroke:c,'stroke-width':.6}:undefined);
  /* 부드럽게 이어져 선을 뺀 면도 뒤 모서리와, 이웃 면이 안 보이는 모서리는 바깥 윤곽이다 */
  if(soft){const vis=j=>{const s=q[(j+n)%n],t=q[(j+n+1)%n];return t[1]-s[1]-t[0]+s[0]>.01;},ln=(s,t)=>A.poly([s,t],'none');ln(A.Q(a[0],D-d,a[1]),A.Q(b[0],D-d,b[1]));if(bend(i-1)||!vis(i-1))ln(A.Q(a[0],D,a[1]),A.Q(a[0],D-d,a[1]));if(bend(i+1)||!vis(i+1))ln(A.Q(b[0],D,b[1]),A.Q(b[0],D-d,b[1]));}});
 A.poly(q.map(a=>A.F('L',a[0],a[1])),fill,o);
 /* 위로 향한 앞 모서리에 밝은 선 */
 const run=[];q.map((a,i)=>[a,q[(i+1)%n]]).forEach(([a,b])=>{if(!(a[0]-b[0]>.2&&Math.abs(b[1]-a[1])<(a[0]-b[0])*.6))return;const r=run[run.length-1];if(r&&r[r.length-1]===a)r.push(b);else run.push([a,b]);});
 run.filter(r=>r[0][0]-r[r.length-1][0]>2).forEach(r=>{const e=r.map(a=>A.F('L',a[0],a[1]));A.poly(e.concat(e.slice(1,-1).reverse()),'none',{stroke:'#fff','stroke-opacity':.55,'stroke-width':.8});});}
/* 화살표: 대도 촉처럼 그림과 함께 커지고 작아진다(화면에 굵기를 붙박아 두면 좁은 화면에서 촉이 대에 묻힌다). 대는 촉의 허리에서 멈춘다 */
const arrowP=(A,q,col,w)=>{w=(w||2.2)*.9;const n=q.length,a=q[n-2],b=q[n-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]),r=Math.max(6,3.4*w),k=Math.min(r*.7,L*.8),s=q.slice(0,-1).concat([[b[0]-k*Math.cos(t),b[1]-k*Math.sin(t)]]);A.poly(s.concat(s.slice(1,-1).reverse()),'none',{stroke:col,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none',style:'vector-effect:none'});A.poly([b,[b[0]-r*Math.cos(t-.48),b[1]-r*Math.sin(t-.48)],[b[0]-r*Math.cos(t+.48),b[1]-r*Math.sin(t+.48)]],col,{stroke:'none'});};
/* arrow 는 왼쪽 앞면 위, arrowP 는 화면에 옮긴 점(A.Q, A.F 의 값)을 받아 어느 방향으로든 그린다 */
const arrow=(A,p,col,w)=>arrowP(A,p.map(a=>A.F('L',a[0],a[1])),col,w);
/* x 방향으로 누운 원통, 위에서 본 원, 단면을 x 로 늘인 기둥 */
function dcylx(A,x0,x1,y,z,r,fill){const R=x=>ringP(0,0,1,32).map(([c,s])=>A.Q(x,y+r*c,z+r*s)),h=hull(R(x0).concat(R(x1)));A.poly(h,shade(fill,.86));A.poly(h,'url(#gC)',{stroke:'none'});A.poly(R(x1),shade(fill,1.08));}
function dprism(A,prof,x0,x1,fill){const n=prof.length;for(let i=0;i<n;i++){const p=prof[i],q=prof[(i+1)%n],ny=q[1]-p[1],nz=-(q[0]-p[0]);if(ny+nz<=0)continue;A.poly([A.Q(x0,p[0],p[1]),A.Q(x1,p[0],p[1]),A.Q(x1,q[0],q[1]),A.Q(x0,q[0],q[1])],shade(fill,nz>ny?1.04:.8));}A.poly(prof.map(p=>A.Q(x1,p[0],p[1])),shade(fill,.92));}
PAGE.draw({part,detail,MAT,CUT,DC,P,PP,lit,shade,grid,range,rng,ringUV,bend,hull,RD,LF,RF,LP,RPf,ringP,ext,backFirst,arrow,arrowP,dcylx,dprism,el,ground:(...a)=>{(ground||(ground=[])).push(a);},aside:(o,f)=>{aside={...o,f};}});
for(const n in partOf)if(!drawnP[n])throw Error('그리지 않은 부품입니다: '+n);
for(const k in PAGE.detail)if(!DETAIL[k])throw Error('그리지 않은 상세도입니다: '+k);

/* 조각을 화면에 올린다. 부품마다 가장 큰 조각이 대표(s.g)이고 나머지는 그 모양을 따라 한다 */
const ORDER={ex:[],asm:[]};
/* 바닥 그림자. 부른 만큼 모두 그리되, 같은 흐림끼리 한 묶음으로 흐린다: 작은 그림자도 가장자리가 곧게 잘리지 않고, 겹친 자리가 두 번 어두워지지 않는다. 끝에 'air' 를 주면 매단 물건처럼 넓고 옅은 그림자만 그린다 */
if(ground){const g=el('g',{id:'gnd','pointer-events':'none'},stack),df=svg.querySelector('defs'),w={shC:[11,.2,'#151a22'],shA:[6,.34,'#151a22'],shB:[1.6,.5,'#0e1218']},q={shC:[],shA:[],shB:[]};
 for(const[a,b,c,d,z,o]of ground){const f=(u,v,s,t)=>[P(u,s,z),P(v,s,z),P(v,t,z),P(u,t,z)];if(o==='air')q.shC.push(f(a,b,c,d));else{q.shA.push(f(a+6,b+10,c+8,d+13));q.shB.push(f(a+1,b+3,c+1,d+4));}}
 for(const id in w){const[r,op,fill]=w[id],p=q[id].flat();if(!p.length)continue;const xs=p.map(t=>t[0]),ys=p.map(t=>t[1]),x=Math.min(...xs)-3*r,y=Math.min(...ys)-3*r;el('feGaussianBlur',{stdDeviation:r},el('filter',{id,filterUnits:'userSpaceOnUse',x,y,width:Math.max(...xs)+3*r-x,height:Math.max(...ys)+3*r-y},df));const G=el('g',{opacity:op,filter:'url(#'+id+')'},g);q[id].forEach(t=>el('polygon',{points:pt(t),fill},G));}}
/* 곁그림: 본 그림 옆 빈자리에 두는 작은 전체 모습. 부품이 아니라 층 목록에 없고, 늘 맨 뒤에 놓인다. 누르면 o.part 를 고르고 상세도 o.d 를 연다. o.ex 는 분해했을 때 옮길 화면 거리, o.text 는 [가로, 세로, 글, 꼴] */
let asideG=null;if(aside){const B=[],q=partOf[aside.part];if(!q)throw Error('page.mjs 에 없는 부품입니다: '+aside.part);if(!DETAIL[aside.d])throw Error('그리지 않은 상세도입니다: '+aside.d);asideG=el('g',{id:'aside'},stack);aside.f(builder(B,q));fragments(sortBodies(B)).forEach(f=>paintItems(asideG,f.items));(aside.text||[]).forEach(([x,y,t,k],i,a)=>{el('text',{x,y,dy:((i-a.length+1)*1.22).toFixed(2)+'em',class:k||''},asideG).textContent=t;});
 asideG.addEventListener('mouseenter',()=>tip(aside.name,aside.spec));asideG.addEventListener('mouseleave',()=>resetTip());asideG.addEventListener('click',e=>{e.stopPropagation();select(0,-2);});}
const SEQ=[];
(dual?['ex','asm']:['ex']).forEach(k=>{const F=fragments(sortBodies(BOD[k]));F.forEach((f,i)=>{const{L,s,li,si}=f.part,w=el('g',{class:'layer'+(dual?k==='ex'?' o-ex':' o-asm':'')},stack),g=el('g',{class:'sub'},w);paintItems(g,f.items);L.gs.push(w);s.frags.push(g);f.g=g;f.w=w;g.addEventListener('mouseenter',()=>{tip(s.name,s.spec);hoverBox(s.g,s.name);});g.addEventListener('mouseleave',()=>{resetTip();hoverBox(null);});g.addEventListener('click',e=>{e.stopPropagation();select(li+1,state.sel===li+1?si:-1);});SEQ.push({w,li,i:SEQ.length,k});});
 F.slice().sort((a,b)=>b.ar-a.ar).forEach(f=>{const s=f.part.s;if(!s.g){s.g=f.g;}});});
LAYERS.forEach(L=>L.subs.forEach(s=>{if(!s.g){s.g=el('g',{class:'sub'},el('g',{class:'layer'},stack));s.frags.push(s.g);}s.g.frags=s.frags;s.frags.forEach(g=>g.main=s.g);const rest=s.frags.filter(g=>g!==s.g);if(rest.length&&globalThis.MutationObserver)new MutationObserver(()=>rest.forEach(g=>{g.setAttribute('class',s.g.getAttribute('class'));g.style.cssText=s.g.style.cssText;})).observe(s.g,{attributes:true,attributeFilter:['class','style']});s.more=rest.map(g=>[g]);}));
/* 분해한 모습은 층 순서로, 조립한 모습은 계산한 앞뒤 순서로 놓는다 */
const LAY=LAYERS.map(()=>el('g',{class:'lay'}));let arranged='asm';const arrange=m=>{if(m===arranged)return;arranged=m;if(m==='ex'){SEQ.slice().sort((a,b)=>a.li-b.li||a.i-b.i).forEach(q=>LAY[q.li].appendChild(q.w));LAY.forEach(g=>stack.appendChild(g));svg.classList.add('lyr');}else{svg.classList.remove('lyr');SEQ.forEach(q=>stack.appendChild(q.w));LAY.forEach(g=>g.remove());}};
const FR={n:SEQ.length};

/* ── 상태와 배치 ── */
const state={ex:false,sel:0,sub:-1,zoom:1};
const GAP=PAGE.gap||48,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tn=document.getElementById('tn'),ts=document.getElementById('ts');if(matchMedia('(hover:none)').matches)ts.textContent='누르면 그 층이, 한 번 더 누르면 단면 상세도가 열립니다.';const TN0=tn.textContent,TS0=ts.textContent;
function tip(a,b){tn.textContent=a;ts.textContent=b;}
function resetTip(){if(state.sel){const L=LAYERS[state.sel-1];if(state.sub>=0){const s=L.subs[state.sub];tip(s.name,s.spec);}else tip(L.name,L.tip);}else tip(TN0,TS0);}
const exv=li=>LAYERS[li].ex||[0,0,li*GAP];
/* 그림 범위: 부품이 놓이는 자리에서 계산한다. 세로로 긴 틀(600:760)에 맞춘다 */
const EXT={};for(const k of ['ex','asm']){const B=dual?BOD[k]:BOD.ex,q=[1e9,-1e9,1e9,-1e9];for(const b of B)for(const t of b.items)for(const p of itemPts(t)){const v=k==='ex'?exv(b.part.li):[0,0,0],s=P(p[0]+v[0],p[1]+v[1],p[2]+v[2]);if(s[0]<q[0])q[0]=s[0];if(s[0]>q[1])q[1]=s[0];if(s[1]<q[2])q[2]=s[1];if(s[1]>q[3])q[3]=s[1];}EXT[k]=q;}
const viewOf=k=>{if(PAGE.view&&PAGE.view[k])return PAGE.view[k].join(' ');const q=EXT[k],m=k==='ex'?22:30,w=Math.max(260,q[1]-q[0]+2*m,(q[3]-q[2]+2*m)*600/760),h=Math.max(q[3]-q[2]+2*m,w*760/600);return[(q[0]+q[1]-w)/2,(q[2]+q[3]-h)/2,w,h].map(v=>v.toFixed(1)).join(' ');};
let first=true;
/* 움직임의 상태. 탐험 화면이 layout 을 바꿔 끼워도 남아 있게 따로 둔다 */
const MV={};
function layout(){
 /* 조각은 곧바로 끝자리에 놓고, 층 묶음을 옛 자리에서 끝자리로 옮긴다. 조각 수천 개를 저마다 움직이면 끊기고 앞뒤가 틀린다 */
 const go=!still&&!first&&MV.ex!==state.ex,at=LAYERS.map((_,li)=>{const v=state.ex?exv(li):[0,0,0];return[(v[0]-v[1])*C,(v[0]+v[1])*S-v[2]];});
 if(go||MV.ex!==state.ex||!MV.mv){clearTimeout(MV.o);/* 움직이는 도중에 다시 누르면 지금 있는 자리에서 잇는다 */const now=LAY.map(g=>{if(!go||!MV.mv||!globalThis.DOMMatrix)return[0,0];const m=new DOMMatrix(getComputedStyle(g).transform);return[m.e,m.f];});MV.mv=go;arrange(state.ex||go?'ex':'asm');LAY.forEach((g,li)=>{g.style.transition=go?'none':'';g.style.transform=go?'translate('+(MV.at[li][0]-at[li][0]+now[li][0]).toFixed(1)+'px,'+(MV.at[li][1]-at[li][1]+now[li][1]).toFixed(1)+'px)':'';});}
 LAYERS.forEach((L,li)=>{const tr='translate('+at[li][0].toFixed(1)+'px,'+at[li][1].toFixed(1)+'px)';L.subs.forEach(s=>s.frags.forEach(g=>g.style.transform=tr));L.gs.forEach(w=>w.classList.toggle('on',state.sel===li+1));LAY[li].classList.toggle('on',state.sel===li+1);});
 if(go){stack.getBoundingClientRect();LAY.forEach(g=>{g.style.transition='';g.style.transform='';});MV.o=setTimeout(()=>{MV.mv=false;if(!state.ex)arrange('asm');},600);}
 MV.ex=state.ex;MV.at=at;if(asideG)asideG.style.transform=state.ex&&aside.ex?'translate('+aside.ex.map(v=>v+'px').join(',')+')':'';
 svg.classList.toggle('col',!state.ex);svg.setAttribute('viewBox',viewOf(state.ex?'ex':'asm'));
 svg.classList.toggle('dim',state.sel>0);svg.classList.toggle('asm',!state.ex);{const g=document.getElementById('gnd');if(g&&g.style)g.style.opacity=state.ex||state.sel?0:1;}
 document.getElementById('bEx').classList.toggle('on',state.ex);document.getElementById('bCo').classList.toggle('on',!state.ex);
 document.getElementById('bAll').classList.toggle('on',state.sel===0);
 document.getElementById('tEx').textContent=state.ex?'조립하기':'분해하기';
 {const a=document.getElementById('shV'),b=document.getElementById('shS');if(a)a.textContent=state.ex?'등각 · 분해':'등각 · 조립';if(b)b.textContent=[].concat(PAGE.scale)[state.ex&&Array.isArray(PAGE.scale)?1:0].replace(/1칸\s*=\s*[^·]+(·\s*|$)/,'').replace(/[\s·]+$/,'');svg.setAttribute('aria-label',PAGE.title+(state.ex?' 층별 분해 그림':' 조립 그림')+(state.sel?', '+LAYERS[state.sel-1].name+' 강조':''));}
 resetTip();renderTree();showPanel();renderDetail();first=false;
 selBox(null);clearTimeout(layout.t);layout.t=setTimeout(drawSel,760);
}
function select(n,si){if(n!==state.sel){const v=document.querySelector('.right');if(v)v.scrollTop=0;}state.sel=n;state.sub=n||si===-2?si:-1;layout();if(state.zoom>1)pivot();}

/* selection overlay */
function svgRect(node){if(node.gs)return unite(node.gs.filter(w=>w.firstChild).map(w=>rect1(w.firstChild)));if(node.frags)return unite(node.frags.map(rect1));return rect1(node);}
const unite=a=>{const q=a.filter(r=>r.w>0||r.h>0);if(!q.length)return a[0]||{x:0,y:0,w:0,h:0};const x=Math.min(...q.map(r=>r.x)),y=Math.min(...q.map(r=>r.y));return{x,y,w:Math.max(...q.map(r=>r.x+r.w))-x,h:Math.max(...q.map(r=>r.y+r.h))-y};};
function rect1(node){const r=node.getBoundingClientRect(),m=svg.getScreenCTM().inverse();
 const a=new DOMPoint(r.left,r.top).matrixTransform(m),b=new DOMPoint(r.right,r.bottom).matrixTransform(m);return {x:a.x,y:a.y,w:b.x-a.x,h:b.y-a.y};}
let hov=null;
function hoverBox(node,label){if(hov){hov.remove();hov=null;}document.querySelectorAll('.row.hv').forEach(r=>r.classList.remove('hv'));
 if(!node)return;const r=svgRect(node);hov=el('g',{},ov);
 el('rect',{x:r.x-2,y:r.y-2,width:r.w+4,height:r.h+4,fill:'none',stroke:'#0d99ff','stroke-width':.6,'stroke-opacity':.45},hov);
 if(label){const t=el('text',{x:r.x+r.w+12,y:r.y+r.h/2+4,'font-size':11,'font-family':'Pretendard Variable, Pretendard, sans-serif','font-weight':600,fill:'#fff'},hov);t.textContent=label;
  const w=t.getComputedTextLength()+12;let x=r.x+r.w+8;{const vb=svg.viewBox.baseVal;if(x+w>vb.x+vb.width-4){x=Math.max(vb.x+4,r.x-8-w);}}t.setAttribute('x',x+6);
  hov.insertBefore(el('rect',{x:x,y:r.y+r.h/2-9,width:w,height:18,rx:3,fill:'#1e1e1e','fill-opacity':.78}),t);}
 const hit=[...document.querySelectorAll('.row')].find(row=>{const n=+row.dataset.n;if(!n)return false;const L=LAYERS[n-1];return (row.dataset.s!==undefined?L.subs[+row.dataset.s].g:L)===node||(row.dataset.s===undefined&&L.subs.some(s=>s.g===node)&&!(state.sel===n));});
 if(hit)hit.classList.add('hv');}
let selG=null;
function selBox(r,label){if(selG){selG.remove();selG=null;}if(!r)return;selG=el('g',{},ov);
 el('rect',{x:r.x-3,y:r.y-3,width:r.w+6,height:r.h+6,fill:'none',stroke:'#0d99ff','stroke-width':.75,'stroke-opacity':.6},selG);
 [[r.x-3,r.y-3],[r.x+r.w+3,r.y-3],[r.x-3,r.y+r.h+3],[r.x+r.w+3,r.y+r.h+3]].forEach(p=>el('rect',{x:p[0]-2,y:p[1]-2,width:4,height:4,fill:'#fff',stroke:'#0d99ff','stroke-width':.6,'stroke-opacity':.6},selG));
 const t=el('text',{x:r.x-3,y:r.y-10,'font-size':11,'font-family':'Pretendard Variable, Pretendard, sans-serif','font-weight':600,fill:'#fff'},selG);t.textContent=label;
 const w=t.getComputedTextLength()+12,vb=svg.viewBox.baseVal,x=Math.max(vb.x+4,Math.min(r.x-3,vb.x+vb.width-w-4)),y=Math.max(vb.y+4,r.y-25),bg=el('rect',{x,y,width:w,height:18,rx:3,fill:'#0d99ff','fill-opacity':.82});selG.insertBefore(bg,t);t.setAttribute('x',x+6);t.setAttribute('y',y+13);}
function drawSel(){if(!state.sel){selBox(null);return;}const L=LAYERS[state.sel-1];const node=state.sub>=0?L.subs[state.sub].g:L;selBox(svgRect(node),state.sub>=0?L.subs[state.sub].name:L.name);}

/* ── 상세도 ── 부품을 잘라 속을 보여 주는 그림과 번호 설명 */
const cv=document.getElementById('cv'),fig2=document.getElementById('fig2');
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
 A.dots=(f,u0,u1,z0,z1,n,r,fill,seed,keep)=>{const rnd=rng(seed||7);for(let i=0;i<n;i++){const u=u0+rnd()*(u1-u0),z=z0+rnd()*(z1-z0);if(keep&&!keep(u,z))continue;const p=A.F(f,u,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:(r*(.6+rnd()*.8)).toFixed(2),fill:fill},g);}};
 A.strata=(x0,x1,y0,y1,list)=>{list.forEach(s=>{const [z0,z1,f]=s;A.poly([A.Q(x0,y1,z0),A.Q(x1,y1,z0),A.Q(x1,y1,z1),A.Q(x0,y1,z1)],shade(f,.94));A.poly([A.Q(x1,y0,z0),A.Q(x1,y1,z0),A.Q(x1,y1,z1),A.Q(x1,y0,z1)],shade(f,.82));});
  const t=list[list.length-1],b=list[0];A.poly([A.Q(x0,y0,t[1]),A.Q(x1,y0,t[1]),A.Q(x1,y1,t[1]),A.Q(x0,y1,t[1])],shade(t[2],1.06));A.zmin=Math.min(A.zmin==null?1e9:A.zmin,b[0]);
  A.poly([A.Q(x0,y1,b[0]),A.Q(x1,y1,b[0]),A.Q(x1,y1,t[1]),A.Q(x0,y1,t[1])],'url(#gL)',{stroke:'none'});A.poly([A.Q(x1,y0,b[0]),A.Q(x1,y1,b[0]),A.Q(x1,y1,t[1]),A.Q(x1,y0,t[1])],'url(#gR)',{stroke:'none'});A.poly([A.Q(x0,y0,t[1]),A.Q(x1,y0,t[1]),A.Q(x1,y1,t[1]),A.Q(x0,y1,t[1])],'url(#gT)',{stroke:'none'});
  el('polyline',{points:pt([A.Q(x0,y1,t[1]),A.Q(x1,y1,t[1]),A.Q(x1,y0,t[1])]),fill:'none',stroke:'#fff','stroke-opacity':.8,'stroke-width':.9,class:'ln'},g);el('polygon',{points:pt([A.Q(x0,y0,t[1]),A.Q(x1,y0,t[1]),A.Q(x1,y0,b[0]),A.Q(x1,y1,b[0]),A.Q(x0,y1,b[0]),A.Q(x0,y1,t[1])]),class:'sil'},g);};
 A.box=(x0,x1,y0,y1,z0,z1,f)=>{A.poly([A.Q(x0,y1,z0),A.Q(x1,y1,z0),A.Q(x1,y1,z1),A.Q(x0,y1,z1)],shade(f,.94));A.poly([A.Q(x1,y0,z0),A.Q(x1,y1,z0),A.Q(x1,y1,z1),A.Q(x1,y0,z1)],shade(f,.8));A.poly([A.Q(x0,y0,z1),A.Q(x1,y0,z1),A.Q(x1,y1,z1),A.Q(x0,y1,z1)],shade(f,1.06));};
 A.cyl=(x,y,z0,z1,r,fill)=>{const side=[];for(let i=0;i<=24;i++){const a=(-45+i*7.5)*RD;side.push(A.Q(x+r*Math.cos(a),y+r*Math.sin(a),z0));}for(let i=24;i>=0;i--){const a=(-45+i*7.5)*RD;side.push(A.Q(x+r*Math.cos(a),y+r*Math.sin(a),z1));}A.poly(side,fill);A.poly(side,'url(#gC)',{stroke:'none'});A.disk(x,y,z1,r,shade(fill,1.12));};
 A.ball=(x,y,z,r,c)=>{const p=A.Q(x,y,z);el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:r,fill:ballFill(c),class:'ball'},g);};
 /* 층마다 방향을 바꿔 까는 구리 배선: 높이 z, 두께 h, i 번째 층, 간격 step, 폭 w */
 A.wires=(z,h,i,step,w,c)=>{c=c||DC.cu;const sq=(f,len)=>{for(let u=6;u<len-6;u+=step)A.rect(f,u,u+w,z,z+h,c);},st=(f,len)=>{for(let u=8;u<len-8;u+=step*4)A.rect(f,u,Math.min(u+step*3,len-8),z,z+h,c);};if(i%2){st('L',W);sq('R',D);}else{sq('L',W);st('R',D);}};
 /* 둥근 선과 관: 점(가로, 높이)을 따라 테두리, 몸, 밝은 줄을 겹쳐 그린다. 연결선, 배관, 전선에 쓴다 */
 /* 전선: 굵은 것(1.8 부터)은 부품이므로 그림과 함께 커지고 작아진다. 화면에 굵기를 붙박아 두면 좁은 화면에서 부품보다 굵어진다 */
 A.wire=(q,w,c,side)=>{const big=w>=1.8;if(big)w*=.7;[[w+(big?.9:1.1),'#23262b',.6,0],[w,c,1,0],[w*.36,shade(c,1.32),.85,w*.16]].forEach(([k,s,o,d])=>{const p=q.map(a=>{const v=A.F(side||'L',a[0],a[1]);return[v[0]-d,v[1]-d];});A.poly(p.concat(p.slice(1,-1).reverse()),'none',Object.assign({stroke:s,'stroke-width':k.toFixed(2),'stroke-opacity':o,'stroke-linecap':'round','stroke-linejoin':'round'},big?{style:'vector-effect:none'}:{}));});};
 /* 본 그림의 도구(b)로 입체를 그린다. 앞뒤 가림은 엔진이 셈한다. 좌표는 A.Q(x,y,z) 와 같다 */
 A.body=fn=>{const L=[];fn(builder(L,null));paintItems(el('g',{transform:'translate('+-OX+' '+-OY+')'},g),sortBodies(L).map(t=>t[1]));};
 A.call=(p,name,spec)=>A.co.push([p,name,spec]);
 return A;}
const DSIZE={},DNAME={},DLINK={},DKEY={},LV={};for(const k in PAGE.detail){const d=PAGE.detail[k];DSIZE[k]=d.size||[200,50];DNAME[k]=d.name;DLINK[k]=d.link||{};}
PAGE.layers.forEach(L=>{if(L.lv)LV[L.name]=L.lv;L.parts.forEach(p=>{if(p.d)DKEY[p.name]=p.d;if(p.lv)LV[p.name]=p.lv;});});
function wrap(s,n){const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).trim().length>n&&line){out.push(line);line=w;}else line=(line+' '+w).trim();});if(line)out.push(line);return out;}
const DH={list:[],i:0,sig:'',s:null};
const f2p=document.getElementById('f2p'),f2f=document.getElementById('f2f');
function renderDetail(){
 const as=aside&&!state.sel&&state.sub===-2;if(!as&&(!state.sel||state.sub<0)){cv.classList.remove('split');DH.sig='';const c=document.getElementById('ci');if(c)c.style.display='none';return;}
 const s=as?aside:LAYERS[state.sel-1].subs[state.sub],sig=state.sel+':'+state.sub;
 if(sig!==DH.sig){DH.sig=sig;DH.s=s;{const c=document.getElementById('ci');if(c)c.style.display='none';}DH.list=[as?aside.d:DKEY[s.name]||'clone'];DH.i=0;}
 {const was=cv.classList.contains('split');cv.classList.add('split');drawDetail();if(!was&&matchMedia('(max-width:1180px)').matches)setTimeout(()=>document.getElementById('frame2').scrollIntoView({behavior:'smooth',block:'nearest'}),80);}}
function goDetail(k){DH.list=DH.list.slice(0,DH.i+1);DH.list.push(k);DH.i++;drawDetail();}
/* 휴대폰 폭에서는 상세도의 번호 설명 글자가 안 읽힘 → 그림엔 번호만, 설명은 그림 아래 목록으로 */
let m2L=null;
function m2legend(){const f=document.getElementById('frame2');let L=document.getElementById('m2leg');
 if(!m2L||!m2L.length){if(L)L.style.display='none';fig2.style.height='';f.classList.remove('lg');return;}
 if(!L){L=document.createElement('ol');L.id='m2leg';f.appendChild(L);L.addEventListener('click',e=>e.stopPropagation());}
 L.innerHTML='';m2L.forEach(it=>{const li=document.createElement('li');li.innerHTML='<i></i><b></b><span></span>';
  li.querySelector('i').textContent=it.num;li.querySelector('b').textContent=it.link?it.name+' ›':it.name;li.querySelector('span').textContent=it.spec||'';
  if(it.link)li.classList.add('lk');li.tabIndex=0;li.setAttribute('role','button');const go=()=>{showInfo(it.name,it.spec,it.where);if(it.link)goDetail(it.link);};li.addEventListener('click',go);li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});L.appendChild(li);});
 L.style.display='grid';f.classList.add('lg');fig2.style.height='calc(100% - '+L.offsetHeight+'px)';document.querySelector('.cv').style.setProperty('--leg',L.offsetHeight+'px');}
function drawDetail(){
 const told=[];
 const key=DH.list[DH.i],s=DH.s,title=key==='clone'?s.name:DNAME[key];
 fig2.innerHTML='';
 const root=el('g',{},fig2);
 if(key!=='clone'){const [W,D]=DSIZE[key],body=el('g',{},root),A=kit(body,W,D);DETAIL[key](A);const links=DLINK[key]||{};
  if(A.zmin!=null){const z=A.zmin,sh=el('polygon',{points:pt([A.Q(-6,-6,z),A.Q(W+10,-6,z),A.Q(W+10,D+10,z),A.Q(-6,D+10,z)].map(p=>[p[0]+6,p[1]+14])),fill:'rgba(0,0,0,.22)',filter:'url(#blur)'});body.insertBefore(sh,body.firstChild);}
  /* 번호 설명은 좌우 두 줄로 나눠 선이 엇갈리지 않게 한다 */
  const b=body.getBBox(),cx=b.x+b.width*.5,lg=el('g',{},root),FF='Pretendard Variable, Pretendard, sans-serif';
  const F2=document.getElementById('frame2'),m2c=matchMedia('(max-width:1180px)').matches||F2.getBoundingClientRect().width<760;m2L=m2c?[]:null;F2.classList.toggle('lg',m2c);
  const fr=F2.getBoundingClientRect(),fh2=Math.max(140,fr.height-Math.ceil(A.co.length/Math.max(1,Math.floor(fr.width/300)))*46-16),mk=m2c?Math.max(1,(b.width+70)/(fr.width*.86),(b.height+34)/(fh2*.86)):1;
  const cols={L:{x:b.x-(m2c?14:30),items:[]},R:{x:b.x+b.width+(m2c?14:30),items:[]}};
  A.co.forEach(c=>cols[c[0][0]<cx?'L':'R'].items.push(c));
  let num=0;
  ['L','R'].forEach(side=>{const col=cols[side],lx=col.x,dir=side==='R'?1:-1;let last=-1e9;
   {const T=col.items.sort((p,q)=>p[0][1]-q[0][1]),H=c=>m2c?17*mk:14+(c[2]?wrap(c[2],15).length*11:0),ys=()=>{let l=-1e9;return T.map(c=>{const y=Math.max(c[0][1],l);l=y+H(c)+(m2c?0:0);return y;});},ex0=lx-dir*14,S3=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));for(let t=0;t<40;t++){const y=ys();let sw=0;for(let i=0;i<T.length&&!sw;i++)for(let j=i+1;j<T.length&&!sw;j++){const a=[ex0,y[i]],b=T[i][0],c=[ex0,y[j]],d=T[j][0];if(S3(a,b,c)*S3(a,b,d)<0&&S3(c,d,a)*S3(c,d,b)<0){[T[i],T[j]]=[T[j],T[i]];sw=1;}}if(!sw)break;}}col.items.forEach(c=>{const[p,name,spec]=c,lines=spec&&!m2c?wrap(spec,15):[],link=links[name];num++;told.push(num+' '+name);
    const ly=Math.max(p[1],last+(m2c?17*mk:14));last=m2c?ly:ly+4+lines.length*11+10;
    const ex=lx-dir*14,cg=el('g',{},lg),ink=link?'#0d99ff':'#1e1e1e';
    el('polyline',{points:pt([p,[ex,ly],[lx,ly]]),fill:'none',stroke:ink,'stroke-width':.55,'stroke-opacity':.75,class:'ln'},cg);
    el('circle',{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:link?2.4:1.8,fill:'#fff',stroke:ink,'stroke-width':.7},cg);
    const nx=lx+dir*7,tx=lx+dir*18,anc=side==='R'?'start':'end';
    el('circle',{cx:nx,cy:ly,r:m2c?8*mk:6.5,fill:ink},cg);
    el('text',{x:nx,y:ly+(m2c?3.8*mk:3.2),'text-anchor':'middle','font-size':m2c?10.5*mk:8.5,'font-weight':600,fill:'#fff','font-family':FF},cg).textContent=num;
    if(m2c)m2L.push({num,name,spec,link});else el('text',{x:tx,y:ly+3.6,'text-anchor':anc,'font-size':10.5,'font-weight':600,fill:ink,'font-family':FF},cg).textContent=link?name+' ›':name;
    lines.forEach((ln2,j)=>{el('text',{x:tx,y:ly+16+j*11,'text-anchor':anc,'font-size':8.5,fill:'#757575','font-family':FF},cg).textContent=ln2;});
    {const bb=cg.getBBox();el('rect',{x:bb.x-3,y:bb.y-3,width:bb.width+6,height:bb.height+6,fill:'transparent'},cg);
     cg.style.cursor='pointer';const where=(DH.list.map(k=>k==='clone'?s.name:DNAME[k]).slice(0,DH.i+1).join(' › '));if(m2c)m2L[m2L.length-1].where=where;
     cg.addEventListener('click',e=>{e.stopPropagation();showInfo(name,spec,where);if(link)goDetail(link);});
     cg.addEventListener('mouseenter',()=>{cg.style.opacity=.7;tip(name,link?'눌러서 설명 보기 + '+DNAME[link]+' 상세도로 이동':'눌러서 오른쪽에 설명 보기');});
     cg.addEventListener('mouseleave',()=>{cg.style.opacity=1;resetTip();});}});});
  {const bb=body.getBBox(),label=DH.i===0?s.name:DNAME[key],cg=el('g',{style:'cursor:pointer'},lg);
   /* 제목도 번호처럼 그림이 줄어든 만큼 키운다 */const t=el('text',{x:bb.x+bb.width/2,y:bb.y-22*mk,'text-anchor':'middle','font-size':11*mk,'font-weight':600,fill:'#fff','font-family':FF},cg);t.textContent=label;
   const tb=t.getBBox();const r=el('rect',{x:tb.x-12*mk,y:tb.y-5*mk,width:tb.width+24*mk,height:tb.height+10*mk,rx:tb.height/2+5*mk,fill:'#1e1e1e'},cg);cg.insertBefore(r,t);
   const sp=DH.i===0?s.spec:'',lyr=state.sel?LAYERS[state.sel-1].name:PAGE.title;
   cg.addEventListener('click',e=>{e.stopPropagation();showInfo(label,sp,DH.i===0?lyr+' › '+s.name:DH.list.map(k=>k==='clone'?s.name:DNAME[k]).slice(0,DH.i+1).join(' › '));});
   cg.addEventListener('mouseenter',()=>{cg.style.opacity=.8;tip(label,'눌러서 오른쪽에 설명 보기');});cg.addEventListener('mouseleave',()=>{cg.style.opacity=1;resetTip();});}
 }else{s.frags.forEach(f=>{const c=f.cloneNode(true);c.removeAttribute('style');c.setAttribute('class','');root.appendChild(c);});}
 const b=root.getBBox(),pad=Math.max(b.width,b.height)*.06;
 fig2.setAttribute('aria-label',title+' 단면'+(told.length?'. '+told.join(', '):''));
 fig2.setAttribute('viewBox',[b.x-pad,b.y-pad,b.width+pad*2,b.height+pad*2].map(v=>v.toFixed(1)).join(' '));
 m2legend();
 /* 좁은 화면에서 이전 · 다음 · 닫기 단추가 제목이나 번호를 덮으면, 덮은 만큼 그림 위에 빈 자리를 둔다 */
 if(m2L){const B=[...document.querySelectorAll('.f2nav button,.f2x')].map(e=>e.getBoundingClientRect()),C=[...root.lastChild.querySelectorAll('circle,rect[rx]')].filter(c=>c.getAttribute('stroke')==null);
  for(let t=0,v=fig2.viewBox.baseVal;t<6;t++){let need=0;for(const c of C){const r=c.getBoundingClientRect();for(const q of B)if(r.left<q.right+3&&r.right>q.left-3&&r.top<q.bottom+3&&r.bottom>q.top)need=Math.max(need,q.bottom+4-r.top);}if(need<=0)break;const k=fig2.getScreenCTM().a||1,h=need/k*1.25;fig2.setAttribute('viewBox',[v.x,v.y-h,v.width,v.height+h].map(n=>n.toFixed(1)).join(' '));}}
 document.getElementById('f2l').textContent=DH.list.map(k=>k==='clone'?s.name:DNAME[k]).slice(0,DH.i+1).join(' › ');
 document.getElementById('f2n').textContent=title;
 document.getElementById('f2s').textContent=key!=='clone'?'단면 개념도 · 비례 아님':'확대';
 f2p.disabled=DH.i<=0;f2f.disabled=DH.i>=DH.list.length-1;}
f2p.addEventListener('click',e=>{e.stopPropagation();if(DH.i>0){DH.i--;drawDetail();}});
f2f.addEventListener('click',e=>{e.stopPropagation();if(DH.i<DH.list.length-1){DH.i++;drawDetail();}});
document.getElementById('f2x').addEventListener('click',e=>{e.stopPropagation();select(state.sel,-1);});
document.getElementById('frame2').addEventListener('click',e=>e.stopPropagation());

/* ── 층 목록 ── */
const ICG='<svg class="ic" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx="1" fill="none" stroke="#757575" stroke-dasharray="2 1.5"/></svg>';
const ICF='<svg class="ic" viewBox="0 0 16 16"><path d="M5 2v12M11 2v12M2 5h12M2 11h12" stroke="#757575" fill="none"/></svg>';
const CHV='<span class="chev"><svg width="8" height="8" viewBox="0 0 8 8"><path d="M2 1l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></span>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LVT={l:'대',m:'중',s:'소',mat:'소재'},LVN={l:'부품(대)',m:'부품(중)',s:'부품(소)',mat:'소재'};
function lvB(n){const c=LV[n];return c?'<span class="lv'+(c==='mat'?' mat':'')+'" title="'+LVN[c]+'">'+LVT[c]+'</span>':'';}
const LVKEY='<li class="lvk" aria-hidden="true"><span class="lv">대</span><span class="lv">중</span><span class="lv">소</span>부품 단계<span class="lv mat">소재</span>물질</li>';
const tree=document.getElementById('tree');
function renderTree(){
 window.wmoParts ||= {LAYERS,state,select};
 let h='<li class="row'+(state.sel===0?' on':'')+' open" data-n="0" style="--d:0">'+CHV+ICF+'<span class="nm">'+esc(PAGE.title)+'</span><span class="ct">프레임</span></li>'+LVKEY;
 for(let li=LAYERS.length-1;li>=0;li--){const L=LAYERS[li],n=li+1,open=state.sel===n;
  h+='<li class="row'+(open&&state.sub<0?' on':'')+(open?' open':'')+'" data-n="'+n+'" style="--d:1">'+CHV+ICG+lvB(L.name)+'<span class="nm">'+esc(L.name)+'</span><span class="ct">'+L.subs.length+'</span></li>';
  if(open)for(let si=L.subs.length-1;si>=0;si--){const s=L.subs[si];
   h+='<li class="row sub'+(state.sub===si?' on':'')+'" data-n="'+n+'" data-s="'+si+'" style="--d:2"><span class="chev"></span><i class="ic" style="border-radius:3px;background:'+s.sw+';box-shadow:inset 0 0 0 1px var(--swb);width:12px;height:12px;margin:0 2px"></i>'+lvB(s.name)+'<span class="nm">'+esc(s.name)+'</span></li>';}}
 {const f=document.activeElement&&tree.contains(document.activeElement)?document.activeElement.dataset:null;tree.innerHTML=h;tree.setAttribute('role','tree');tree.querySelectorAll('.row').forEach(q=>{q.tabIndex=0;q.setAttribute('role','treeitem');q.setAttribute('aria-level',+q.style.getPropertyValue('--d')+1);if(q.dataset.s===undefined)q.setAttribute('aria-expanded',q.classList.contains('open'));q.setAttribute('aria-selected',q.classList.contains('on'));});if(f){const g=[...tree.querySelectorAll('.row')].find(q=>q.dataset.n===f.n&&q.dataset.s===f.s);if(g)g.focus();}}}
tree.addEventListener('keydown',e=>{const q=e.target.closest('.row');if(q&&(e.key==='Enter'||e.key===' ')){e.preventDefault();q.click();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.sub!==-1&&document.activeElement!==document.getElementById('sq'))select(state.sel,-1);});
tree.addEventListener('click',e=>{const r=e.target.closest('.row');if(!r)return;const n=+r.dataset.n;
 if(r.dataset.s!==undefined)select(n,+r.dataset.s);else if(n&&state.sel===n&&state.sub<0)select(0,-1);else select(n,-1);});
tree.addEventListener('mouseover',e=>{const r=e.target.closest('.row');if(!r||!+r.dataset.n){hoverBox(null);return;}const L=LAYERS[+r.dataset.n-1];const s2=r.dataset.s!==undefined?L.subs[+r.dataset.s]:null;hoverBox(s2?s2.g:L,s2?s2.name:L.name);if(s2)tip(s2.name,s2.spec);else tip(L.name,L.tip);});
tree.addEventListener('mouseleave',()=>{hoverBox(null);resetTip();});

/* ── 오른쪽 설명 ── */
const norm=t=>t.replace(/\(.*?\)/g,'').replace(/[\s·+]/g,'').toLowerCase();
function showPanel(){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',+p.dataset.p===state.sel));
 if(!state.sel)return;const L=LAYERS[state.sel-1],box=document.querySelector('.panel[data-p="'+state.sel+'"] .fills');
 box.innerHTML=L.subs.map((s,si)=>'<div class="fill" data-s="'+si+'"'+(state.sub===si?' style="background:var(--selbg)"':'')+'><i style="background:'+s.sw+'"></i><span>'+esc(s.name)+'</span><code>'+s.sw.replace('#','').toUpperCase()+'</code></div>').join('');syncDetails();}
document.querySelectorAll('.fills').forEach(f=>f.addEventListener('click',e=>{const r=e.target.closest('.fill');if(r)select(state.sel,+r.dataset.s);}));
const ciBox=document.getElementById('ci');
// 번호를 눌렀을 때 붙이는 부품의 글. 끝의 개수를 뗀 이름이 똑같을 때만 붙인다. 앞부분만 같은 다른 부품(변류기와 변류기 다리)의 글이 붙은 적이 있다
const core=t=>norm(t).replace(/[\d,.]+(개|장|벌|줄|겹|대|가닥|층|곳)$/,'');
function findDesc(name){const a=core(name),d=[...document.querySelectorAll('.panel details')].find(d=>core((d.querySelector('summary')||d).textContent)===a);return d&&(d.querySelector('p')||{}).textContent||'';}
function showInfo(name,spec,where){if(!ciBox)return;document.getElementById('cin').textContent=name;document.getElementById('ciw').textContent=where||'';
 const more=findDesc(name);document.getElementById('cis').textContent=[spec,more].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).map((v,i,a)=>i<a.length-1&&!/[.?!]$/.test(v)?v+'.':v).join(' ');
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
  box.innerHTML=hits.length?hits.map((h,i)=>'<div data-i="'+i+'" style="padding:7px 9px;border-radius:6px;cursor:pointer;font-size:12.5px;'+(i===0?'background:var(--selbg)':'')+'"><b style="font-weight:600">'+esc(h.name)+'</b><div style="font-size:11px;color:var(--ink2)">'+esc(h.ly?h.ly+' · ':'층 · ')+esc((h.spec||'').slice(0,40))+'</div></div>').join(''):'<div style="padding:8px;font-size:12px;color:var(--ink2)">맞는 부품이 없습니다</div>';
  box.style.display='block';};
 q.addEventListener('input',show);q.addEventListener('focus',show);
 q.addEventListener('keydown',e=>{if(e.key==='Enter'&&hits[cur]){e.preventDefault();go(hits[cur]);}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hits.length)return;cur=(cur+(e.key==='ArrowDown'?1:hits.length-1))%hits.length;box.querySelectorAll('[data-i]').forEach((d,i)=>d.style.background=i===cur?'var(--selbg)':'');}
  else if(e.key==='Escape'){box.style.display='none';q.blur();}});
 box.addEventListener('mousedown',e=>{const d=e.target.closest('[data-i]');if(d){e.preventDefault();go(hits[+d.dataset.i]);}});
 document.addEventListener('click',e=>{if(!e.target.closest('#sw'))box.style.display='none';});
})();
/* 오른쪽 설명(접는 항목)을 누르면 왼쪽 목록·그림도 그 부품으로 */
document.querySelectorAll('.panel').forEach(p=>{const n=+p.dataset.p;if(!n)return;p.querySelectorAll('details>summary').forEach(sm=>{const si=LAYERS[n-1].subs.findIndex(s=>s.name===sm.textContent);if(si<0)return;sm.dataset.s=si;sm.title='누르면 그림에서 이 부품을 선택';
 sm.addEventListener('click',()=>{const d=sm.parentElement;setTimeout(()=>{if(d.open&&!(state.sel===n&&state.sub===si))select(n,si);},0);});});});
function syncDetails(){if(!state.sel||state.sub<0)return;const p=document.querySelector('.panel[data-p="'+state.sel+'"]');if(!p)return;p.querySelectorAll('details>summary[data-s]').forEach(sm=>{const on=+sm.dataset.s===state.sub;sm.parentElement.open=on;sm.style.color=on?'#0d99ff':'';if(on&&matchMedia('(min-width:1181px)').matches){const d=sm.parentElement,v=document.querySelector('.right'),a=d.getBoundingClientRect(),b=v.getBoundingClientRect();if(a.bottom>b.bottom)v.scrollTop+=Math.min(a.bottom-b.bottom+12,a.top-b.top-60);}});}

/* ── 단추 ── */
document.getElementById('cv').addEventListener('click',e=>{if(!e.target.closest('.tb')&&state.sel)select(0,-1);});
document.getElementById('bAll').addEventListener('click',()=>select(0,-1));
document.getElementById('bEx').addEventListener('click',()=>{state.ex=true;layout();});
document.getElementById('bCo').addEventListener('click',()=>{state.ex=false;layout();});
document.getElementById('tEx').addEventListener('click',()=>{state.ex=!state.ex;layout();});
const zw=document.getElementById('zw'),zv=document.getElementById('zv');
/* 확대하면 고른 층이 화면 밖으로 나가지 않게 그 층을 축으로 키운다 */
function pivot(){const g=state.sel&&state.zoom>1?LAY[state.sel-1]:null,w=zw.getBoundingClientRect(),r=g&&g.getBoundingClientRect();zw.style.transformOrigin=r&&r.width&&w.width?((r.left+r.width/2-w.left)/w.width*100).toFixed(1)+'% '+((r.top+r.height/2-w.top)/w.height*100).toFixed(1)+'%':'';}
function zoom(d){state.zoom=Math.min(2,Math.max(.5,Math.round((state.zoom+d)*10)/10));pivot();zw.style.transform='scale('+state.zoom+')';zv.textContent=Math.round(state.zoom*100)+'%';selBox(null);setTimeout(drawSel,220);}
document.getElementById('zIn').addEventListener('click',()=>zoom(.1));
document.getElementById('zOut').addEventListener('click',()=>zoom(-.1));
const ro=new ResizeObserver(()=>drawSel());ro.observe(document.getElementById('frame'));

/* 휴대폰처럼 그림이 작게 그려지면 부품 이름표가 안 읽힘 → 그림 크기에 맞춰 이름표만 키움 */
function m2LK(){const w=svg.getBoundingClientRect().width,vb=svg.viewBox.baseVal;if(!w||!vb||!vb.width)return 1;return Math.min(2.4,Math.max(1,vb.width/w*0.95));}
function m2fit(g){if(!g)return;const k=m2LK();if(k<1.08)return;const box=g.querySelector('rect');if(!box)return;
 const B={x:+box.getAttribute('x'),y:+box.getAttribute('y'),w:+box.getAttribute('width'),h:+box.getAttribute('height')};
 const vb=svg.viewBox.baseVal;
 [...g.children].filter(t=>t.tagName==='text').forEach(t=>{const r=t.previousElementSibling;if(!r||r.tagName!=='rect'||r===box)return;
  const L={x:+r.getAttribute('x'),y:+r.getAttribute('y'),w:+r.getAttribute('width'),h:+r.getAttribute('height')};
  let ax,ay;if(L.x>=B.x+B.w-1){ax=L.x;ay=L.y+L.h/2;}else if(L.x+L.w<=B.x+1){ax=L.x+L.w;ay=L.y+L.h/2;}else{ax=L.x;ay=L.y+L.h;}
  const x0=ax+(L.x-ax)*k,x1=ax+(L.x+L.w-ax)*k;let dx=0;if(x1>vb.x+vb.width-4)dx=vb.x+vb.width-4-x1;if(x0+dx<vb.x+4)dx=vb.x+4-x0;
  const y0=ay+(L.y-ay)*k,y1=y0+L.h*k,dy=y0<vb.y+4?vb.y+4-y0:y1>vb.y+vb.height-4?vb.y+vb.height-4-y1:0,s=document.createElementNS(NS,'g');s.setAttribute('transform','translate('+(ax+dx)+' '+(ay+dy)+') scale('+k+') translate('+(-ax)+' '+(-ay)+')');
  g.insertBefore(s,r);s.appendChild(r);s.appendChild(t);});}
{const _h=hoverBox;hoverBox=function(){const o=_h.apply(this,arguments);try{m2fit(hov);}catch(e){}return o;};const _s=selBox;selBox=function(){const o=_s.apply(this,arguments);try{m2fit(selG);}catch(e){}return o;};}

/* 밝기 단추 */
{const d=document.documentElement,b=document.createElement('button'),now=()=>d.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),paint=()=>{const k=now()==='dark';b.textContent=k?'☀ 라이트':'☾ 다크';b.setAttribute('aria-label',k?'라이트 테마로 바꾸기':'다크 테마로 바꾸기');};b.type='button';b.id='thm';b.onclick=()=>{const n=now()==='dark'?'light':'dark';d.setAttribute('data-theme',n);try{localStorage.setItem('pxTheme',n);}catch(e){}paint();};(document.querySelector('header>div')||document.body).appendChild(b);paint();}

layout();
setTimeout(()=>{state.ex=true;layout();},400);
window.__p={el,svg,svgRect,LAYERS,state,select,tip,P,GAP,FR,get layout(){return layout},set layout(f){layout=f}};
}
