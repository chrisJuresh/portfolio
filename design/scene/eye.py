"""Lift the London Eye off its blue sky, spokes and all: work/eye-cut.png."""
import sys,pathlib,numpy as np,cv2
from PIL import Image
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from sources import PICKS,photo,work
im=photo(PICKS['wheel'])
a=np.array(im).astype(np.float32)/255;H,W=a.shape[:2]
# sky model: fit smooth colour from sure-sky pixels (blue dominant), column/row polynomial
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);yy/=H;xx/=W
R,G,B=a[...,0],a[...,1],a[...,2]
hor=int(H*.60)
sky=(B-R>.18)&(R<.35)&(yy*H<int(H*.615))
sky=cv2.erode(sky.astype(np.uint8),np.ones((9,9)))>0
Y=yy[sky][::97];X=xx[sky][::97]
f=lambda x,y:np.stack([np.ones_like(x),x,y,x*x,y*y,x*y,y**3,x**3,x*y*y,x*x*y],-1)
sk=np.empty_like(a)
for c in range(3):
    co,*_=np.linalg.lstsq(f(X,Y),a[...,c][sky][::97],rcond=None);sk[...,c]=(f(xx,yy)@co).astype(np.float32)
d=a-sk
# alpha: how far off the sky; white structure raises R most, dark objects lower B
up=np.clip(d[...,0]/(0.86-sk[...,0]),0,1)
dn=np.clip(-d[...,2]/(sk[...,2]*.75),0,1)
al=np.clip(np.maximum(up*1.15,dn*1.3)-.05,0,1)
# below the horizon of buildings is all solid
al[int(H*.665):]=1
C=np.where(al[...,None]>.02,(a-(1-al[...,None])*sk)/np.maximum(al[...,None],.02),a);C=np.clip(C,0,1)
o=np.dstack([C,al]);o=(o*255).astype(np.uint8);t=int(H*.25);b=int(H*.86)
Image.fromarray(o[t:b],'RGBA').save(work('eye-cut.png'));print(W,b-t)
