import sys;from PIL import Image
o,c,*f=sys.argv[1:];I=[Image.open(x) for x in f];c=int(c);w=max(i.width for i in I);h=max(i.height for i in I);k=min(1,1900/(w*c));w,h=int(w*k),int(h*k);P=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for n,i in enumerate(I):P.paste(i.resize((int(i.width*k),int(i.height*k))),(n%c*w,n//c*h))
P.save(o,quality=88)
