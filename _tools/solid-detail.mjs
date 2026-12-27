// Build-time adapter for the checked-in, trusted precise diagram pages only.
// Keep PAGE.draw's transforms, profile construction, holes and concave triangulation.
// Substitute the SVG-specific output methods before running the original draw routine.
import { Script } from 'node:vm';

function geometryBuilder(engine,slug) {
  function between(first, last) {
    const start = engine.indexOf(first);
    const end = engine.indexOf(last, start + first.length);
    if (start === -1 || end === -1) throw Error('diagram.js changed at ' + first + ' … ' + last);
    return engine.slice(start, end);
  }
  const primitives = between('  box(x0,', '  wire(pts,')
    .replace("const no=o.no||''", `
      if (aligned() && !o.no && !o.t && !o.l && !o.r && x1>x0 && y1>y0 && z1>z0)
        return part.push(['b', c, ...T([x0,y0,z0]), size(x1-x0), size(y1-y0), size(z1-z0)]);
      const no=o.no||''`)
    .replace('if(M){face([[x0,y0,z0]', '{face([[x0,y0,z0]')
    .replace('const f=AX[ax],n=segs(', `
      if (ax==='z' && aligned() && !o.no && !o.t && !o.s && r1===r && r>0 && a1>a0 && !(o.n<9))
        return part.push(['c',c,...T([u,v,a0]),size(r),size(r),size(a1-a0)]);
      const f=AX[ax],n=segs(`)
    .replace('const q=(o.R?bend(pts,o.R):pts)', `
      if(!o.rr && !o.cf && !o.open && !o.end) return B.wire(pts,r*2,c,o);
      const q=(o.R?bend(pts,o.R):pts)`);
  if (!primitives.includes("['b',") || !primitives.includes("['c',") || primitives.includes('if(M){face('))
    throw Error('diagram.js primitive builders changed');

  return [
    between('const C=Math.cos(', 'function el('),
    between('const unitV=', 'const GDEF='),
    between('let GID=0;', 'const seen='),
    'const seen=()=>true;',
    between('function builder(', ' const body='),
    `
    const aligned = () => !M || !(M[1]||M[2]||M[4]||M[6]||M[8]||M[9]) && M[0]>0 && M[5]>0 && M[10]>0;
    const size = r => M ? r*Math.hypot(M[0],M[4],M[8]) : r;
    const body = (convex,fn)=>fn();`,
    between(' const face=(pts,', '  const nn=o.ns?'),
    `
    if(c==='none') {
      if(o.ec)part.push(['l',o.ec,size((o.ew||.5)/2),...p.flat(),...p[0]]);
    } else part.push(['p',c,...p.flat()]);
    return true;};`,
    // Painter order in the SVG is achieved by sliding solids along the original
    // camera ray. Remove those artificial translations, including in rotated frames.
    between(' const wrapBody=', '  box(x0,').replace('move(d,fn){', `
      explodeBy(d,fn){part[1]=add3(part[1],d);return fn(B);},
      move(d,fn){
        const [x,y,z]=sub3(T(d),T([0,0,0]));
        if ((d[0]===d[1] && d[1]===d[2]) || (Math.abs(x-y)<1e-7 && Math.abs(y-z)<1e-7)) return fn(B);
    `),
    primitives,
    `
    wire(pts,w,c,o={}){
      const q=o.R?bend(pts,o.R):pts;
      if(q.length>1 && w>0)part.push(['l',c,size(w/2),...q.map(T).flat()]);
    },
    dots(ax,a,list,w,c){
      // Via pads are printed marks, not solid balls. All contacts are retained.
      // Small pads use a four-point disc to keep 9,797-pin arrays inexpensive.
      const point=AX[ax],radius=w/2;
      for(const [x,y] of list){
        const points=ringUV(x,y,radius,list.length>160?4:8).map(([u,v])=>T(point(a+.03,u,v)));
        part.push(['p',c,...points.flat()]);
      }
    },
    // The fibre's printed length is itself a selectable part. Generate the
    // printed strokes on the jacket using the PAGE text anchor and orientation.
    text(ax,a,u,v,str,h,c,o={}){
      if(str!=='864F 0327m')return;
      const glyphs={'8':'abcdefg','6':'acdefg','4':'bcfg','F':'aefg','0':'abcdef','3':'abcdg','2':'abdeg','7':'abc',m:'hij'};
      const strokes={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[1,0,0,0],e:[0,0,0,.5],f:[0,.5,0,1],g:[0,.5,1,.5],
        h:[0,0,0,.6],i:[0,.6,1,.6],j:[.5,.6,.5,0,1,0,1,.6]};
      for (const letter of str) {
        const point=(x,y)=>AX[ax](a+.04,u+x*h*.4,v+y*h*.72);
        for(const s of glyphs[letter]||'') {
          const line=strokes[s];
          for(let i=0;i<line.length;i+=4) B.wire([point(line[i],line[i+1]),point(line[i+2],line[i+3])],h*.075,c);
        }
        u+=h*.6+(o.ls||0);
      }
    },`,
    between('  flats(ax,', '  lines(list,'),
    `
    lines(list,w,op,c){for(const q of list)B.wire(q,w||.5,c||INK)},
    hatch(list,w,op,c){B.lines(list,w,op,c)},
    ball(x,y,z,r,c){part.push(['s',c||MAT.tin,...T([x,y,z]),size(r)])},`,
    between('  pin(ax,', '  cap(x,'),
    between('  cap(x,', '   face([[x0,y0,z+h]'),
    'B.box(x0,x1,y0,y1,z,z+h,q);}));},',
    between('  chip(x0,', '  pins(ax,'),
    `
    pins(ax,list,a0,a1,r,c,o={}){
      for(const [u,v] of list) B.cyl(ax,u,v,a0,a1,r,c,{n:o.hex?6:o.n||(r<1.2?10:16)});
    },
    field(kind,list,o){
      const {r,z0,z1=z0,c=MAT.tin}=o;
      for(const [x,y] of list) {
        if(kind==='ball'||z1===z0)B.ball(x,y,z0,r,c);
        else B.cyl('z',x,y,z0,z1,r,c);
      }
    }
    };
    return B;}`,
    between('function boxOf(', 'const itemPts='),
    between('const LAYERS=PAGE.layers', 'const DETAIL='),
    `
    const result = [];
    for (const L of LAYERS) for(const s of L.subs) {
      const q=partOf[s.name];
      q.out=['L'+q.li+'-'+q.si, L.ex || [0,0,q.li*(PAGE.gap||48)]];
      result.push(q.out);
    }
    const part=(name,f)=>{
      const q=partOf[name];
      const asm=${slug==='automotive-tesla-model-y' ? "q.li===4 || q.li===6 && q.si!==4" : slug==='space-starship' ? "true" : "false"};
      const draw=typeof f==='function'?f:asm&&f.asm||f.ex||f.asm;
      if(draw)draw(builder([],partOf[name].out));
    };
    const detail=()=>{},el=()=>{};
    let ground=null, aside=null;`,
    between('const DC=', 'for(const n in partOf)'),
    'result;'
  ].join('\n');
}

const color = c => {
  if (/^#[\da-f]{6}$/i.test(c)) return c;
  if (/^#[\da-f]{3}$/i.test(c)) return c.replace(/[\da-f]/gi,x=>x+x);
  if (c.startsWith('rgba(')) c='rgb('+c.slice(5,c.lastIndexOf(','))+')';
  if (/^rgb\([\d, ]+\)$/.test(c)) return '#'+c.match(/\d+/g).map(v=>Number(v).toString(16).padStart(2,'0')).join('');
  throw Error('Unknown color '+c);
};

export function detail(slug,html,engine) {
  let program=html.match(/<script>\s*(const PAGE\s*=[\s\S]*?)<\/script>/)?.[1];
  if(!program)throw Error('Missing precise PAGE source for '+slug);
  // The bonder applies painter-order translations in its local coordinate mapper.
  if (slug==='ai-bonder') program=program.replace('SC(b,1,[d,d,d])','SC(b,1,[0,0,0])');
  // Patterned copper in FC-BGA uses a live SVG paint server. A material
  // swatch replaces the repeated dots when rendering from another view.
  if (slug==='ai-substrate') program=program.replace(/const PAT=\{\};const pat=.*$/m, 'const pat=(id,p,r,c)=>c;');
  if(slug==='ai-dgx-spark') {
    // Several exploded parts are displaced within a single layer. Capture
    // those as per-part animation deltas so the lid and vents close flush.
    program=program
      .replace('b.move([DROP[0]', 'b.explodeBy([DROP[0]')
      .replace('b.move(BACK,', 'b.explodeBy(BACK,')
      .replace('b.move(FWD,', 'b.explodeBy(FWD,')
      .replace("b.move(UN,()=>f(b,'e'))", "b.explodeBy(UN,()=>f(b,'e'))")
      .replace('b.move(UN,()=>{flatP(', 'b.move([0,0,0],()=>{flatP(')
      .replace('b.move(LIFT,', 'b.explodeBy(LIFT,')
      .replace('b.move([0,0,12],', 'b.explodeBy([0,0,12],');
    // Transfer the lpd section's substrate, copper layers and solder balls
    // to each of the eight package footprints from PAGE.draw. The 14 by 5
    // section marks are representative and do not specify a vendor pinout.
    const mold="b.box(...q,Z(z.l[0]),Z(z.l[1]),MOLD,{t:'#3d4149'});";
    if(!program.includes(mold)||!program.includes("detail('lpd',"))throw Error('DGX package source changed');
    program=program.replace(mold,`
      const [x0,x1,y0,y1]=q, B=Z(z.l[0]), H=Z(z.l[1])-B, atZ=t=>B+H*t;
      const levels=[.18,.205,.224,.29,.309,.34];
      for(let i=1;i<levels.length;i++)b.rbox(...q,atZ(levels[i-1]),atZ(levels[i]),.38,i%2?'#2f7550':'#c07838',{n:2});
      b.rbox(x0+.2,x1-.2,y0+.2,y1-.2,atZ(.34),atZ(.949),.56,MOLD,{n:2});
      b.rbox(x0+.33,x1-.33,y0+.33,y1-.33,atZ(.949),atZ(1),.45,'#34383e',{n:2,t:'#3d4149'});
      const balls=range(14,i=>range(5,j=>[x0+(x1-x0)*(.065+.87*i/13),y0+(y1-y0)*(.12+.76*j/4)])).flat();
      b.field('ball',balls,{z0:atZ(.09),r:H*.093,c:'#c4c8cd'});
    `);
  }
  if(slug==='automotive-tesla-model-y') {
    // Refit the uncut exploded body panels, wheels and enlarged power units
    // to the assembled car. A2/A3 are the source's two axle transforms.
    program=program
      .replace(/,U([23]),(?:-330|-150|75|310|440|560|0)(?=[),])/g,',A$1,0')
      .replace(/,U3\)/g,',A3)')
      .replace('off:230','off:0')
      .replace('pull=(b,g,n,f)=>gp(b,n,b=>b.move([g*(g>0?30:26),0,0],f))','pull=(b,g,n,f)=>f(b)')
      .replaceAll('up(66,b=>','up(0,b=>')
      .replace('b.move([0,0,20],b=>bayLid(b))','bayLid(b)')
      .replace('b.grow(2,W(612,-372,687),compuB)','compuB(b)')
      .replace('b.move([0,0,-26],hvacB)','hvacB(b)')
      .replace('camB(b,3)','camB(b,1)');
  }
  const script = new Script(program+'\n'+geometryBuilder(engine,slug),{filename:slug+'.geometry.js'});
  const result=script.runInNewContext(Object.create(null),{
    timeout:15000,contextCodeGeneration:{strings:false,wasm:false}
  });
  for(const row of result)for(let i=2;i<row.length;i++)row[i][1]=color(row[i][1]);
  return result;
}
