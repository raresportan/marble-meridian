from PIL import Image,ImageDraw,ImageFilter
import numpy as np,random,math
from math import sin,cos,pi
w,h=2560,1600
y,x=np.mgrid[:h,:w].astype('f')
def mix(a,c,f):return a+(np.array(c,dtype='f')-a)*np.clip(f,0,1)[...,None]
def noise(s,t):
 return np.array(Image.fromarray(rng.normal(size=(max(1,h//t),max(1,w//s))).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
def field(s,t):
 return sum(noise(max(1,s>>j),max(1,t>>j))*.57**j for j in range(7))
def poly(*p,k):d.polygon(p,k)
def oval(X,Y,a,b,k):d.ellipse((X-a,Y-b,X+a,Y+b),k)
def line(a,b,k,r=2):d.line((a,b),k,r)
def quad(X,Y,W,H,k):d.rectangle((X,Y,X+W,Y+H),k)
def leaves(X,Y,a,b,k):
 for j in range(25):
  t=R(0,6.28);r=R(.3,1);u=R(.12,.45)
  oval(X+a*r*sin(t),Y+b*r*cos(t),a*u,b*u,k)
def cypress(X,Y,H):
 k=pick(['#225854','#1d5351','#235752','#346958'])
 line((X,Y),(X,Y-H*.75),'#674c37',max(2,int(H/20)))
 for i in range(15):
  a=H*.092*(1-i/16)**.64
  oval(X+R(-2,2),Y-H*(.2+i*.05),a,H*.09,k)
  oval(X-a*.64,Y-H*(.2+i*.05),a*.44,H*.064,'#607e4b')
def terrace(X,Y,width,depth,flower):
 # Carry the entire footprint into the cliff, then soften the masonry with rock and vines.
 L=X-9;B=X+width+9;bottom=min(940,Y+depth)
 r=random.Random(int(71*X+Y))
 # Broken limestone faces flare out into the existing headland.
 poly((L,Y),(B,Y),(B+8,Y+44),(B+42,bottom-34),(B-26,bottom),(L-28,bottom-12),k='#a99e87')
 for j in range(6):
  a=L+(B-L)*j/6
  b=a+(B-L)/6+8
  z=bottom-r.uniform(0,37)
  dx=r.uniform(-18,20)
  poly((a,Y+12),(b,Y+12),(b+dx+8,z-25),(a+dx,z),(a-12,z-17),k=r.choice(['#c6af8a','#eac896','#87968f','#c4b8a5','#f2d8ab']))
 for i in range(int(depth*width/520)):
  a=r.uniform(L-10,B+9);b=r.uniform(Y+47,bottom)
  u=r.uniform(12,46);v=r.uniform(7,31)
  poly((a-u,b+5),(a-u*.6,b-v*.5),(a+u*.36,b-v),(a+u,b-9),(a,b+v*.5),k=r.choice([(255,222,171,120),(68,101,118,92),(255,241,192,87)]))
  line((a-u*.6,b-v*.5),(a+u*.36,b-v),(255,238,193,141),2)
 for j in range(4):
  a=r.uniform(L,B);b=r.uniform(Y+48,bottom)
  for i in range(16):
   oval(a+r.uniform(-17,17),b+r.uniform(-7,7),7,5,r.choice(['#54785f','#69824f','#829352']))
 quad(L,Y,B-L,29,'#c79f73')
 quad(L+width*.62,Y,B-L-width*.62,29,'#8e9082')
 for j in range(2):
  line((L,Y+11+j*14),(B,Y+11+j*14),'#e1cc9f',2)
  for a in range(int(L+8+j*14),int(B),29):line((a,Y+11+j*14),(a,Y+24+j*14),'#917e65',1)
 quad(L-3,Y-2,B-L+6,7,'#ffe5b6')
 quad(X,Y-3,width,5,'#78674f')
 for i in range(30):
  a=r.uniform(L,B);b=Y+r.uniform(25,41)
  oval(a,b,r.uniform(7,18),r.uniform(5,13),r.choice(['#486754','#638658','#829152']))
 for a in [r.choice([L+6,B-8])]:
  for i in range(24):
   b=Y+r.uniform(-4,49)
   oval(a+r.uniform(-10,10),b,7,6,'#39735a')
  for i in range(14):oval(a+r.uniform(-8,7),Y+r.uniform(-3,34),4,5,flower)
  for j in range(r.randint(1,8)):
   for i in range(11):
    oval(a+j*2+r.uniform(-9,8),Y+37+9*j+r.uniform(-7,7),5,7,'#337050')
    oval(a+j*2+r.uniform(-7,8),Y+37+9*j+r.uniform(-7,7),3,5,flower)
def villa(X,Y,s,roof):
 def p(a,b):return X+a*s,Y+b*s
 H=R(46,102)
 poly(p(0,0),p(0,-H),p(48,-H-12),p(48,0),k=pick(['#fff9e7','#fcecd1','#fffdf0','#ffe9c9']))
 poly(p(48,0),p(48,-H-12),p(80,-H),p(80,0),k=pick(['#96b3bb','#aac1c4','#d2c2b9']))
 poly(p(-4,-H),p(25,-H-16),p(61,-H-24),p(48,-H-9),k=roof)
 poly(p(48,-H-9),p(61,-H-24),p(84,-H),k='#a85f41')
 for i in range(2):
  for j in range(int(H//29)):
   quad(*p(8+i*21,-H+9+28*j-5*i),8*s,14*s,pick(['#37748b','#255868','#608197']))
   quad(*p(55+i*12,-H+5+27*j+i*5),4*s,12*s,'#607f8e')
def dome(X,Y,s,k):
 oval(X,Y-90*s,48*s,56*s,k)
 oval(X-12*s,Y-100*s,33*s,42*s,'#4ba2c3')
 oval(X-21*s,Y-113*s,17*s,22*s,'#78c8d6')
 quad(X-48*s,Y-89*s,96*s,90*s,'#fff8df')
 quad(X+16*s,Y-89*s,32*s,90*s,'#b1c6c7')
 for i in range(4):
  a=X+(-34+i*22)*s;oval(a,Y-62*s,6*s,9*s,'#286683');quad(a-6*s,Y-62*s,12*s,29*s,'#286683')
 line((X,Y-160*s),(X,Y-146*s),'#a67d42',3)
 oval(X,Y-160*s,4*s,4*s,'#d7a140')
def boat(X,Y,s):
 line((X,Y),(X,Y-124*s),'#6b7779',max(1,int(s*3)))
 poly((X-3*s,Y-117*s),(X-4*s,Y-9*s),(X-54*s,Y-11*s),k='#fffbea')
 poly((X+3*s,Y-98*s),(X+5*s,Y-9*s),(X+36*s,Y-14*s),k='#f4ce98')
 poly((X-57*s,Y-4*s),(X+43*s,Y-5*s),(X+26*s,Y+7*s),(X-36*s,Y+6*s),k='#235875')
 for i in range(38):
  a=R(-29,21)*s;b=R(9,65)*s;line((X+a,Y+b),(X+a+R(3,25)*s,Y+b),'#d0efde',2)
def paint(n):
 global d,rng,R,pick
 rng=np.random.default_rng(411+n)
 random.seed(421+n);R=random.uniform;pick=random.choice
 top,edge,water,foam,flower,roof=[
 ((88,176,213),(255,241,207),(19,135,166),(73,218,206),'#ed4774','#d57c4c'),
 ((249,164,108),(255,238,167),(48,132,161),(243,169,114),'#f68824','#c15531'),
 ((137,153,220),(255,213,216),(55,119,166),(116,176,215),'#ba64ec','#795789'),
 ((67,183,181),(252,240,184),(6,105,127),(97,204,165),'#ff6547','#db6741')][n]
 hor=677
 a=mix(np.array(top),edge,(y/hor)**.72)
 v=field(257,98);u=field(83,46)
 a=mix(a,(255,254,232),((v+.3*u-.26)*.89)*np.clip(y/230,0,1))
 sx=410 if n%2==0 else 2144;sy=[379,446,364,300][n]
 dist=np.hypot(x-sx,y-sy)
 a=mix(a,(255,240,181),np.exp(-dist/265)*.94)
 a=mix(a,(255,254,230),dist<108)
 sea=mix(np.array(water),foam,(y-hor)/649+.14*v)
 ripple=field(112,6)
 sea=mix(sea,(207,241,229),.062*ripple+np.exp(-abs(y-hor)/84)*.43)
 sea=mix(sea,(255,247,189),np.exp(-abs(x-sx)/143)*.58)
 a=np.where((y>=hor)[...,None],sea,a)
 for j in range(3):
  ridge=field(211,77)[0]
  crest=hor-94+j*52-abs(x[0]-1280)*.061+ridge*37+np.sin(x[0]/195+n*2)*65
  seaedge=hor+j*36+(x[0]-1300)**2*.000045*j
  m=mix(np.array([53,130,150]),edge,.8-j*.2+.061*u+.12*v)
  a=np.where(((y>crest)&(y<seaedge))[...,None],m,a)
 im=Image.fromarray(np.uint8(a.clip(0,255)));d=ImageDraw.Draw(im,'RGBA')
 for i in range(4100):
  X=R(0,w);Y=R(hor,1470);a=R(2,34)
  if i%2:X=R(sx-44,sx+44)+R(-.26,.26)*(Y-hor)
  line((X,Y),(X+a,Y), (255,255,225,int(R(41,218))),int(R(1,4)))
 # Mediterranean headlands
 for side in [0,1]:
  if side:im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT);d=ImageDraw.Draw(im,'RGBA')
  height=R(320,493) if side==n%2 else R(485,626)
  length=R(357,564)
  for j in range(105):
   X=length*(1-j/105);Y=908-height*(1-X/length)**.64+R(-31,45)
   a=R(18,70)
   poly((X-a,Y),(X,Y-41),(X+a,Y+27),(X+R(12,65),941),(X-a-26,947),k=pick(['#728996','#a6b0ad','#b8aba0','#8a938c']))
   poly((X-a,Y),(X,Y-41),(X+9,Y+41),(X-20,910),(X-a-22,947),k=pick(['#ffe4b6','#f3ce9f','#ebbe88','#f4ddbb']))
   leaves(X,Y,a,23,pick(['#52846b','#5b8467','#88924f']))
  # wind-carved strata and hanging gardens
  for k in range(170):
   X=R(0,length*.97);topline=915-height*(1-X/length)**.64
   Y=R(topline,944);u=R(12,75);t1=R(6,47)
   poly((X-u,Y),(X-u*.6,Y-t1),(X+u*.36,Y-t1*.6),(X+u,Y+8),(X,Y+t1),k=pick([(246,202,155,95),(68,101,118,65),(255,241,192,87)]))
   line((X-u*.54,Y-t1),(X+.28*u,Y-t1*.64),(255,233,192,148),2)
   if k%4==0:
    leaves(X,Y,u*.53,12,pick(['#486754','#638658','#96a54b']))
    for j in range(8):line((X+j*3,Y),(X+j*3,R(Y,Y+43)),(67,109,66,154),3)
  for k in range(7):
   X=R(0,length*.7);Y=900-height*(1-X/length)**.64
   for i in range(5):
    leaves(X+i*4,Y+i*16,22-i*3,20-i*3,'#377556')
    leaves(X+i*4-7,Y+i*16,14-i*2,15-i*2,flower)
  if n==1:
   for j in range(3):
    X=j*141;Y=639
    d.arc((X,Y,X+141,Y+207),180,360,'#bd865e',17)
    quad(X,Y+103,16,183,'#b67b50')
    quad(X+125,Y+103,16,183,'#d7a37a')
   quad(0,622,425,26,'#d7a37a')
   quad(0,618,425,8,'#ffe7b0')
  # Each level has a horizontal landing with its seaward end embedded in rock.
  # Paint from the ridge down so lower roofs overlap the retaining walls.
  def landing(X):
   return 893-height*(1-min(.99,X/length))**.64
  for j in range(3):
   X=-28+75*j;Y=landing(X+30)
   terrace(X,Y,72,177,flower)
   villa(X,Y,.9,roof)
   cypress(X+65,Y,R(102,169))
  if n==3:
   Y=landing(152)-24
   terrace(106,Y,184,275,flower)
   quad(101,Y-9,194,10,'#ffe4b2')
   for k in range(6):
    quad(121+26*k,Y-180,17,172,'#ffecbb');quad(135+26*k,Y-180,5,172,'#be997d')
    quad(112+26*k,Y-187,36,21,'#ffdfa1')
   poly((96,Y-186),(190,Y-240),(305,Y-186),k='#fff3c9')
   end=290
  elif side==n%2:
   Y=landing(121)
   terrace(89,Y,122,211,flower)
   dome(150,Y,1.27,'#28729e')
   end=211
  else:
   Y=landing(163)-12
   terrace(153,Y,125,236,flower)
   villa(153,Y,1.56,roof);cypress(134,Y+3,218)
   end=278
  X=end-24
  while X<length*.86:
   s=R(.67,.97);Y=landing(X+18)
   terrace(X,Y,80*s,188,flower)
   villa(X,Y,s,roof)
   if X<length*.68:cypress(X+7,Y+4,R(104,164))
   X+=80*s+6
  if n==3:
   for j in range(3):
    X=139+j*22;Y=landing(152)+6
    for i in range(12):
     u=X+R(-6,6)
     line((u,Y),(u+R(-10,14),943),(230,255,255,127),int(R(2,7)))
    leaves(X,943,49,12,(225,255,253,135))
  if n==1:
   for j in range(4):
    X=8+j*136
    oval(X,934,29,12,'#897e6b')
    oval(X-12,939,23,9,'#b49f78')
    line((X-34,947),(X+36,947),'#ffedc5',3)
  for j in range(52):
   X=R(0,length);Y=943+R(-10,14)
   oval(X,Y,R(6,54),R(2,16),pick(['#90a094','#577879','#d9bc8b']))
   line((X-31,Y+16),(X+61,Y+16),'#e1f4d8',3)
  for j in range(2):boat(276+j*138+R(-45,45),R(995,1180),R(.46,1.14))
  if side:im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT);d=ImageDraw.Draw(im,'RGBA')
 # Flowering terrace at the foot of the sea
 for side in [0,1]:
  if side:im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT);d=ImageDraw.Draw(im,'RGBA')
  for j in range(330):
   X=R(-24,940);Y=R(1126+440*(max(0,X)/940)**.6,1715)
   leaves(X,Y,R(15,77),R(16,54),pick(['#185558','#184a46','#1a5857','#327664','#5f9254']))
  for j in range(227):
   X=R(-30,863);Y=R(1136+406*(max(0,X)/870)**.55,1682)
   for k in range(11):
    X1=X+R(-39,39);Y1=Y+R(-28,28);h1=R(4,17)
    oval(X1,Y1,h1,h1*.88,pick([flower,flower,'#b83262' if n==0 else flower,'#ffb285','#fff2c2']))
    oval(X1-3,Y1-4,h1*.55,h1*.48,flower)
  if side:im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT);d=ImageDraw.Draw(im,'RGBA')
 if n==1:
  for X,Y,L in [(408,331,1),(284,214,.46),(2289,241,.61)]:
   oval(X,Y,61*L,74*L,'#c24c2f');oval(X,Y,42*L,74*L,'#fff0c1');oval(X,Y,19*L,74*L,'#d35f33')
   for k in [-1,1]:line((X+28*k*L,Y+62*L),(X+9*k*L,Y+91*L),'#825238',2)
   quad(X-11*L,Y+89*L,22*L,14*L,'#8e532e')
 a=np.array(im,dtype='f')
 from scipy.ndimage import map_coordinates
 warp=[y+noise(4,4)*.64+noise(14,14)*.72,x+noise(4,4)*.73+noise(16,16)*.79]
 for q in range(3):a[:,:,q]=map_coordinates(a[:,:,q],warp,order=1,mode='nearest')
 a+=((noise(8,3)*2.1+noise(2,2)*1.6)+v*1.52)[...,None]
 a=mix(a,(254,246,218),np.exp(-y/170)*.76)
 a+=rng.normal(0,2.1,(*x.shape,1))
 Image.fromarray(np.uint8(a.clip(0,255))).save('src/'+['cosmos','sky1','sky2','sky3'][n]+'.jpg',quality=95,subsampling=0)
for i in range(4):paint(i)
