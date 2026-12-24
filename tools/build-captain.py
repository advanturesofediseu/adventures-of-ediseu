# Build the Guard Captain from profiles measured in the 1024x1536 reference.
import numpy as np, json, struct, sys, random
from math import *
from collections import defaultdict
random.seed(125)
def world(x,y,z):return np.array([x-482,1482-y,z])*.00130
parts=defaultdict(lambda:[[],[]])
def grid(m,b,n,h,point,flip=False):
 v,f=parts[m];start=len(v)
 for j in range(h+1):
  for i in range(n+1):
   p,q=point(i/n,j/h);k=len(v)
   bone=b(*p) if callable(b) else b
   if type(bone) is int:bone=(bone,0,1.)
   v.append([*world(*p), (q[0]+.5)/1024,(q[1]+.5)/1536,*bone])
   if i*j:
    a=k-n-2
    f.extend([(a,a+1,k-1),(a+1,k,k-1)] if flip else [(a,k-1,a+1),(a+1,k-1,k)])
def clamp(t):return min(1,max(0,t))
def lerp(a,b,t):return a+(b-a)*t
def patch(x,y,w,h):return lambda u,v:(x+u*w,y+v*h)
hair=patch(447,40,56,13)
wool=patch(624,292,80,85)
strip=patch(645,328,56,62)
leather=patch(313,987,112,62)
bronze=patch(379,392,136,96)
steel=patch(792,990,70,37)
skin=patch(448,202,62,24)
gold=patch(391,355,12,17)
wood=patch(182,1130,10,221)
def torso(x,y,z):return (1,0,clamp((595-y)/106))
def neck(x,y,z):return (2,1,clamp((245-y)/68))
def rings(m,b,rows,n,back,mod=None,front=None):
 # Profile: y, horizontal center, radius, depth, forward displacement
 def surface(u,v):
  i=min(int(v*(len(rows)-1)+.00001),len(rows)-1)
  y,c,r,d,z=rows[i]; t=pi*(u-.5);x=c+r*sin(t);z+=d*cos(t)
  if rear:z-=2*d*cos(t)
  if mod:x,y,z=mod(x,y,z,t,rear,v)
  uv=back(u,v) if rear else front(x,y,u,v) if front else (x,y)
  return (x,y,z),uv
 for rear in (False,True):grid(m,b,n if not rear else max(5,n//2),len(rows)-1,surface,rear)
def oval(m,b,x,y,z,a,h,d,back,n=9,k=6,front=None):
 rings(m,b,[(y-h*cos(pi*i/k),x,a*max(.012,sin(pi*i/k)),d*max(.012,sin(pi*i/k)),z) for i in range(k+1)],n,back,None,front)
def interp(rows,y):
 for l,r in zip(rows,rows[1:]):
  if y<=r[0]:return [y]+[lerp(a,b,clamp((y-l[0])/(r[0]-l[0]))) for a,b in zip(l[1:],r[1:])]
 return rows[-1]
def gauss(x,y,w,h):return exp(-((x/w)**2+(y/h)**2))
head=[(31,484,2,4,-9),(37,484,30,42,-9),(51,483,55,65,-6),(72,482,65,78,-3),(94,482,64,82,0),(119,482,62,82,0),(134,482,61,79,2),(159,482,59,73,6),(177,482,51,61,14),(191,482,34,48,25),(200,482,12,22,34),(202,482,1,2,39)]
def sculpt(x,y,z,t,rear,v):
 X=x-483;A=abs(X)
 if rear:return x,y,z-2*sin(t*23+v*19)
 z+=9*gauss(X,y-108,10,27)+16*gauss(X,y-119,11,9)+8*gauss(A-10,y-120,6,5)
 z+=8*gauss(A-26,y-86,21,6)-8*gauss(A-26,y-100,13,6)+10*gauss(A-38,y-115,16,11)
 z+=12*gauss(X,y-140,29,10)+15*gauss(X,y-170,26,22)+6*gauss(A-40,y-157,16,23)
 z+=min(1,max(0,(y-149)/11))*1.2*sin(31*t+v*6)
 return x,y,z
rings('01 Face',2,[interp(head,y) for y in range(31,203,3)],44,hair,sculpt)
for s in [-1,1]:
 oval('01 Face',2,482+65*s,140,0,10,25,15,skin)
 oval('01 Face',2,482+65*s,142,11,6,16,5,skin)
rings('01 Face',neck,[(135,482,45,54,-9),(196,482,53,58,-10),(236,482,58,64,-11),(267,482,89,80,-15)],19,skin,None,lambda x,y,u,v:(min(529,max(435,x)),min(y,237)))
# Lock clusters follow the hairline and continue around the occiput.
for level,count in enumerate([16,19,18,17]):
 for i in range(count):
  a=2*pi*(i+random.random()*.45)/count
  f=cos(a)
  if level>0 and f>[1,.48,.23,-.12][level]:continue
  y=[48+7*(1-f),83,113,162][level]+random.uniform(-7,7)
  x=482+[46,62,64,61][level]*sin(a)
  z=[54,73,75,69][level]*f-7
  oval('Curls',2,x,y,z,random.uniform(8,15),random.uniform(11,18)+level*4,14,hair,6,5,lambda x,y,u,v:hair(u,v))
for i in range(21):
 a=2*pi*i/21
 oval('Curls',2,483+29*sin(a),39+random.random()*6,-7+33*cos(a),13,random.uniform(10,16),16,hair,6,4,lambda x,y,u,v:hair(u,v))
# Back of mantle and hem
def cape(u,v):
 a=2*u-1
 x=482+a*(220+136*sin(1.69*v))+17*sin(4*v)
 y=289+v*(1026-163*abs(a)**2)+12*sin(13*u+2*v)+4*sin(72*u)
 z=-174+129*abs(a)**3-62*v+77*v*a*a+(13+13*v)*sin(58*u+3*v)+8*sin(105*u-7*v)
 return (x,y,z),strip(.5+.45*sin(4*pi*u),.5-.49*cos(6*pi*v))
grid('Oxblood mantle',lambda x,y,z:(3,1,clamp((y-290)/280)),85,21,cape,True)
def hem(u,v):
 (x,y,z),_=cape(u,.938+.053*v)
 return (x,y,z-4),(648+124*(u*10%1),402+54*v)
grid('Oxblood mantle',3,260,3,hem,True)
def fold(x,y,z,t,r,v):
 w=sin(16*t+2*v)*3+2*cos(27*t-v*3)
 return x+w*sin(t),y,z+w*cos(t)*(-1 if r else 1)
# Legs, wrapped boots and turned toes
for s in [-1,1]:
 def sx(x):return x if s<0 else 960-x
 leg=[(746,363,86,96,0),(894,367,83,92,-2),(969,364,83,88,0),(1030,358,83,85,6),(1053,356,73,78,5),(1076,350,57,68,2),(1093,350,56,63,2),(1120,347,48,59,3)]
 rings('Trousers',0,[(y,sx(x),r,d,z) for y,x,r,d,z in leg],14,leather,fold,lambda x,y,u,v:(x if s<0 else min(x,584),y))
 boot=[(1071,350,51,61,0),(1090,350,57,61,0),(1117,346,54,65,0),(1149,343,57,65,1),(1195,339,55,60,-1),(1246,334,48,56,-3),(1290,330,40,48,-2),(1330,326,39,44,0),(1364,324,35,43,1),(1381,322,40,49,5),(1398,320,36,51,13),(1414,316,42,70,30),(1438,306,54,99,49),(1453,302,58,111,58),(1473,300,58,110,58),(1482,300,57,109,58),(1482,300,1,2,59)]
 rings('Cross-laced boots',0,[(y,sx(x),r,d,z) for y,x,r,d,z in boot],19,patch(315,1101,41,238),None,lambda x,y,u,v:(x if s<0 else 960-x,min(y,1476)))
 for y0,dir in [(1112,1),(1135,-1),(1235,-1),(1295,1),(1337,-1)]:
  def wrap(u,v):
   a=2*pi*(u-.5);y=y0+dir*30*sin(a)+v*12;_,x,r,d,z=interp(boot,y)
   return (sx(x)+(r+3)*sin(a),y,z+(d+3)*cos(a)),(306+62*u,1259-14*u+12*v)
  grid('Cross-laced boots',0,24,1,wrap)
# Tunic and split skirt
rings('Woven linen',0,[(718,466,155,127,0),(782,466,172,137,4),(860,466,191,142,7),(894,466,194,144,7),(909,466,194,144,7),(910,466,179,126,6)],28,patch(305,799,100,94),fold,lambda x,y,u,v:(x if x<593 else 1186-x,y))
cuirass=[(242,480,80,65,0),(278,480,148,96,0),(327,475,162,119,0),(382,472,149,133,0),(450,471,143,129,0),(520,470,139,117,0),(552,470,137,111,0),(590,470,144,115,0),(635,471,157,124,0),(716,473,180,137,1),(783,474,199,147,0),(795,474,201,149,0),(797,474,170,125,0)]
def scales(x,y,z,t,r,v):
 w=1.7*cos(2*pi*(y+3*cos(2*pi*(x-400)/21))/25)
 return x+w*sin(t),y,z+w*cos(t)*(-1 if r else 1)
rings('Burnished scales',torso,[interp(cuirass,y) for y in range(242,798,6)]+cuirass[-2:],46,bronze,scales,lambda x,y,u,v:(x if x<600 or y<650 else 1200-x,y))
rings('Broad belt',0,[(531,470,144,123,0),(543,470,155,129,0),(575,470,155,132,0),(594,470,156,134,0),(603,470,153,129,0)],27,patch(395,551,60,34))
for x,y,r,z in [(382,566,17,110),(471,574,23,133)]:
 oval('Sun clasps',0,x,y,z,r,r,9,gold,13,10)
# Hands, bracers and sleeves
rings('Woven linen',1,[(273,320,15,32,-7),(327,310,62,72,0),(389,288,65,77,0),(449,263,72,74,8),(492,252,67,71,43),(542,240,52,66,49),(562,237,21,35,60)],20,patch(266,409,34,66),fold,lambda x,y,u,v:(max(x,234),y))
rings('Woven linen',1,[(271,653,17,33,-6),(326,669,70,82,-3),(384,700,75,80,0),(454,726,72,77,3),(521,737,55,68,20),(550,738,47,63,29),(561,738,30,41,30)],19,patch(266,409,34,66),fold)
rings('Engraved bracers',0,[(456,209,24,48,185),(472,212,36,63,149),(487,211,48,88,134),(512,209,61,105,97),(540,209,59,84,88),(564,211,44,54,73),(575,222,14,27,66)],19,patch(698,561,42,42))
rings('Engraved bracers',0,[(513,739,47,64,41),(530,738,50,70,59),(547,735,46,62,85),(610,717,36,49,150),(633,713,35,46,177),(648,711,30,40,190)],18,patch(698,561,42,42))
# Brooch mantle wraps neck and falls into a sweeping fold over shield arm.
rings('High collar',1,[(219,483,74,77,-9),(229,483,81,86,-8),(267,483,97,104,1),(294,483,90,99,8)],24,wool,None,lambda x,y,u,v:(x,max(241,y)))
rings('Oxblood mantle',1,[(217,489,85,68,-37),(235,490,127,102,-42),(262,490,205,127,-47),(301,490,225,138,-59),(350,490,225,116,-59)],31,wool,fold,lambda x,y,u,v:(x,max(y,253)))
def shawl(u,v):
 a=(u-.5)*pi
 w=sin(a); x=482+lerp(78,245+72*w,v**.62)*w+11*v
 end=325+148*clamp((w+.31)*1.5)+21*sin(6*w)
 y=223+57*cos(a)**4+v*(end-223-57*cos(a)**4)+v*15*sin(a*5)
 z=cos(a)*(112+51*v)+10*sin(17*v+3*a)+8-40*abs(w)**6
 return (x,y,z),(min(x,676+.53*(y-249)) if x>600 else x,min(y,476) if x>600 else y)
grid('Oxblood mantle',1,52,11,shawl)
# Outer shoulder rolls
for side in [-1,1]:
 rows=[(240,365,11,12,-19),(254,360,49,75,-20),(280,337,65,103,-11),(306,320,66,119,1),(332,309,58,110,4),(369,285,51,91,-5),(406,268,42,81,-10)] if side<0 else [(237,615,14,19,-26),(254,642,62,81,-21),(288,662,71,105,-17),(337,684,79,122,-14),(406,709,86,124,-7),(450,726,93,119,-5),(482,728,98,113,-4),(505,732,97,103,-7)]
 def safe(x,y,u,v):
  if side<0:return max(x,319-.56*(max(y,257)-249)),max(257,y)
  yy=max(y,262)
  return min(x,682+(yy-251)*.53),yy
 def roll(x,y,z,t,r,v):
  w=sin(25*v+3*t)*6
  return x+w*sin(t),y+cos(t)*(-35 if side<0 else -15)*v,z+w*cos(t)
 rings('Oxblood mantle',1,rows,24,wool,roll,safe)
for x,y,r,z in [(388,286,23,151),(589,288,27,143)]:
 oval('Sun clasps',1,x,y,z,r,r*.94,12,gold,16,10)
# The heirloom held between the two mantle fastenings
for side in [-1,1]:
 def chain(u,v):
  t=2*pi*u
  return (480+side*96*(1-v)+2.8*sin(t),295+109*v**.77,162+34*sin(v*pi*.71)+2.8*cos(t)),(386+6*u,274+8*v)
 grid('Sun clasps',1,6,18,chain)
oval('Sun clasps',1,480,418,188,27,28,8,gold,20,12,lambda x,y,u,v:(388+(x-480)*.75,286+(y-418)*.68))
oval('Sun clasps',1,480,394,191,5,7,4,gold,6,6,lambda x,y,u,v:gold(u,v))
# Iron spear, ferrules and haft
def pole(y):return 211-(y-249)*.0205
rings('Ash spear',0,[(y,pole(y),r,r,231) for y,r in [(235,7),(300,10),(402,10),(463,10),(755,9),(1289,9),(1394,10),(1476,9),(1478,.4)]],10,wood,None,lambda x,y,u,v:wood(.5+.44*sin(pi*(u-.5)),v))
for y0,h in [(272,11),(309,24),(344,24),(1397,24)]:
 rings('Sun clasps',0,[(y0+d*h,pole(y0+d*h),r,r,231) for d,r in [(0,10),(.12,13),(.25,11),(.79,11),(.9,13),(1,10)]],12,gold,None,lambda x,y,u,v:(209+19*(u-.5),y))
rings('Leaf spearhead',0,[(90,218,.1,.1,231),(152,215,12,7,231),(221,212,22,10,231),(240,211,12,9,231),(262,210,7,8,231),(276,210,11,11,231)],2,patch(207,175,11,42))
oval('01 Face',0,201,484,225,38,47,28,skin,12,9)
for i in range(4):
 oval('01 Face',0,197,453+20*i,248,32-i,12,17,skin,11,6)
oval('01 Face',0,222,451,235,17,17,19,skin)
# Sidearm
rings('Sword belt',torso,[(y,x,r,r,166+(y-520)*.15) for x,y,r in [(540,520,4),(540,525,16),(541,544,17),(543,548,11),(556,595,11),(557,600,32),(558,610,33),(562,614,19),(575,662,21),(607,791,16),(611,807,15),(614,831,8),(615,842,.2)]],13,leather)
# Shield is a dished oval, with a turned edge and brass rivets.
def shield(u,v):
 a=pi*2*u
 r=.002+.998*v
 x=768+159*r*sin(a)+7*r*cos(a);y=913-277*r*cos(a)
 z=222+58*(1-r*r)+5*gauss(x-780,y-870,100,80)-.16*(x-768)
 return (x,y,z),(x,y)
grid('Boar shield',0,64,14,shield,True)
def rear(u,v):
 (x,y,z),uv=shield(u,v)
 return (x,y,z-18),leather(.5+.47*v*sin(u*2*pi),.5-.47*v*cos(u*2*pi))
grid('Shield lining',0,64,6,rear)
def flange(u,v):
 (x,y,z),uv=shield(u,.987+.013*sin(v*pi))
 return (x,y,z+4-26*v),gold(u,v)
grid('Sun clasps',0,64,4,flange)
for i in range(24):
 (x,y,z),_=shield(i/24,.959)
 oval('Sun clasps',0,x,y,z+1,4.3,4.3,4.3,gold,5,4,lambda x,y,u,v:gold(u,v))
oval('01 Face',0,703,679,244,43,46,37,skin,14,9)
for i in range(4):
 oval('01 Face',0,683+i*16,710-i*i*1.5,271,10,36,14,skin,8,6)
oval('01 Face',0,660,692,262,12,31,13,skin,8,5)
# Export glTF, preserving separate named surfaces and a small skin.
buf=bytearray()
g=dict(asset=dict(version='2.0',generator='Adventures of Ediseu | Guard Captain'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name='Captain of Colchis',children=[1])],buffers=[],bufferViews=[],accessors=[],images=[],samplers=[dict(wrapS=33071,wrapT=33071)],textures=[dict(source=0,sampler=0)],materials=[],skins=[],animations=[],meshes=[])
def view(d):
 while len(buf)%4:buf.append(0)
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d)))
 buf.extend(d);return len(g['bufferViews'])-1
def acc(data,kind,typ=5126,bounds=False):
 a=np.ascontiguousarray(data,dtype={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[typ])
 rec=dict(bufferView=view(a.tobytes()),componentType=typ,count=len(a),type=kind)
 if bounds:rec.update(min=a.min(axis=0).reshape(-1).tolist(),max=a.max(axis=0).reshape(-1).tolist())
 g['accessors'].append(rec)
 return len(g['accessors'])-1
g['images'].append(dict(mimeType='image/jpeg',bufferView=view(open(sys.argv[1],'rb').read())))
pivots=[np.zeros(3),world(471,558,0),world(482,194,0),world(482,340,-127)]
ib=[]
for i,(name,par) in enumerate([('Root',0),('Chest',0),('Head',1),('Train',1)]):
 g['nodes'].append(dict(name=name,translation=(pivots[i]-pivots[par]).tolist()))
 if i:g['nodes'][par+1].setdefault('children',[]).append(i+1)
 inv=np.eye(4);inv[3,:3]=-pivots[i];ib.append(inv)
g['skins'].append(dict(name='Captain',skeleton=1,joints=[1,2,3,4],inverseBindMatrices=acc(ib,'MAT4')))
clip=dict(name='Wounded stranger | Breathing',channels=[],samplers=[])
times=acc([0,.68,1.41,2.15,3.12,4.1,5.1],'SCALAR',bounds=True)
for bone,axis,angles in [(2,0,[.036,.018,.029,.05,.039,.021,.036]),(3,0,[.11,.075,.046,.068,.15,.156,.11]),(4,0,[-.03,-.01,-.024,-.066,-.043,-.034,-.03])]:
 q=np.zeros((len(angles),4));q[:,axis]=np.sin(np.array(angles)/2);q[:,3]=np.cos(np.array(angles)/2)
 clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=bone,path='rotation')))
 clip['samplers'].append(dict(input=times,output=acc(q,'VEC4'),interpolation='LINEAR'))
g['animations'].append(clip)
total=0
for name,(vertices,indices) in parts.items():
 a=np.array(vertices);p=a[:,:3];f=np.array(indices);norm=np.zeros_like(p)
 tri=p[f];cross=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
 valid=np.linalg.norm(cross,axis=1)>1e-13;f=f[valid];cross=cross[valid]
 for k in range(3):np.add.at(norm,f[:,k],cross)
 norm[np.linalg.norm(norm,axis=1)<1e-12]=[0,0,1]
 norm/=np.linalg.norm(norm,axis=1)[:,None]
 j=np.zeros((len(p),4));j[:,:2]=a[:,5:7];w=np.zeros_like(j);w[:,0]=a[:,7];w[:,1]=1-w[:,0];j[w==0]=0
 attrs=dict(POSITION=acc(p,'VEC3',bounds=True),NORMAL=acc(norm,'VEC3'),TEXCOORD_0=acc(a[:,3:5],'VEC2'),JOINTS_0=acc(j,'VEC4',5121),WEIGHTS_0=acc(w,'VEC4'))
 metal=name in ('Boar shield','Burnished scales','Engraved bracers','Sun clasps','Leaf spearhead')
 g['materials'].append(dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),roughnessFactor=.57 if metal else .94,metallicFactor=.29 if metal else 0)))
 g['nodes'][0]['children'].append(len(g['nodes']))
 g['nodes'].append(dict(name=name,mesh=len(g['meshes']),skin=0))
 g['meshes'].append(dict(name=name,primitives=[dict(attributes=attrs,indices=acc(f.flatten(),'SCALAR',5123),material=len(g['materials'])-1)]))
 total+=len(f)
while len(buf)%4:buf.append(0)
g['buffers']=[dict(byteLength=len(buf))]
d=json.dumps(g,separators=(',',':')).encode()
d+=b' '*(-len(d)%4)
open(sys.argv[2],'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(d)+len(buf),len(d),b'JSON')+d+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(len(parts),'surfaces',total,'triangles',len(buf),'bytes')
