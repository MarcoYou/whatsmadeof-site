// 2024 Model S Dual Motor AWD. Structural illustration, not a surveyed CAD
// model. The donor drawing uses 20 mm per unit. +Y is the nose, +Z is up.
function curve(points,t){
  for(let i=1;i<points.length;i++){
    const [u,a]=points[i-1],[v,b]=points[i];
    if(t<=v||i===points.length-1)return a+(b-a)*(t-u)/(v-u);
  }
}
const clamp=t=>Math.max(0,Math.min(1,t));
const axleY=y=>curve([[-118,-125.2],[-87,-91.65],[-68.9,-73.55],[-50,-54.65],[57,55.85],[75.6,74.45],[94,92.85],[120,125.2]],y);
const width=x=>x*1.026;
function reform(x,y,z,key){
  const axle=key==='L3-5';
  const shoulder=clamp((z-36)/25);
  const hood=clamp((y-11)/40)*clamp((108-y)/33);
  const tail=clamp((-y-42)/50);
  const side=clamp((Math.abs(x)-28)/16);
  // Longer hood, cab set back, fastback roof bending down into a low deck.
  const X=width(x)*(key==='L6-4' ? .91 : 1)*(1-.002*side*clamp((20-Math.abs(y+70))/18)*clamp((z-20)/20));
  const Y=axleY(y)-7.8*hood*shoulder+clamp((y-105)/15)*clamp((z-23)/16)*1.3;
  const Z=axle?z:curve([[0,0],[10,8.8],[25,24],[35,34.3],[43,40.2],[52,45.2],[65,56.7],[81,71.6]],z)
    -shoulder*(3.6*hood+6.6*tail)-clamp((y-88)/24)*clamp((z-17)/24)*2.45;
  return [X,Y,Z];
}
function paint(key,c){
  if(key==='L3-5')return ({'#484c51':'#24262b','#2a2c2f':'#15171b','#8d949b':'#bac1ca','#7b8289':'#bac1ca','#dfe4e8':'#e2e7eb','#3a3e44':'#373d45'})[c]||c;
  if(key==='L8-2')return ({'#4b5661':'#263444','#6b747d':'#253241','#2f3237':'#253241','#3b4148':'#16202a'})[c]||c;
  if(key==='L5-4' && c==='#8b98a4')return '#6a1623';
  if(key.startsWith('L8-')){
    if(c==='#d3d9df'||c==='#9aa2aa')return '#bc1127';
    if(key==='L8-3' && c==='#5b6067')return '#202329';
    if(c==='#3f3539'||c==='#42484e')return '#211d25';
    if(c==='#9a4a48')return '#f2262d';
    if(c==='#43474d'||c==='#33363b')return key==='L8-1'?'#991629':'#1f252b';
  }
  return c;
}
function convert(key,[kind,c,...v]){
  const coords=(x,y,z)=>reform(x,y,z,key),out=[kind,paint(key,c)];
  if(kind==='p'||kind==='l'){
    if(kind==='l')out.push(v[0]);
    for(let i=kind==='l'?1:0;i<v.length;i+=3)out.push(...coords(v[i],v[i+1],v[i+2]));
  }else{
    const [x,y,z,w,d,h]=v,[X,Y,Z]=coords(x,y,z);
    out.push(X,Y,Z);
    if(kind==='s')out.push(w);
    else{
      const [a,b,f]=coords(x+w,y+d,z+h);
      out.push(kind==='c'?width(w):Math.abs(a-X),kind==='c'?d:Math.abs(b-Y),Math.abs(f-Z));
    }
  }
  return out;
}
export function modelS(rows){
  if(rows.length!==46)throw Error('Expected 46 parts from the dual-motor drawing');
  const data=rows.map(([key,d,...shapes])=>[key,d.slice(),...shapes
    .filter(([kind,c])=>!(kind==='l' && (key==='L8-5'||key==='L8-3'&&['#33373c','#f4f7f9'].includes(c))))
    .map(shape=>convert(key,shape))]);
  const row=k=>data.find(([key])=>key===k);
  const lamps=row('L8-5'),gate=row('L8-4'),bumper=row('L8-3');
  const strip=(target,c,w,points)=>target.push(convert(target[0],['l',c,w,...points.flat()]));
  const panel=(target,c,pts)=>target.push(convert(target[0],['p',c,...pts.flat()]));
  // Surface bands bridge openings that were hidden in the original axonometric
  // cutaway. Contour points are shared between adjacent bands.
  function belt(target,c,rows){
    for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++)
      panel(target,c,[rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1]]);
  }
  const rear=(z,width,depth,camber=5.6)=>[-1,-.8,-.5,0,.5,.8,1].map(k=>[k*width,depth+camber*k*k,z]);
  const lip=rear(61.1,30,-117.2),brow=rear(53.3,31,-117.2),deck=rear(60.7,30,-112);
  belt(gate,'#b51225',[rear(61,28,-105.6),deck,lip,brow]);
  belt(gate,'#8d1020',[brow,rear(49,31,-116.4)]);
  belt(gate,'#b31225',[rear(49,31,-116.4),rear(41,31,-115.7),rear(34,28,-115.1)]);
  belt(bumper,'#b31225',[rear(38,31,-115.4),rear(32,32,-117.6),rear(24,34,-118.35)]);
  belt(bumper,'#28292d',[rear(24,34,-118.35),rear(18,36,-118.31),rear(13,38,-115.6)]);
  belt(gate,'#65111c',[rear(45.7,14,-117.3,1.15),rear(36.8,12,-117.3,1.15)]);
  belt(gate,'#c3c8ce',[rear(43.8,10,-117.6,.65),rear(38.3,10,-117.6,.65)]);
  const front=(z,w,d,c=2.4)=>[-1,-.76,-.4,0,.4,.76,1].map(k=>[k*w,d-c*k*k,z]);
  belt(bumper,'#9f0e1e',[front(37.3,26,114.8),front(36.1,26,117.1),front(34,26,118.1)]);
  belt(bumper,'#131b23',[front(18.3,23,118.9),front(13.1,29,118.3),front(11.2,31,117.9)]);
  for(const z of [13,14.7,16.4])strip(bumper,'#39414a',.13,front(z,25,119.05));
  for(const sign of [-1,1]){
    const side=pts=>pts.map(([x,y,z])=>[sign*x,y,z]);
    belt(bumper,'#b41325',[
      side([[29,114.1,31],[36,110,31],[42,104,32]]),
      side([[29,114,23],[36,111,22],[42,105,23]]),
      side([[29,113.8,12],[36,110.9,12],[42,105,13]])]);
    belt(gate,'#ad0f23',[
      side([[26,-112,61],[32,-105,60],[36,-98,59]]),
      side([[26,-112,55],[33,-107,55],[37,-99,55]]),
      side([[26,-110,47],[34,-106,47],[38,-98,47]])]);
    // Return the fascia into the quarter panels and darken the recesses.
    belt(bumper,'#921120',[
      side([[29,-111.8,34],[36,-107.4,34],[40,-101,34]]),
      side([[29,-114.8,24],[36,-109.1,24],[40,-102,24]])]);
    belt(bumper,'#22252b',[
      side([[29,-114.8,24],[36,-109.1,24],[40,-102,24]]),
      side([[29,-112,14],[36,-107,14],[40,-101,14]])]);
    strip(bumper,'#ca1029',.55,side([[25,-116.3,28],[30,-114.8,28],[34,-112,28]]));
    panel(bumper,'#931727',side([[35,110,13],[41,103,14],[41,103,28],[35,110,27]]));
    panel(gate,'#951320',side([[30,-91,63],[35,-83,62],[37,-79,55],[32,-103,54]]));
    // Swept headlamp lenses and signature bent running lights, without
    // the donor's edge-to-edge horizontal LED strip.
    const lens=side([[17,118.2,34.9],[22,117.5,35.5],[29,115.2,36.1],[35,111.5,37.3],[39,105.8,39.1],[41,100.6,40.1]]);
    const widths=[.16,1.18,2.16,2.35,1.3,.16];
    const lip=lens.map(([x,y,z],i)=>[x,y+.36,z-widths[i]]);
    const high=lens.map(([x,y,z],i)=>[x,y-.15,z+widths[i]*.57]);
    for(let i=1;i<lens.length;i++)lamps.push(convert(lamps[0],['p','#172330',...high[i-1],...high[i],...lip[i],...lip[i-1]]));
    strip(lamps,'#ecf5ff',.34,high.map(([x,y,z])=>[x,y+.25,z]));
    strip(lamps,'#91a9c0',.21,lip);
    strip(lamps,'#c8dbf4',.49,side([[26,116.5,34.9],[30,115,35],[33,113,35.8]]));
    // Rear light graphic turns the corner and meets a dark hatch garnish.
    const rear=side([[0,-117.9,52],[10,-117.5,52],[20,-115.7,52.3],[28,-112.6,52.9],[33,-109.3,53.3],[37,-105.5,53.6],[39,-100,53.4],[39,-96,52]]);
    strip(gate,'#231c23',.86,rear.slice(0,5));
    strip(lamps,'#271923',1.48,rear.slice(2));
    strip(lamps,'#ee2534',.48,rear.slice(2).map(([x,y,z])=>[x+sign*.5,y-1,z+.45]));
    strip(lamps,'#db1b2d',.36,side([[20,-116.6,52.6],[23,-115.8,50.9],[29,-113.7,50.8],[35,-109,51.3]]));
    strip(gate,'#831323',.45,side([[0,-116.9,61.2],[11,-116.4,61.2],[21,-114,60.6],[28,-110.7,59.8]]));
    // Dark lower chin and side inlets.
    strip(bumper,'#15191d',.54,side([[0,118.2,12],[17,117.1,12],[30,114.4,12],[37,111,12.3]]));
    strip(bumper,'#22242b',.76,side([[33,114.5,23],[36,112.6,22.6],[39,109,19],[40,107.5,15.4]]));
  }
  return data;
}
