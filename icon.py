from PIL import Image,ImageDraw
import numpy as np,struct,io
i=Image.open('src/cosmos.jpg')
im=i.crop((0,453,1024,1477)).convert('RGBA')
d=ImageDraw.Draw(im)
d.polygon([(512,87),(866,510),(512,930),(158,510)],fill='#ffedc5',outline='#e3ac60',width=19)
d.ellipse((250,249,774,773),fill='#157c98',outline='#d7aa69',width=9)
d.ellipse((296,295,728,727),outline='#a0e3fa',width=4)
d.polygon([(512,200),(591,447),(755,512),(591,579),(512,822),(432,579),(270,512),(432,447)],fill='#ffb438')
d.polygon([(512,331),(560,513),(512,691),(464,513)],fill='#fffdf1')
alpha=Image.new('L',im.size);ImageDraw.Draw(alpha).rounded_rectangle((49,49,975,975),208,fill=255);im.putalpha(alpha)
b=b''
for size,tag in [(16,'icp4'),(32,'icp5'),(128,'ic07'),(256,'ic08'),(512,'ic09'),(1024,'ic10')]:
 o=io.BytesIO();im.resize((size,size),Image.Resampling.LANCZOS).save(o,format='PNG');p=o.getvalue()
 b+=tag.encode()+struct.pack('>I',len(p)+8)+p
open('src/MarbleMeridian.icns','wb').write(b'icns'+struct.pack('>I',len(b)+8)+b)
