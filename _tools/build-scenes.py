"""Regenerate WhatsMadeOf's industrial illustrations, Blender 4.3+.
blender -b -t 4 -P _tools/build-scenes.py -- campus port  (no keys = complete set)
All dimensions are illustrative. Z is up. Use the source solid, without the
exploded projection offsets, whenever an existing assembly is shown.
"""
import bpy, base64, gzip, json, os, sys, random
from pathlib import Path
from mathutils import Vector as V, Matrix
from math import sin,cos,pi,radians,sqrt
from contextlib import contextmanager
from functools import lru_cache

root=Path(__file__).resolve().parents[1]
dest=Path(os.environ.get('SCENES',root/'assets/scenes'))
dest.mkdir(exist_ok=True,parents=True)
W=int(os.getenv('WIDTH',1440))
H=round(W*.66)
quality20={'campus','network','renewable','works','port','lng','membrane'}
# Pearl paint, steel, tinted glass, copper and safety paint.
milk='eff2f2'; pearl='d6dce0'; silver='a7b3bc'; steel='778897'; iron='526271'; slate='364353'; dark='202832'; black='131b24'
window='26465b'; blue='477996'; sea='51909b'; aqua='66b8bd'; sky='98cdd3'
rust='bc4a26'; ember='ed6a32'; red='ac2434'; ochre='edab38'; brass='d29858'; copper='c47644'
pine='425f56'; green='658b6b'; leaf='94ad77'; verdant='30786e'; sage='afbfac'; chalk='d5d9d3'; road='68747c'
def seq(x,n,step):return (x+i*step for i in range(n))
def tint(c,f):
 return ''.join('%02x'%min(255,round(int(c[i:i+2],16)*f)) for i in (0,2,4))
def rgb(c):
 def linear(v): return ((v+.055)/1.055)**2.4 if v>.04045 else v/12.92
 return tuple(linear(int(c[i:i+2],16)/255) for i in (0,2,4))+(1,)
def material(c):
 if c not in palette:
  m=bpy.data.materials.new(c)
  m.diffuse_color=rgb(c)
  m.roughness=.25 if c in (window,sea,copper,silver,steel) else .44
  m.metallic=.55 if c in (silver,steel,iron,copper,brass) else .14
  palette[c]=len(palette)
 return palette[c]
@contextmanager
def at(x=0,y=0,z=0,angle=0,scale=1,tilt=0,roll=0):
 global mat
 prev=mat
 mat=mat@Matrix.Translation((x,y,z))@Matrix.Rotation(radians(angle),4,'Z')@Matrix.Rotation(radians(tilt),4,'X')@Matrix.Rotation(radians(roll),4,'Y')@Matrix.Scale(scale,4)
 try:yield
 finally:mat=prev
def add(v,faces,color,smooth=False):
 i=len(verts)
 verts.extend(mat@V(p) for p in v)
 poly.extend(tuple(i+j for j in f) for f in faces)
 materials.extend([material(color)]*len(faces))
 if smooth:smooth_faces.extend(range(len(poly)-len(faces)+2,len(poly)))
def point(name,x,y,z):
 anchors[name]=mat@V((x,y,z))
@lru_cache(None)
def sides(n):
 return [tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
def prism(points,z,h,c):
 add([(x,y,zz) for zz in (z,z+h) for x,y in points],sides(len(points)),c)
def box(x,y,z,w,d,h,c,r=0):
 a,b=w/2,d/2
 if not r:return prism([(x-a,y-b),(x+a,y-b),(x+a,y+b),(x-a,y+b)],z,h,c)
 r=min(r,a*.998,b*.998)
 p=[]
 for j,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
  for i in range(6):
   t=pi*(j+i/5)/2
   p.append((x+sx*(a-r)+r*cos(t),y+sy*(b-r)+r*sin(t)))
 prism(p,z,h,c)
def pipe(a,b,r,c,n=12,r2=None):
 a,b=V(a),V(b)
 if (a-b).length<.0001:return
 axis=(b-a).normalized()
 u=axis.orthogonal().normalized()
 v=axis.cross(u)
 ring=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
 add([a+t*r for t in ring]+[b+t*(r if r2 is None else r2) for t in ring],sides(n),c,True)
def cyl(x,y,z,r,h,c,n=36,r2=None):
 pipe((x,y,z),(x,y,z+h),r,c,n,r2)
def path(p,r,c,n=10):
 for a,b in zip(p,p[1:]):pipe(a,b,r,c,n)
def ball(x,y,z,r,c,k=1,n=16):
 p=[(x+r*cos(2*pi*i/n)*cos(t),y+r*sin(2*pi*i/n)*cos(t),z+r*k*sin(t)) for t in [-pi/2+.002+(pi-.004)*j/(n//2) for j in range(n//2+1)] for i in range(n)]
 add(p,[tuple(range(n-1,-1,-1)),tuple(range(len(p)-n,len(p)))]+[(j+i,j+(i+1)%n,j+(i+1)%n+n,j+i+n) for j in range(0,len(p)-n,n) for i in range(n)],c,True)
def hoop(x,y,z,r,t,c,n=48):
 path([(x+cos(i*2*pi/n)*r,y+sin(i*2*pi/n)*r,z) for i in range(n+1)],t,c)
def solid(name,x,y,z,size,a=0,tilt=0,roll=0,stage='ship'):
 obj=json.loads((root/'assets/sage/solids'/(name+'.json')).read_text())
 if isinstance(obj,dict):obj=json.loads(gzip.decompress(base64.b64decode(obj['gzip'])))
 global mat
 prev=mat; i=len(verts)
 mat=Matrix.Identity(4)
 for key,offset,*pieces in obj:
  if name=='space-starship' and (int(key.split('-')[0][1:])<4)!=(stage=='booster'):continue
  for op,col,*v in pieces:
   c=col[1:7]
   if op=='p':add([v[i:i+3] for i in range(0,len(v),3)],[range(len(v)//3)],c)
   if op=='b':
    X,Y,Z,w,d,h=v
    box(X+w/2,Y+d/2,Z,w,d,h,c)
   if op=='c':
    X,Y,Z,w,d,h=v
    cyl(X,Y,Z,w,h,c,14)
   if op=='s':ball(*v[:4],c,n=8)
   if op=='l':path([v[i:i+3] for i in range(1,len(v),3)],v[0],c,6)
 # Circumferential welds catch the light on the stainless steel skin.
 if name=='space-starship':
  booster=stage=='booster'
  shaft=-44 if booster else 44
  def band(h,width,c):
   # Keep the far side open on the cutaway. Solid end caps would fill the interior.
   start,end=(-pi,pi) if booster else (-pi*1.04,-pi*.495)
   n=80 if booster else 29
   ring=[(shaft+22.61*cos(t),-shaft+22.61*sin(t),z) for z in [h,h+width] for t in [start+(end-start)*j/n for j in range(n+1)]]
   add(ring,[(j,j+1,j+n+2,j+n+1) for j in range(n)],c)
  for h in range(31,315 if booster else 196,12):
   band(h,.36,'8b969f')
  for h in ([26,125,235,309] if booster else [27,145,196]):
   band(h,.83,steel)
   band(h+.83,.55,pearl)
 mat=prev
 with at(angle=a,tilt=tilt,roll=roll):
  rot=prev.inverted()@mat
  pts=[rot@v for v in verts[i:]]
 low=V(map(min,zip(*pts)));high=V(map(max,zip(*pts)))
 mid=(low+high)/2;mid.z=low.z
 k=size/max(high-low)
 verts[i:]=[prev@((p-mid)*k+V((x,y,z))) for p in pts]
 return (high-low)*k
def render(key,fn):
 global mat,verts,poly,materials,smooth_faces,palette,anchors,angle,elevation
 bpy.ops.wm.read_factory_settings(use_empty=True)
 scene=bpy.context.scene
 scene.render.engine='CYCLES'
 scene.render.film_transparent=True
 scene.cycles.samples=int(os.getenv('SAMPLES',32 if key=='orbit' else 20 if key in quality20 else 16))
 scene.cycles.use_denoising=False
 scene.cycles.max_bounces=2
 scene.cycles.diffuse_bounces=1
 scene.cycles.glossy_bounces=1
 scene.cycles.sample_clamp_indirect=1.5
 scene.cycles.use_adaptive_sampling=False
 scene.view_settings.view_transform='Standard'
 scene.view_settings.exposure=-.38
 scene.render.resolution_x=W;scene.render.resolution_y=H
 scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='WEBP'
 scene.render.image_settings.color_mode='RGBA'
 scene.render.image_settings.quality=91
 scene.render.filepath=str(dest/(key+'.webp'))
 scene.render.filter_size=1.15
 world=bpy.data.worlds.new('Softbox');scene.world=world
 world.use_nodes=True
 world.node_tree.nodes['Background'].inputs[0].default_value=(.63,.69,.77,1)
 world.node_tree.nodes['Background'].inputs[1].default_value=.78
 def obj(name,data):
  ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob);return ob
 for loc,power,size,color in [((-6,-9,16),2550,8,(1,.955,.89)),((4,10,11),1700,7,(.87,.93,1)),((14,-2,7),640,6,(.92,.97,1))]:
  light=bpy.data.lights.new('Panel',type='AREA');light.energy=power;light.size=size;light.color=color
  ob=obj('Light',light);ob.location=loc;ob.rotation_euler=(-V(loc)).to_track_quat('-Z','Y').to_euler()
 angle,elevation=30,31
 mat=Matrix.Identity(4);verts=[];poly=[];materials=[];smooth_faces=[];palette={};anchors={}
 random.seed(91)
 fn()
 mesh=bpy.data.meshes.new(key);mesh.from_pydata(verts,[],poly)
 for c in palette:mesh.materials.append(bpy.data.materials.get(c))
 mesh.polygons.foreach_set('material_index',materials)
 for i in smooth_faces:mesh.polygons[i].use_smooth=True
 mesh.update();ob=obj(key,mesh)
 camera=bpy.data.cameras.new('Orthographic');camera.type='ORTHO'
 cam=obj('Camera',camera);scene.camera=cam
 e=radians(elevation);a=radians(angle)
 direction=V((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
 rot=(-direction).to_track_quat('-Z','Y')
 cam.rotation_euler=rot.to_euler()
 trans=rot.inverted().to_matrix()
 projected=[trans@p for p in verts]
 lo=V(map(min,zip(*projected)));hi=V(map(max,zip(*projected)))
 center=(hi+lo)/2
 camera.ortho_scale=max(hi.x-lo.x,(hi.y-lo.y)*W/H)*1.044
 cam.location=rot@center+direction*36
 if key=='orbit':
  camera.type='PERSP';camera.sensor_fit='HORIZONTAL'
  camera.lens=36*23/16.8
  cam.location=direction*23
 points={}
 for k,v in anchors.items():
  q=(trans@v)*23/((23+v.y)*16.8) if key=='orbit' else (trans@v-center)/camera.ortho_scale
  points[k]=[round(50+100*q.x,2),round(50-100*q.y*W/H,2)]
 print('Scene',key,len(verts),len(poly),list(points),flush=True)
 bpy.ops.render.render(write_still=True)
 return points


# Facilities, switchgear, utilities, markings and street furniture.
def slab(w=15,d=8,c=chalk):
 box(0,0,-.34,w-.12,d-.12,.22,iron,.23)
 box(0,0,-.16,w,d,.16,c,.27)
def roadbed(y,w=15,d=1.65):
 box(0,y,.004,w,d,.02,road)
 for k in [-1,1]:box(0,y+k*(d/2-.07),.026,w,.035,.012,milk)
 for x in seq(-w/2+.36,int(w/.72),.72):box(x,y,.026,.37,.032,.01,ochre)
def tree(x,y,s=1):
 with at(x,y,scale=s):
  cyl(0,0,0,.055,.68,iron)
  for i in range(4):
   c=random.choice([pine,leaf,green])
   ball(random.uniform(-.16,.16),random.uniform(-.13,.13),.62+i*.14,.34-i*.03,c,1.25,9)
def walk(x,y,n,spacing=.85):
 box(x+spacing*(n-1)/2,y,.005,n*spacing,.64,.045,sage,.16)
 for i in seq(x,n,spacing):tree(i,y,random.uniform(.64,1.05))
def wall(x,y,w,d,h,color=pearl):
 box(x,y,0,w,d,h,color,.055)
 box(x,y,0,w+.07,d+.07,.17,iron)
 box(x,y,h-.08,w+.12,d+.12,.13,milk)
 box(x,y,h+.05,w-.11,d-.11,.036,silver)
 for i in seq(x-w/2+.21,int(w/.23),.23):box(i,y-d/2,0,.025,.025,h-.12,silver)
 for i in seq(y-d/2+.12,int(d/.23),.23):box(x+w/2,i,0,.025,.025,h-.12,silver)
 for z in seq(.52,int(h/.86),.86):
  box(x,y-d/2-.018,z,w-.23,.055,.38,window)
  box(x+w/2+.018,y,z,.055,d-.23,.38,window)
  for u in seq(x-w/2+.45,int((w-.08)/.55),.55):box(u,y-d/2-.05,z,.035,.04,.38,steel)
  for u in seq(y-d/2+.38,int((d-.1)/.55),.55):box(x+w/2+.05,u,z,.04,.035,.38,steel)
 box(x-w*.24,y-d/2-.08,.12,.86,.19,.91,slate)
 for z in seq(.16,10,.083):box(x-w*.24,y-d/2-.18,z,.79,.05,.062,steel)
 box(x-w*.24,y-d/2-.19,1.04,1.03,.48,.07,ember)
def panel(x,y,z,w,d,n=8,m=4):
 box(x,y,z,w,d,.048,silver)
 box(x,y,z+.05,w-.042,d-.042,.024,window)
 for a in range(n):
  for b in range(m):
   X=x+w*((a+.5)/n-.5);Y=y+d*((b+.5)/m-.5)
   box(X,Y,z+.075,w/n-.02,d/m-.022,.014,random.choice(['2d4769','34577f','264574']),.021)
   for j in [-1,1]:box(X+w/n*.21*j,Y,z+.09,.006,d/m-.03,.005,silver)
def fan(x,y,z,r):
 cyl(x,y,z,r,.04,steel)
 cyl(x,y,z+.042,.86*r,.01,dark)
 for a in range(0,360,45):
  with at(x,y,z+.056,a):box(r*.46,0,0,r*.68,r*.21,.031,iron,.038)
 cyl(x,y,z+.08,r*.18,.04,pearl)
 hoop(x,y,z+.1,.81*r,.013,silver,24)
def pod(x,y,w=2,d=1,h=1,c=milk,trim=ember):
 box(x,y,0,w+.05,d+.04,.11,slate)
 box(x,y,.1,w,d,h-.1,c,.045)
 for u in seq(x-w*.43,13,w*.07):box(u,y-d/2,.24,.023,.024,h-.26,silver)
 box(x,y-d/2,.13,w,.042,.075,trim)
 for u in seq(.29,6,(h-.38)/6):box(x+w/2,y,u,.03,d*.72,.04,iron)
 box(x-.23*w,y-d/2-.031,.48*h,w*.19,.026,.18*h,slate)
def store(x,y):
 for i in range(3):pod(x,y+i*.91,2.26,.73,.85,milk,verdant)
def transformer(x,y,k=1):
 with at(x,y,scale=k):
  box(0,0,0,2,1.5,.14,silver)
  box(0,0,.14,1.44,.91,1.21,steel,.08)
  for u in [-1,1]:
   for X in seq(-.75,15,.108):box(X,u*.55,.21,.051,.33,1,iron)
  box(0,0,1.33,1.72,1.27,.1,pearl)
  for X in [-.49,0,.49]:
   for i in range(7):cyl(X,0,1.43+i*.091,.12,.053,dark,12,.065)
   cyl(X,0,1.43,.044,.73,copper)
  pipe((-.86,.51,1.69),(.86,.51,1.69),.175,silver,24)
def pylon(x,y,s=1):
 with at(x,y,scale=s):
  for a in [1,-1]:
   for b in [1,-1]:
    pipe((.61*a,.42*b,0),(.12*a,.13*b,4.6),.038,iron)
    box(.6*a,.42*b,0,.22,.22,.22,silver)
    for i in range(6):
     z=i*.72;u=.61-.106*z;v=.42-.063*z
     pipe((u*a,v*b,z),(-(u-.078)*a,(v-.045)*b,z+.72),.023,steel)
     pipe((u*a,v*b,z),((u-.078)*a,-(v-.045)*b,z+.72),.024,iron)
  for z in [2.78,3.55,4.32]:
   for a in [-1,1]:
    pipe((0,0,z+.38),(a*1.28,0,z),.041,iron)
    pipe((0,0,z),(a*1.28,0,z),.04,steel)
    cyl(a*1.15,0,z-.32,.071,.34,window)
    for i in range(4):cyl(a*1.15,0,z-.3+i*.07,.094,.03,verdant)
def cable(p,q,dip,r=.021,c=dark):
 path([V(p).lerp(V(q),i/24)-V((0,0,dip*(1-((i-12)/12)**2))) for i in range(25)],r,c)
def campus():
 slab();roadbed(-2.75)
 wall(-1,.47,6.35,3.45,2.56)
 panel(-1.66,.48,2.65,4.28,2.87,12,8)
 for y in [-.36,.6,1.55]:
  box(1.38,y,2.64,1.08,.8,.23,pearl,.045)
  fan(1.38,y,2.87,.34)
 for x in [-3,-1.3,.4,2.1,3.8]:
  with at(x,3.08):
   pod(0,0,1.56,1.23,1.2,silver,blue)
   for u in [-.37,.37]:fan(u,0,1.2,.33)
 for i in range(2):transformer(-5.76,.16+i*1.8,.91)
 store(5.49,-.72)
 for i in [-1,1]:
  with at(3.25,i*.83):pod(0,0,1.5,1.28,1.3,steel,ochre)
 for i in range(2):
  cyl(2.97+i*.51,.9,1.3,.14,1.98,iron)
  cyl(2.97+i*.51,.9,3.06,.15,.16,ember)
 for x in [-5.65,-4.3]:pod(x,-3.54,1.12,.58,.67,pearl,brass)
 walk(-6.84,-1.64,4,.7);walk(4.36,-1.59,4);walk(.14,-3.54,6,.76)
 for x in [-3.65,-2,-.32,1.38]:
  box(x,-1.62,0,1,.53,.04,silver)
 for name,xyz in dict(hall=(-1,-1.32,1.41),solar=(-2,.3,2.8),cooling=(3.6,3.08,1.5),grid=(-5.77,1,1.8),storage=(5.53,-.42,.95),backup=(-5,-3.54,.7),gas=(3.26,.93,3.25)).items():point(name,*xyz)


def network():
 slab();roadbed(-2.04,d=1.35)
 for x in [-6.08,.22]:pylon(x,2.83,1.24)
 for j in [2.78,3.55,4.32]:
  for k in [-1,1]:
   a=1.24*1.15*k
   cable((-6.08+a,2.83,(j-.3)*1.24),(.22+a,2.83,(j-.3)*1.24),.42)
 for i in range(2):
  transformer(-4.65+i*2.76,.05,1.16)
  for j in [-1,0,1]:
   x=-4.65+i*2.76+j*.56
   path([(x,0,2.42),(x,1.2,2.53),(x,1.2,3.25)],.025,copper)
   cyl(x,1.2,.14,.066,3,iron)
  box(-4.65+i*2.76,1.2,3.08,1.94,.14,.14,steel)
 store(5.42,1.52)
 for x in [1.1,1.92,2.74]:
  pod(x,.07,.69,.91,1.4,silver,blue)
 walk(-6.8,-3.4,6)
 for x in [4.12,5.64,7.06]:
  box(x,.7,0,.46,.46,1.34,milk,.08)
  box(x,.45,.78,.35,.045,.39,window);box(x,.7,1.31,.48,.49,.09,ember,.04)
  cable((x+.22,.7,1.01),(x-.07,.28,.72),.58,.034)
  box(x-.37,-.26,.005,.045,1.92,.025,milk)
 solid('automotive-tesla-model-s',2.39,-2.87,.03,4.78,90)
 point('trunk',.18,2.83,5.24);point('grid',-3.5,-.23,1.47);point('storage',5.42,2.65,1)
 point('charge',5.65,.67,1.29);point('ev',2.39,-2.86,1.23)

def blade(x,y,z,length,ang):
 with at(x,y,z,roll=ang):
  with at(tilt=90):
   prism([(-.041,.14),(-.113,.45),(-.055,length-.15),(.012,length),(.081,.49),(.052,.19)],-.035,.07,milk)
   box(-.018,length-.19,.036,.066,.086,.012,ember)
def renewable():
 slab(c=sage)
 for x,y,k in [(-5.4,1.27,.83),(-1.21,2.64,1)]:
  with at(x,y,scale=k):
   cyl(0,0,0,.66,.15,pearl);cyl(0,0,.15,.23,4.24,milk,32,.098)
   box(0,.21,4.24,.39,.89,.38,pearl,.12)
   pipe((0,-.45,4.31),(0,.14,4.31),.19,steel)
   for a in [-9,111,231]:blade(0,-.41,4.31,2.07,a)
   ball(0,-.58,4.31,.149,milk)
 for x in [-5.52,-2.19]:
  for y in [-2.88,-1.16]:
   box(x,y,0,2.38,.1,.6,iron)
   with at(x,y,.53,tilt=19):panel(0,0,0,3.12,1.55,8,4)
 transformer(-3.52,3,.74)
 for i in range(4):pod(.32,-3.26+i*.85,1.28,.71,.93,milk,blue)
 for y in [-3.42,-2.51]:pod(2.59,y,2.36,.82,.95,milk,verdant)
 for y in [-3.18,-2.11]:pod(5.5,y,2.56,.95,1,steel,brass)
 for x in seq(1.81,4,.54):
  box(x,.08,0,.39,2.24,1.55,milk,.06)
  box(x,-1.05,.37,.3,.03,.84,blue)
  path([(x,.23,1.55),(x,.23,1.76),(4.4,.23,1.76),(4.4,2.6,1.76)],.064,verdant)
 for y in [1.53,2.89]:
  for x in seq(4.64,3,1.03):
   cyl(x,y,.12,.46,1.8,pearl)
   ball(x,y,1.91,.461,milk,.55);ball(x,y,.18,.46,silver,.31)
   for z in [.41,1.52]:cyl(x,y,z,.465,.094,verdant)
   cyl(x,y,2.14,.085,.21,copper)
  pipe((3.86,y,2.33),(6.8,y,2.33),.05,steel)
 walk(1.4,3.37,3)
 point('wind',-1.2,2.19,4.38);point('solar',-4.12,-2.81,.64);point('grid',-3.52,2.95,1.46)
 point('inverter',.33,-2.21,.95);point('storage',2.64,-3.25,.95);point('water',2.52,-.22,1.7)
 point('fuel',5.57,-2.9,1.12);point('tank',5.68,1.87,2.31)
def works():
 slab(d=9.5);roadbed(-.48,d=1.36)
 for x,w,h,trim in [(-3.43,6.82,2.21,blue),(3.56,6.01,1.98,verdant)]:
  wall(x,2.27,w,3.63,h)
  for i in range(6):
   box(x-w/2+.82+i*.94,2.45,h+.09,.74,2.84,.28,silver)
   box(x-w/2+.82+i*.94,2.45,h+.37,.74,2.84,.042,milk)
  box(x,.38,h-.34,w,.09,.21,trim)
  for j in range(3):cyl(x+w/2-1.86+.58*j,3.42,h+.34,.17,.85,steel)
 wall(-.45,-2.95,7.48,2.82,1.57)
 box(-.45,-4.41,1.36,7.53,.1,.18,ember)
 panel(-1.72,-2.98,1.67,4.08,2.41)
 for x in [1.1,2.1]:
  for y in [-2.37,-3.53]:fan(x,y,1.68,.43)
 for x in [-6.64,-5.39]:
  cyl(x,-3.33,0,.53,1.46,pearl)
  ball(x,-3.33,1.46,.53,milk,.48)
  cyl(x,-3.33,1.27,.539,.09,blue)
 for x in [4.6,5.58]:
  for y in [-2.09,-3.23]:box(x,y,.02,.85,1,.47,steel,.17)
 walk(4.16,-4.11,4)
 point('wafers',-3.42,1.6,2.54);point('electrodes',3.56,2.11,2.38);point('assembly',-.48,-3,1.75)


def quay():
 global angle,elevation
 angle,elevation=28,28
 slab(16,8.6,sea)
 box(0,1.92,0,16,4.76,.38,steel,.08);box(0,1.92,.38,16,4.76,.08,silver,.08)
 for x in seq(-7.6,23,.69):
  box(x,-.49,.14,.31,.105,.32,dark)
  box(x,-.38,.46,.44,.18,.035,ochre)
  cyl(x,-.21,.46,.068,.12,dark)
 for _ in range(110):
  box(random.uniform(-7.8,7.8),random.uniform(-4.18,-.65),.009,random.uniform(.05,.4),.021,.009,random.choice([sky,aqua,'4c8494']))
def container(x,y,z,c,k=1):
 with at(x,y,z,scale=k):
  box(0,0,0,1.34,.502,.52,c)
  for u in seq(-.57,13,.095):box(u,-.25,.047,.03,.03,.428,tint(c,.73))
  for u in [-.19,-.025,.025,.19]:box(.673,u,.03,.027,.026,.456,steel)
  for u in [-.244,.243]:box(0,u,.513,1.34,.026,.015,tint(c,1.19))
def ship(gas=False):
 with at(0,-2.36,0):
  rim=[(-6.52,-1),(-6.2,-1.17),(4.56,-1.17),(5.78,-.87),(6.77,-.27),(6.96,0),(6.77,.27),(5.78,.87),(4.56,1.17),(-6.2,1.17),(-6.52,1)]
  for z,h,c in [(0,.23,rust),(.23,.76,'254258' if not gas else red),(.99,.06,pearl),(1.05,.041,iron)]:
   prism(rim,z,h,c)
  for x in seq(-6,25,.48):cyl(x,-1.13,1.08,.013,.16,milk,8)
  pipe((-6,-1.13,1.23),(5,-1.13,1.23),.012,milk)
  for i in range(3):
   z=1.1+i*.37
   box(-4.91,0,z,.95,1.74,.37,milk);box(-4.91,0,z+.26,1,1.78,.081,window)
   box(-4.91,0,z+.35,1.05,1.88,.03,silver)
  box(-4.91,0,2.22,1.04,2.54,.28,window)
  box(-4.91,0,2.46,1.16,2.61,.1,pearl)
  for i in [-1,1]:
   cyl(-5.86,i*.43,1.14,.25,1.29,red)
   cyl(-5.86,i*.43,2.36,.26,.27,dark)
   ball(-4.99,i*.78,2.67,.14,milk)
  cyl(-4.91,0,2.5,.04,1.04,milk)
  for z in [2.82,3.17]:pipe((-4.91,-.35,z),(-4.91,.35,z),.03,iron)
  cyl(6.24,0,1.09,.027,.83,pearl)
  if gas:
   for x in [-3.02,-.73,1.56,3.85]:
    if gas=='membrane':
     box(x,0,1.09,2.22,2.22,1.11,pearl,.055)
     box(x,0,2.2,1.97,1.95,.14,milk)
     for y in [-.63,0,.63]:box(x,y,2.33,2.27,.042,.076,steel)
     for d in [-.92,.92]:box(x+d,0,2.34,.085,1.96,.091,silver)
     continue
    cyl(x,0,1.08,1.09,.31,'a7b9c5')
    ball(x,0,1.37,1.077,milk,.91,40)
    hoop(x,0,1.52,1.07,.024,steel);cyl(x,0,2.322,.21,.093,silver)
   for y in [-.065,.065]:pipe((-4.39,y,2.45),(5.38,y,2.45),.031,steel)
   pipe((-4.35,-1.08,1.39),(5.04,-1.08,1.39),.073,pearl)
  else:
   for i,x in enumerate(seq(-3.58,7,1.395)):
    for y in [-.8,-.268,.268,.8]:
     for j in range(2 if i in [3,6] else 3):
      container(x,y,1.09+j*.54,random.choice([ember,'b74733','367586',verdant,brass,'315576',silver]))
def gantry(x):
 with at(x,.78,.46):
  for dx in [-.8,.8]:
   for y in [-.81,1.41]:
    box(dx,y,0,.47,.28,.34,iron)
    pipe((dx,y,.26),(dx*.82,.06,3.93),.13,ember,8)
   box(dx,-.85,3.84,.19,6.27,.28,ember)
   pipe((dx,0,3.75),(dx,0,5.87),.092,rust)
   for v in [-3.92,-2.42,2.21]:pipe((dx,0,5.78),(dx,v,4),.023,iron)
  for v in [-3.92,0,2.22]:box(0,v,3.91,1.77,.13,.16,rust)
  box(0,0,5.78,1.82,.23,.21,ember)
  box(0,1.62,4.16,1.48,.97,.65,milk)
  box(0,-1.28,3.63,1.79,.64,.28,steel)
  for dx in [-.57,.57]:pipe((dx,-1.28,3.7),(dx,-1.28,2.61),.022,dark)
  box(0,-1.28,2.53,1.46,.51,.18,ochre)
  box(.76,-.44,3.25,.45,.58,.67,window)
def port():
 quay();ship()
 with at(z=.46):
  for y in [2.83,3.42,4.01]:
   for x in seq(-6.99,10,1.48):
    for j in range(random.choice([2,3,3])):container(x,y,.53*j,random.choice([blue,red,silver,ember,steel,verdant]))
  for y in [0,2.16]:box(0,y,.01,15.95,.055,.022,iron)
  for x in [-6,1.99,5.67]:
   box(x,1.07,.09,1.78,.73,.18,ochre)
   for X in [-.61,.61]:
    for Y in [-.36,.36]:pipe((x+X,1+Y,.13),(x+X,1.14+Y,.13),.14,black)
   container(x,1.07,.27,blue)
 gantry(-2.17);gantry(3.9)
 point('ship',1.23,-3,2.61);point('crane',-2.11,.66,5.54);point('box',.38,3.55,1.85);point('agv',5.77,1.04,1.1)
def lng(membrane=False):
 quay();ship("membrane" if membrane else True)
 with at(0,0,.46):
  for x in [-5.92,-2.58]:
   cyl(x,2.27,0,1.52,2.44,pearl,64)
   for z in [.2,1.96,2.41]:cyl(x,2.27,z,1.527,.074,steel,64)
   ball(x,2.27,2.46,1.51,milk,.26,48)
   cyl(x,2.27,2.8,.29,.24,silver)
   hoop(x,2.27,2.62,1.51,.021,iron)
   for a in range(0,360,15):cyl(x+1.51*cos(radians(a)),2.27+1.51*sin(radians(a)),2.45,.016,.18,iron,8)
   path([(x,2.27,3.1),(x,.43,3.1),(x,.43,.53),(1,.43,.53)],.088,steel)
  for x in [.39,1.04,1.69]:
   cyl(x,.52,0,.17,2.31,steel)
   path([(x,.52,1.55),(x,.49,3.39),(x,-.94,2.61),(x,-1.57,1.36)],.086,ochre)
   for y,z in [(.49,3.39),(-.94,2.61)]:pipe((x-.16,y,z),(x+.16,y,z),.16,iron)
  for x in seq(3.61,6,.62):
   box(x,2.13,.13,.4,2.68,2,steel)
   for y in seq(1,11,.224):box(x+.2,y,.16,.066,.04,2.17,silver)
   pipe((x,.74,2.3),(x,3.67,2.3),.091,pearl)
  for z in [.47,.81,1.15]:pipe((2,.45,z),(7.57,.45,z),.086,silver)
 point('carrier',1.47,-2.52,2.32);point('unloader',1,.38,3.8);point('terminaltank',-5.24,2.51,3.3);point('regas',5.21,2.23,2.83);point('propulsion',-5.51,-2.56,2.44)


def membrane():lng(True)

def rail():
 global angle,elevation
 angle,elevation=32,25
 slab(16,7.5,silver)
 for y in [-2.61,.02]:
  box(0,y,.01,15.96,2,.07,iron)
  for x in seq(-7.81,45,.35):box(x,y,.081,.17,1.63,.1,road)
  for d in [-.55,.55]:box(0,y+d,.184,16,.075,.125,silver)
 box(0,1.71,0,15.92,1.21,.64,pearl)
 box(0,1.27,.64,15.9,.11,.033,ochre)
 for x in seq(-6,5,2.25):
  box(x,2,.64,.12,.12,2.13,iron)
  box(x,1.64,2.68,.12,1.58,.22,steel)
 box(-1.65,1.76,2.88,10.2,1.85,.11,pearl)
 for x in seq(-6.58,10,1.02):box(x,1.76,3,.78,1.56,.05,window)
 for x in [-3.62,3.54]:
  for k in [-2.33,2.33]:
   box(x+k,-.06,.56,1.77,1.47,.42,slate)
   for u in [-.56,.56]:
    pipe((x+k+u,-.86,.59),(x+k+u,.78,.59),.309,dark,24)
    pipe((x+k+u,-.91,.59),(x+k+u,-.86,.59),.21,steel,24)
  box(x,0,.98,7.04,1.82,1.83,milk,.29)
  box(x,0,1.13,7.05,1.84,.21,blue,.3)
  box(x,0,1.77,7.058,1.847,.77,window,.28)
  for x1 in seq(x-2.81,9,.695):box(x1,-.937,1.7,.073,.077,.91,steel)
  for x1 in [x-2.11,x+2.07]:
   box(x1,-.934,1.05,.82,.04,1.63,silver)
   for u in [-.2,.2]:box(x1+u,-.961,1.86,.332,.021,.65,window)
  box(x,.05,2.8,1.51,1.17,.21,steel,.086)
  for t in [-.35,.35]:fan(x+t,0,3.01,.31)
  for k in [-.2,.2]:path([(x-1.36,k,2.81),(x-2.08,k,3.38),(x-1.42,k,3.92)],.038,slate)
  pipe((x-1.42,-.53,3.91),(x-1.42,.53,3.91),.041,iron)
 for x in [-7.71,.11,7.68]:
  box(x,.98,.02,.12,.11,4.47,iron)
  pipe((x,1.08,4.36),(x,-.4,4.36),.049,steel)
  pipe((x,1.01,3.41),(x,-.31,4.39),.04,iron)
 for z in [3.95,4.34]:pipe((-8,0,z),(8,0,z),.023,copper)
 for x in seq(-7.51,11,1.49):cyl(x,0,3.95,.011,.39,iron)
 transformer(6.27,2.67,1.07)
 for x in [4.21,5.12]:pod(x,2.13,.73,1.7,1.67,silver,ochre)
 for y in [-.51,.51]:
  pipe((7.05,y,1.55),(7.09,y,1.55),.138,iron,24)
  pipe((7.09,y,1.55),(7.11,y,1.55),.098,ochre,24)
 point('train',-3.65,-.94,2.08);point('bogie',5.99,-.88,.67);point('wire',2.14,0,3.89)
 point('traction',4.36,2.14,1.71);point('grid',6.61,2.64,2.19)
def thermal():
 slab();pylon(-5.81,2,1.25)
 transformer(-5.46,-1.89,1.18)
 for z in [.46,.83,1.2]:
  path([(-7.5,.1,z),(-3.41,.1,z),(-3.41,2.44,z),(2,2.44,z)],.121,brass)
 solid('power-gas-turbine',-1.45,-1.56,.15,4.59,180)
 solid('power-steam-turbine',3.68,-2.16,.14,4.39)
 for x in [-1.49,3.68]:box(x,-1.56 if x<0 else -2.16,.008,4.82,2.34,.16,iron)
 wall(.16,2,3.9,2.62,3.12)
 for x in [-1.28,-.46,.36,1.18]:
  for z in [1.12,2.24,3.07]:box(x,.48,z,1,.67,.075,silver)
  cyl(x,.21,.1,.053,3.51,iron)
  cyl(x,2.55,3.16,.28,2.22,steel,36,.211)
  for z in [4.81,5.13]:cyl(x,2.55,z,.24,.14,ember)
 for x in [3.8,6.07]:
  box(x,1.81,0,2.14,2.94,1.99,steel)
  for z in seq(.27,12,.135):box(x,.34,z,2.04,.075,.047,slate)
  for y in [1.24,2.5]:fan(x,y,1.99,.61)
 for y in [1.91,2.24]:path([(1.9,y,2.91),(3.82,y,2.91),(3.82,y,1.94)],.115,copper)
 point('gt',-1.65,-1.5,1.71);point('st',3.52,-2.21,1.6);point('gasline',-3.7,.1,1.35);point('ctower',5.51,1.6,2.12)
 point('step',-5.46,-1.84,2.3);point('trunk',-5.81,2,5.3);point('hrsg',.23,1.89,3.37)
def dam():
 slab(14,9,sea)
 box(0,2.96,.055,13.96,2.94,2.52,blue,.12)
 box(0,2.96,2.58,13.96,2.94,.065,aqua,.12)
 for i in range(6):
  x=-6.21+i*1.73
  with at(x,0):
   for u in [-.81,.81]:
    with at(u,0,tilt=90):
     prism([(-1.08,0),(1.62,0),(1.62,3.77),(.43,3.77),(.28,1.77)],-.09,.18,pearl)
   box(0,1.23,.03,1.72,.68,3,steel)
   box(0,1,2.53,1.49,.51,.66,iron)
   box(0,1.05,3.47,1.8,1.2,.22,silver)
   for k in [-.64,.64]:box(k,1,3.68,.09,.09,.44,ochre)
   pipe((-.82,1,4.13),(.82,1,4.13),.026,ochre)
   if i<3:
    for j in range(13):
     X=-.69+j*.111
     path([(X,.87,2.71),(X,.46,2.2),(X,.29,1.47),(X,-.26,.69),(X,-1.1,.19),(X,-1.4-random.random()*1.16,.073)],.073,random.choice([sky,sea,aqua,milk]))
   else:
    a=V((0,.66,2.74));b=V((0,-1.87,.55))
    pipe(a,b,.51,steel,32)
    for t in [.08,.25,.42,.59,.76,.93]:pipe(a.lerp(b,t),a.lerp(b,t+.032),.545,silver,32)
 box(2.81,-2.88,.01,7.82,2.98,.32,slate)
 for x in [.04,2.5,4.96]:
  cyl(x,-2.97,.31,.95,.39,steel)
  cyl(x,-2.97,.68,.84,.24,copper)
  for a in range(0,360,15):
   with at(x,-2.97,.7,a):box(.83,0,0,.07,.042,.2,brass)
  if x>1:
   cyl(x,-2.97,.94,.85,1.25,verdant)
   cyl(x,-2.97,2.19,.94,.14,silver);cyl(x,-2.97,2.34,.48,.14,iron)
  else:
   for a in range(0,360,30):
    with at(x,-2.97,.92,a):pipe((.13,0,.15),(.73,.22,0),.103,pearl)
   cyl(x,-2.97,.86,.26,.55,iron)
 box(5.33,.38,0,3.21,2.62,3.4,sage)
 for j in range(11):tree(random.uniform(4.12,6.76),random.uniform(-.58,1.51),.62)
 point('gate',-4.54,.94,3.75);point('pipe',.68,-.47,1.94);point('runner',.04,-2.97,1.36);point('dynamo',4.96,-2.95,2.49)
def farm():
 slab(15,9,'ad894d')
 for i in range(33):
  x=-7.17+i*.448
  box(x,0,.02,.29,8.95,.06,'86603c')
  for y in seq(-4.18,21,.409):
   if i>15 and y<.6:continue
   h=random.uniform(.19,.38)
   cyl(x,y,.05,.089,h,random.choice(['d5a23e','ddbb58','abc071']),6,.046)
   pipe((x,y,.12),(x+.12,y-.1,h),.042,leaf,6,.014)
 for y in [-1.69,-.48]:box(-3.65,y,.073,7.65,.35,.012,'795738')
 def tire(x,y,r):
  for i in [-1,1]:
   pipe((x,i*y-.21,r),(x,i*y+.21,r),r,black,28)
   pipe((x,i*y-.23,r),(x,i*y+.23,r),r*.61,ochre,28)
   pipe((x,i*y-.25,r),(x,i*y+.25,r),r*.23,iron,20)
   for a in range(0,360,20):
    with at(x,i*y,r,roll=a):box(0,0,r-.032,.124,.44,.065,dark)
 with at(-1.75,-1.1,.08):
  tire(-.55,.83,.96);tire(1.38,.76,.64)
  box(.4,0,.67,3.2,1.13,.65,'416b42')
  box(1.21,0,1.25,1.42,1.05,.44,'568448',.15)
  box(1.92,0,.98,.17,.84,.59,slate)
  box(-.35,0,1.46,1.37,1.31,1.19,window,.11)
  for x in [-.97,.25]:
   for y in [-.63,.63]:box(x,y,1.36,.088,.094,1.27,iron)
  box(-.38,0,2.64,1.61,1.59,.136,green,.095)
  cyl(1,-.45,1.64,.069,.96,slate)
  pipe((-1.2,0,.59),(-3.38,0,.71),.085,iron)
  box(-3.24,0,.66,.42,4.8,.27,rust)
  for y in seq(-2.06,9,.51):
   box(-3.64,y,.82,.74,.4,.49,ochre,.07)
   pipe((-3.58,y,.31),(-3.58,y+.12,.31),.3,dark,16)
   box(-3.59,y,1.32,.7,.39,.064,milk)
 with at(4.06,-1.4,.09,-8):
  tire(.81,.97,.76);tire(-1.15,.9,.52)
  box(-.12,0,.78,3.63,1.78,1.31,red,.16);box(-.57,0,2.08,2.46,1.96,.51,pearl)
  box(1.14,0,1.76,1.03,1.68,1.19,window,.14);box(1.14,0,2.91,1.26,1.84,.13,milk)
  box(2.18,0,.24,.83,4.27,.32,rust)
  pipe((2.36,-2.09,.76),(2.36,2.09,.76),.14,dark)
  for y in seq(-2.06,9,.51):pipe((2.36,y,.76),(2.36,y+.044,.76),.49,iron)
  for a in range(0,360,60):
   with at(2.36,0,.76,roll=a):box(0,0,.48,.057,4.17,.064,black)
 for x in [-5.93,-.14,5.65]:
  for i in [-1,1]:
   pipe((x,3+i*.61,.33),(x,3,2.63),.069,steel)
   pipe((x-.09,3+i*.61,.35),(x+.09,3+i*.61,.35),.34,black)
 pipe((-6.95,3,2.62),(7.16,3,2.62),.114,silver)
 for x in [-5.93,-.14]:
  cable((x,3,2.62),(x+5.79,3,2.62),.73,.046,iron)
  for i in range(1,6):cyl(x+i*.965,3,1.8,.024,.83,steel)
 point('tractor',-1.96,-1.08,2.79);point('planter',-5.44,-1.43,1.41);point('pivot',1.39,3.01,2.71);point('combine',4.28,-1.4,2.72)


def monitor(x,y,z,k):
 with at(x,y,z,scale=k):
  box(0,0,0,2,1.25,.09,silver,.14)
  box(0,.19,.09,.59,.19,1.52,silver)
  box(0,0,.81,5.72,.23,3.36,dark,.08)
  box(0,-.12,.93,5.54,.025,3.1,'152a3a')
  for h in seq(1.32,6,.41):box(0,-.148,h,5.24,.012,.009,iron)
  for i in range(23):
   x=-2.47+i*.216
   box(x,-.16,1.24,.135,.02,.48+sin(i*.83)*.32+i*.038,blue)
  for n,col in [(0,ember),(1,aqua)]:
   path([(-2.54+i*.081,-.22,1.84+n*.4+.022*i+.27*sin(i*.243+n)+.11*cos(i*.55)) for i in range(64)],.024,col)
  for i in range(5):box(-2.27+i*.86,-.16,3.67,.61,.02,.081,steel if i else sky)
def lab():
 global angle,elevation
 angle,elevation=27,28
 slab(15,7.55,'aab7ba')
 monitor(-1.13,2,0,1.43)
 for i in [0,1]:
  with at(4.81,.57-2.97*i,0,angle=0):
   gold='c3ab80'
   box(0,0,.04,2.65,2.64,.925,gold,.36)
   box(0,0,0,2.31,2.29,.04,iron,.23)
   box(0,-1.321,.1,1.97,.022,.784,'725735')
   for a in seq(-.962,37,.053):box(a,-1.339,.1,.024,.028,.782,gold)
   for a in seq(-.94,16,.125):box(1.324,a,.12,.025,.044,.757,'8f7550')
   box(-.55,-1.367,.43,.59,.032,.21,dark)
   box(-.69,-1.386,.473,.124,.015,.112,leaf)
   box(-.453,-1.386,.506,.23,.015,.044,milk)
   box(0,1.423,.4,.38,.34,.2,iron)
   box(0,1.562,.409,.31,.22,.16,black)
 path([(4.81,2.16,.5),(4.81,2.89,.46),(5.14,3.23,.38),(6.37,3.21,.21),(6.95,2.76,.16),(6.98,-.49,.13),(6.45,-.94,.27),(5.11,-.93,.53),(4.81,-.77,.55)],.103,dark)
 box(-5.45,.66,0,2.79,2.79,1.23,silver,.49)
 for x in [-6.15,-5.87,-4.81]:box(x,-.74,.58,.19 if x<-5 else .51,.05,.071,black,.024)
 cyl(-5.45,.66,1.23,.32,.012,iron)
 box(-.81,-1.83,.01,5.18,1.86,.12,silver,.18)
 for i in range(5):
  for j in range(14):
   if i==0 and 4<j<10:continue
   box(-3.105+j*.355+(.87 if i==0 and j==4 else 0),-2.48+i*.33,.127,2.041 if i==0 and j==4 else .301,.29,.055,pearl,.038)
 with at(2.64,-1.89,.135,scale=1):
  for y in seq(-.44,9,.108):ball(0,y,0,.43-.45*y*y,milk,.54)
 with at(-5.3,-2.27,.027,angle=-16):
  box(0,0,0,2.46,1.23,.142,steel,.21);box(0,0,.142,2.4,1.17,.018,black,.201)
  box(0,0,.16,2.28,1.055,.012,window,.18);box(-1,0,.18,.072,.31,.018,dark,.035)
 point('spark',4.74,-2.41,.96);point('link',6.77,2.77,.31);point('mac',-5.46,.66,1.25);point('screen',-1,2,3.68);point('handset',-5.4,-2.3,.19)
def cleanroom():
 slab(15,9.2,'abbac4')
 for x in seq(-6.98,15,1):
  for y in seq(-4,9,1):box(x,y,0,.985,.986,.032,'c9d3d5')
 box(0,4.48,0,14.8,.13,3.54,pearl)
 for x in seq(-7.25,11,1.45):box(x,4.39,0,.032,.05,3.54,silver)
 box(0,4.36,.3,14.81,.09,.13,steel)
 box(0,4.36,3.28,14.81,.09,.136,sea)
def clinic():
 cleanroom()
 for x,mri in [(-4.3,False),(1.35,True)]:
  y=1.1; d=2.68 if mri else 1.08
  box(x,y+d*.5,.043,3.85,d,1.06,steel,.15)
  for offset,size,length,c in [(0,2.16,d,milk),(-.06,1.74,.061,silver),(-.086,1.52,.029,sea),(-.097,1.37,.02,milk),(-.12,1.08,.03,iron),(-.131,.88,.013,dark)]:
   pipe((x,y+offset,2.32),(x,y+length+offset,2.32),size,c,64)
  with at(x,y-.106,2.32,tilt=90):
   hoop(0,0,0,1.09,.115,pearl)
   hoop(0,0,0,1.52,.042,aqua)
  for a in [-1,1]:
   box(x+a*1.77,y-.097,1.91,.362,.112,.62,window,.034)
   for l in range(3):box(x+a*1.77,y-.161,2.016+.12*l,.215,.031,.036,aqua)
  box(x,-1.41,.04,1.24,3.09,.28,steel,.14)
  box(x,-1.17,.319,1,2,.99,pearl,.19)
  box(x,-1.1,1.31,1.38,4.71,.23,pearl,.27)
  box(x,-1.1,1.54,1.19,4.5,.116,blue,.24)
  box(x,.2,1.66,1.05,.88,.141,milk,.18)
  point('mri' if mri else 'ct',x,y-.05,3.83)
 with at(5.97,-.55,.06,-11):
  for x in [-.74,.74]:
   for y in [-.6,.6]:ball(x,y,.175,.19,iron)
  box(0,0,.31,1.83,1.62,.2,steel,.24)
  box(0,0,.5,1.43,1.15,1.27,pearl,.18)
  box(0,-.08,1.78,2.34,1.67,.27,milk,.18)
  for x in seq(-.7,8,.201):
   for y in seq(-.63,3,.174):cyl(x,y,2.05,.067,.078,steel)
  monitor(0,.22,2.05,.447)
  path([(-1,0,1.98),(-1.26,0,1.33),(-1.48,-.52,.39),(-1.23,-1.25,.38),(-1.146,-1.35,1.05),(-1.045,-.89,1.96)],.053,dark)
  pipe((-1.045,-.89,1.96),(-1.045,-.88,2.8),.094,pearl,18,.171)
  box(-1.045,-.88,2.81,.5,.24,.17,sea,.07)
  point('scan',0,.2,3.3);point('probehead',-1.045,-.88,2.87)


# Production lines
def belt(x,y,w,d,z=.93):
 for a in seq(x-w/2+.37,5,(w-.74)/4):
  for b in [-.35,.35]:box(a,y+b*d,0,.139,.134,z,iron)
 box(x,y,z-.27,w,d,.26,steel,.087)
 box(x,y,z-.01,w-.04,d-.1,.048,slate)
 for i in range(round(w/.2)):
  xx=x-w/2+.1+i*.2
  pipe((xx,y-d*.47,z),(xx,y+d*.47,z),.089,silver,12)
 for b in [-.51,.51]:box(x,y+b*d,z-.13,w,.085,.14,iron)
def arm(x,y,z,k=1):
 with at(x,y,z,scale=k):
  cyl(0,0,0,.53,.24,iron)
  cyl(0,0,.24,.403,.57,ember)
  joint=[(0,0,.81),(.43,.13,2.03),(-.17,-1.35,1.77),(-.17,-1.35,1.29)]
  for i in range(3):
   a,b=joint[i:i+2];pipe(a,b,.219-i*.04,ember)
   p,q,h=a
   for length,r,c in [(.65,.271,iron),(.7,.21,pearl),(.725,.144,ember)]:
    pipe((p-length/2,q,h),(p+length/2,q,h),r,c,24)
  box(-.17,-1.35,1.24,.54,.41,.101,dark)
  for a in [-.19,.19]:box(-.17+a,-1.35,.988,.061,.35,.253,silver)
  path([(-.28,0,.17),(-.29,.34,.95),(.098,.41,2.27),(.011,-.16,2.33),(-.26,-1.37,1.91)],.048,dark)
def device(x,y,w,d,h,trim=blue):
 box(x,y,0,w,d,.23,iron)
 box(x,y,.23,w,d,h-.23,milk,.073)
 y0=y-d/2
 box(x,y0,.81,w*.94,.052,h-.98,trim)
 for a in [-1,1]:
  box(x+w*.216*a,y0-.037,1.03,w*.37,.06,h-1.46,window,.03)
  box(x+w*.035*a,y0-.085,1.16,.039,.063,.36,silver)
 for i in range(6):box(x+.5*w,y,.3+.079*i,.033,d*.7,.026,slate)
 box(x+w*.357,y0-.11,1.1,.51,.13,.39,iron)
 box(x+w*.357,y0-.18,1.15,.42,.024,.29,blue)
 cyl(x+w*.4,y,h,.033,.31,slate)
 for i,c in enumerate([verdant,ochre,red]):cyl(x+w*.4,y,h+.31+i*.111,.075,.111,c)
def fab():
 cleanroom()
 for x in [-4.45,-.1,4.25]:
  box(x,3.44,4.6,4.31,1.49,.189,pearl)
  for j in range(3):fan(x-1.39+j*1.39,3.44,4.79,.587)
  box(x,2.666,4.62,4.1,.06,.087,sky)
 point('air',-.14,3.44,4.88)
 device(-4.55,.47,4.63,3.07,3.3,blue)
 box(-5.82,.71,3.3,1.59,1.94,.53,steel,.078)
 for i in range(9):box(-5.82,.1+i*.17,3.84,1.39,.048,.06,iron)
 for x in [-4.24,-3.29]:
  cyl(x,.67,3.3,.425,.161,silver)
  cyl(x,.67,3.46,.291,.29,iron)
  path([(x,.67,3.75),(x,.67,4.04),(x,3.12,4.04)],.121,silver)
 point('euv',-4.45,-.97,2.7)
 pod(.188,1.97,3.93,2.42,1.42,milk,sea)
 for x in [-.94,.36,1.51]:
  for y in [1.48,2.59]:
   cyl(x,y,1.42,.512,.12,steel);cyl(x,y,1.54,.474,.64,pearl)
   cyl(x,y,2.18,.419,.08,steel);cyl(x,y,2.26,.257,.13,slate)
   path([(x,y,2.39),(x,y,2.83),(x,4.3,2.83)],.082,silver)
 point('etch',.35,1.48,2.47)
 device(4.68,2.63,3.55,2.17,2.53,verdant)
 point('test',4.68,1.51,1.71)
 belt(-1.85,-2.81,9.84,1.33)
 for x in [-5.6,-4.22,-2.84,-1.46,-.08,1.3]:
  box(x,-2.81,1.1,1.027,1,1.03,'bb8b46',.21)
  for i in range(9):box(x,-3.32,1.23+i*.087,.814,.031,.029,iron)
  for h in [1.031,2.091]:box(x,-2.81,h,1.141,1.07,.086,slate,.155)
  box(x,-2.81,2.18,.428,.369,.082,steel)
 point('pods',-.08,-2.81,2.24)
 for y in [-2.83,-2.19]:
  box(-1.7,y,4.37,10.96,.12,.23,silver)
  box(-1.7,y,4.49,10.96,.137,.044,iron)
 box(-4.22,-2.52,4.08,1.99,1.19,.31,slate)
 box(-4.22,-2.52,3.21,1.9,1.25,.88,pearl,.129)
 box(-4.22,-2.52,3.26,1.919,1.26,.124,ember,.12)
 for x in [-4.57,-3.87]:box(x,-2.81,2.24,.038,.032,.97,iron)
 point('transport',-4.22,-3.15,3.72)
 pod(5.24,-1.92,3.07,2.97,1.24)
 cyl(5.24,-2.1,1.24,1.19,.17,slate);cyl(5.24,-2.1,1.412,1.015,.038,blue)
 for x in seq(-.9,13,.15):
  w=2*sqrt(1-x*x)
  box(5.24+x,-2.1,1.45,.011,w,.016,brass);box(5.24,-2.1+x,1.45,w,.011,.016,brass)
 box(5.24,-.76,1.24,.87,.33,1.36,steel)
 box(5.24,-1.41,2.6,.48,1.6,.18,pearl)
 cyl(5.24,-2.03,1.51,.039,.61,brass,18,.21)
 cyl(5.24,-2.03,2.12,.249,.48,dark)
 point('probe',5.27,-2.52,1.54)
def cells():
 cleanroom()
 device(-1.92,.75,2.9,2.46,2.84,blue)
 for x in seq(-2.91,3,.78):
  for i in range(9):box(x,-.98,.11+i*.076,.69,.93,.066,copper if i%2 else iron)
 point('stack',-2.07,-.86,.78)
 for x in seq(.49,4,1.692):
  box(x,3,0,1.61,1.64,3.4,pearl)
  for z in seq(.3,8,.38):
   box(x,2.16,z,1.48,.109,.32,slate)
   for j in range(7):box(x-.622+.207*j,2.076,z+.043,.163,.083,.221,steel)
   box(x+.62,2.022,z+.13,.044,.025,.073,aqua)
 point('formation',2.19,2.05,2.67)
 device(1.18,.064,2.14,2.06,2.34,verdant)
 belt(4.56,.02,4.29,1.61)
 for x in [2.87,3.91,4.94,5.97]:
  box(x,0,1.027,.84,1.29,.137,slate,.082)
  box(x,0,1.16,.722,1.16,.079,silver,.061)
  for dx in [-.19,.19]:box(x+dx,-.721,1.103,.139,.199,.018,copper)
 point('seal',3.91,0,1.23)
 for x in [-6.77,-4.41]:
  box(x,.52,.042,.19,4.096,.24,slate)
  for y in [-1.24,.43,2.19]:box(x,y,.28,.15,.17,2.37,steel)
 for y,z,r,c in [(-1.24,1.19,.792,copper),(.43,2.39,.294,copper),(2.19,1.4,.668,iron)]:
  pipe((-6.68,y,z),(-4.49,y,z),r,c,54)
  pipe((-7.02,y,z),(-4.17,y,z),.179,steel,24)
  for x in [-6.699,-4.49]:pipe((x,y,z),(x+.018,y,z),r*.986,silver,54)
 for y,z,an,l,c in [(-.41,2.356,22,1.871,copper),(1.29,2.38,-19,1.94,iron)]:
  with at(-5.58,y,z,tilt=an):box(0,0,0,2.03,l,.032,c)
 point('coat',-5.49,-.69,2.24)
 belt(0,-3,13.75,2.23)
 for x in [-4.68,-.41,4.16]:
  box(x,-3,1.04,3.64,1.95,.24,iron,.17)
  for j in range(6):
   for k in [-1,1]:
    box(x-1.455+j*.58,-3+k*.466,1.281,.541,.84,.285,slate,.043)
    box(x-1.455+j*.58,-3+k*.466,1.565,.473,.778,.042,silver)
  box(x,-3,1.6,3.31,.092,.093,ember)
 arm(5.68,-1.48,.03,1.38)
 point('pack',-.47,-3.01,1.72)


def phone():
 global elevation
 elevation=38
 cleanroom()
 device(-3.96,2.65,5.62,2.58,2.72,blue)
 for x in seq(-5.96,15,.278):
  pipe((x,.86,1.17),(x+.214,.86,1.17),.469,iron,24)
  for dx in [0,.217]:pipe((x+dx,.86,1.17),(x+dx+.034,.86,1.17),.453,pearl,24)
  pipe((x,.86,1.17),(x+.258,.86,1.17),.145,slate,16)
 point('smt',-3.98,1.32,2.09)
 device(1.18,2.66,3.5,2.56,2.36,sea)
 belt(5.09,2.03,3.91,2.56)
 for x in [4.16,5.88]:
  box(x,2.03,1.03,1.47,2.18,.117,verdant)
  for a in seq(-.48,3,.48):
   for b in seq(-.81,4,.53):
    box(x+a,2.03+b,1.148,.37,.412,.091,black)
    box(x+a,2.03+b,1.24,.306,.318,.031,steel)
 point('mobilechip',4.39,2.12,1.27)
 belt(0,-2.17,14.58,3.41)
 for i,x in enumerate([-5.75,-2.82,.11,3.04,5.97]):
  box(x,-2.17,1.035,2.496,3.111,.176,iron,.22)
  box(x,-2.17,1.21,2.328,2.929,.063,slate,.18)
  box(x,-2.17,1.28,1.37,2.61,.147,silver,.19)
  if i<3:
   box(x,-2.17,1.43,1.26,2.51,.031,dark,.15)
   box(x,-1.35,1.46,1.15,.699,.08,verdant,.078)
   for dx,dy in [(-.31,.956),(-.31,.64),(-.025,.811)]:
    for r,z,c in [(.153,1.55,steel),(.128,1.61,black),(.087,1.67,window),(.049,1.73,dark)]:cyl(x+dx,-2.17+dy,z,r,.062,c,18)
   for j in range(6):box(x+.36,-1.146-j*.079,1.537,.31,.038,.037,brass)
   if i>0:
    box(x,-2.512,1.46,1.03,1.517,.115,black,.1)
    box(x,-2.512,1.576,.949,1.35,.017,steel,.067)
    box(x+.27,-2.032,1.6,.07,1.13,.021,copper)
  else:
   box(x,-2.17,1.431,1.306,2.52,.038,black,.18)
   if i==4:
    box(x,-2.17,1.47,1.24,2.45,.019,'37748a',.16)
    for j in range(6):box(x,-2.87+j*.195,1.49,.979,.156,.012,tint(aqua,.62+j*.071),.036)
   box(x,-1.089,1.53,.42,.115,.031,black,.055)
 arm(.73,-.12,.06,1.37)
 point('camera',-5.99,-1.39,1.81);point('cell',-2.8,-2.58,1.6);point('oled',3.04,-2.21,1.53);point('phone',5.97,-2.13,1.51)


def limb():
 # Looking toward the sunlit limb. Work in a tangent plane behind the
 # spacecraft so the silhouette stays continuous at both edges.
 with at(0,16.1,0,scale=1.7):
  def arc(x):return -2.73-.031*x**2+.044*x
  for color,offset,t in [('a8d6e1',.145,.022),('7ab6d6',.078,.061),('bfedf0',0,.035)]:
   path([(x,0,arc(x)+offset) for x in seq(-8.02,161,.10025)],t,color)
  # Surface and atmosphere with a soft curved lower edge.
  def place(x,u,d=0):return (x,-d,arc(x)*(1-u)+(-5.13+.004*x*x)*u)
  for i in range(16):
   c=['7bc4de','69b9d3','5daecc','519ec2','4893b7','458cb0','4084aa','3b7da4','3a789f','36739b','336e95','316990','2f648a','2d6186','2d5e82','2b5c80'][i]
   for j in range(112):
    x=-8+j/7
    add([place(x,i/16),place(x,(i+1)/16),place(x+1/7,(i+1)/16),place(x+1/7,i/16)],[(0,1,2,3)],c)
  # Layered banks of cloud. Broken edges follow the curved horizon.
  def bank(x0,u0,w,t,h,slope,c):
   prev=None
   for j in range(51):
    a=j/25-1
    x=x0+a*w
    u=u0+a*slope+sin(a*3.1)*.04
    thick=(1-a*a)**.75*t*random.uniform(.42,1.22)
    if abs(x)>7.94 or u-thick<.044 or u+thick>.982:prev=None;continue
    edges=[place(x,u-thick,h),place(x,u+thick,h)]
    if prev:add(prev+edges[::-1],[(0,1,2,3)],c)
    prev=edges
  for i in range(22):
   bank(random.choice([-4.1,2.38,4.09])+random.uniform(-1.44,1.44),random.uniform(.3,.72),random.uniform(.2,1.69),random.uniform(.046,.186),.012+i*.002,-.13,random.choice(['609191','67968f','5b8884','699b98']))
  for i in range(57):
   bank(random.uniform(-7.45,7.47),random.uniform(.12,.94),random.uniform(.22,1.45),random.uniform(.016,.059),.067+i*.0007,random.uniform(-.11,.055),random.choice(['a0c8d3','dfefef','c5dbdf','a5d4e0']))
def flat_satellite():
 # Flat low-orbit communication bus with a single fold-out solar array.
 with at(.49,7.7,-1.56,angle=-21,scale=.89,roll=-13):
  with at(tilt=-32):
   box(0,0,0,3.84,1.8,.174,silver,.15)
   box(0,-.01,-.078,3.54,1.657,.085,slate,.12)
   for i in range(4):
    x=-1.296+.864*i
    box(x,0,-.111,.804,1.49,.04,pearl,.131)
    for j in range(5):box(x,-.471+.233*j,-.124,.669,.016,.014,steel)
   box(0,-.86,.179,3.33,.11,.081,black)
   for x in [-1.76,1.76]:
    box(x,.21,.183,.269,1.31,.19,iron,.047)
    pipe((x,-.78,.23),(x,-.98,.23),.1,slate,16)
   point('starlink',0,-.33,.03)
  with at(0,.73,-.389,tilt=69):
   for x in [-1.22,1.22]:
    box(x,.298,0,.092,.595,.116,silver)
    cyl(x,.486,.04,.146,.107,iron)
   for y in [.996,1.89,2.784]:
    panel(0,y,.02,3.511,.869,10,2)
def orbit():
 global angle,elevation
 angle,elevation=0,0
 limb()
 # Different depths and pitch angles distinguish ascent from engine-first return.
 with at(-1.87,-3.4,-.73):
  solid('space-starship',0,0,0,4.97,-8,tilt=-24,roll=38)
  point('starship',-.01,0,2.72)
 with at(-8.13,6.18,-3.62):
  solid('space-starship',0,0,0,5.77,-9,tilt=17,roll=14,stage='booster')
  point('booster',-.094,0,2.58)
  for i in [-1,0,1]:
   start=(-.596+i*.096,1.041,.132)
   end=(start[0]-.251,1.27,-1.021+abs(i)*.133)
   pipe(start,end,.083,'ed7628',16,.004)
   pipe(start,V(start).lerp(V(end),.69),.091,'ffdda0',16,.007)
 flat_satellite()
 with at(5.28,8.14,2.971,angle=-22,scale=.681,tilt=16,roll=-13):
  pipe((-2.07,0,0),(2.07,0,0),.147,silver,20)
  for side in [-1,1]:
   with at(0,0,0,tilt=26):
    for x in [2.67,4.58]:
     panel(side*x,0,0,1.83,2.88,6,8)
    box(side*3.71,0,-.08,4.05,.13,.079,iron)
    if side==1:point('wing',4.29,0,.12)
  box(0,0,-1.168,2.575,2.019,2.342,brass,.12)
  for z in [-1.24,1.178]:
   box(0,0,z,2.781,2.234,.13,silver)
  for x in [-1.301,1.301]:
   for y in [-1,1]:box(x,y,-1.109,.13,.12,2.299,silver)
  for x in seq(-1.08,8,.31):box(x,-1.016,-1.11,.032,.042,2.26,copper)
  for y in seq(-.82,6,.32):box(1.293,y,-1.11,.05,.044,2.28,copper)
  cyl(-.422,.041,1.31,.49,.238,iron)
  cyl(-.422,.041,1.55,.224,.626,steel)
  cyl(-.422,.041,2.17,.271,.49,pearl,36,.934)
  hoop(-.422,.041,2.66,.927,.033,silver)
  for a in [10,130,250]:
   with at(-.422,.041,2.66,a):pipe((.908,0,0),(0,0,.38),.027,steel)
  cyl(-.422,.041,2.95,.11,.17,iron)
  for x in [.83,1.14]:cyl(x,.68,1.31,.034,1.31,steel)
  for h in seq(-.69,6,.239):box(.77,-1.08,h,.76,.15,.18,steel)
  with at(-.43,-1.01,.17,tilt=90):
   for r,d,z,c in [(.76,.13,0,slate),(.682,.27,.12,silver),(.589,.079,.39,steel),(.48,.021,.468,dark),(.207,.05,.48,brass)]:cyl(0,0,z,r,d,c,48)
   for t in range(8):cyl(.633*sin(t*pi/4),.633*cos(t*pi/4),.389,.029,.023,dark,12)
   point('wheel',0,0,.51)
  point('sat',.694,-.36,.93)
  with at(-.179,-.201,-1.24,tilt=148):
   for r,z,h,c in [(.842,0,.44,slate),(.78,.44,1.11,silver),(.754,1.55,.25,dark),(.721,1.8,.081,steel),(.642,1.881,.035,black),(.532,1.918,.031,window),(.413,1.95,.017,blue),(.35,1.97,.023,dark)]:
    cyl(0,0,z,r,h,c,44)
   for z in seq(.71,6,.119):hoop(0,0,z,.784,.021,iron)
   point('scope',0,0,2)
def ocean():
 global angle,elevation
 angle,elevation=25,26
 slab(15,8.4,'607e85')
 for i in range(106):
  x=random.uniform(-7.1,7.1);y=random.uniform(-3.76,3.76)
  if abs(y+2.11+.54*sin(x))>.72:
   ball(x,y,.024,random.uniform(.09,.65),random.choice([iron,'596f77','8a9993','708280']),random.uniform(.3,.73),10)
 def line(x):return (x,-2.11-.54*sin(x),.252)
 path([line(-7.5+i*.15) for i in range(101)],.187,black,18)
 path([(x,-2.11-.54*sin(x),.434) for x in seq(-7.5,101,.15)],.022,ochre)
 point('subsea',*line(-4.8))
 with at(*line(4.59),angle=3):
  for a,b,r,c in [(-1.58,1.58,.268,iron),(-1.046,1.046,.398,copper),(-.71,.71,.463,steel)]:
   pipe((a,0,.14),(b,0,.14),r,c,32)
  for v in [-1,1]:
   for i in [1.13,1.26,1.39]:pipe((i*v,0,.14),((i+.048)*v,0,.14),.311,ochre,18)
   for t in [.59,.49]:pipe((t*v,0,.14),((t+.04)*v,0,.14),.471,silver,24)
  point('amp',0,0,.59)
 with at(-.66,.68,1.46,angle=3):
  for x in [-2.5,2.5]:
   for y in [-1.3,1.3]:cyl(x,y,0,.105,2.76,silver)
   for z in [.19,2.46]:pipe((x,-1.36,z),(x,1.36,z),.102,iron)
   for z in [.74,1.64]:
    pipe((x,-.41,z),(x,.72,z),.48,slate,24)
  for y in [-1.3,1.3]:
   for z in [.1,2.37]:pipe((-2.57,y,z),(2.57,y,z),.12,silver)
   box(0,y,.0,5.43,.29,.19,black,.14)
  for y in [-.65,.52]:
   pipe((-1.886,y,1.34),(1.891,y,1.34),.537,steel,32)
   for x in [-1.23,-1.036,.64,1.24]:pipe((x,y,1.34),(x+.091,y,1.34),.56,iron,24)
  for x in [-1.78,1.78]:
   with at(x,-1.26,1.32,tilt=90):
    cyl(0,0,-.66,.711,.7,iron)
    cyl(0,0,.04,.668,.07,dark)
    for t in range(5):
     with at(angle=t*72):box(.349,0,.12,.521,.201,.08,steel,.076)
    cyl(0,0,.19,.219,.08,ochre)
    for r in [.36,.65]:hoop(0,0,.251,r,.03,silver,24)
    for t in range(4):
     with at(angle=t*45):box(0,0,.28,1.36,.036,.018,silver)
    if x>0:point('prop',0,0,.28)
  box(0,0,2.29,5.71,3.04,.83,'eeb528',.34)
  box(0,0,3.13,3.29,2,.09,iron,.24)
  for x in [-2.15,2.15]:fan(x,0,3.12,.561)
  for x in [-1.52,1.52]:box(x,0,2.27,.209,3.091,.92,slate)
  for x in [-.72,.72]:
   pipe((x,-1.48,1.78),(x,-1.78,1.78),.26,dark,24)
   pipe((x,-1.78,1.78),(x,-1.82,1.78),.214,sky,24)
  for y,r,c in [(-1.76,.47,iron),(-1.89,.371,black),(-2.01,.259,blue)]:
   pipe((0,-.77,1.239),(0,y,1.239),r,c,24)
  armpts=[(0,-1.18,.41),(-.46,-2.29,.62),(.26,-3.21,-.68),(.32,-3.39,-.89)]
  path(armpts,.125,ochre)
  for p in armpts:ball(*p,.205,iron)
  for i in [-1,1]:path([armpts[-1],(.32+i*.251,-3.42,-.98),(.32+i*.16,-3.45,-1.32)],.056,silver)
  path([(0,0,3.22),(0,0,3.96),(-.4,.2,4.42),(-1.76,.31,4.55),(-3.41,1.09,4.007),(-4.66,1.49,4.14),(-5.78,1.51,5.16)],.107,dark)
  point('rov',-.22,-.36,3.25)


# Emit a single small manifest so that both interfaces use identical anchors.
# Rebuilding a subset retains the other plates' coordinates.
scenes={fn.__name__:fn for fn in (
 campus,lab,renewable,works,port,rail,orbit,ocean,farm,clinic,fab,cells,
 phone,thermal,dam,network,lng,membrane
)}

def main(keys):
 unknown=set(keys)-set(scenes)
 if unknown:raise ValueError(f'Unknown scene(s): {sorted(unknown)}')
 manifest=dest/'anchors.js'
 prefix='// Generated by _tools/build-scenes.py. Percentages from top left.\nconst sceneAtlas = '
 data=json.loads(manifest.read_text().removeprefix(prefix)) if manifest.exists() and keys else {}
 for name in keys or scenes:
  data[name]=render(name,scenes[name])
 manifest.write_text(prefix+json.dumps(dict(sorted(data.items())),indent=1)+'\n')

if __name__=='__main__':
 main(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
