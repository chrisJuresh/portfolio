"""Cut the dome of St Paul's out of its sky: work/dome-cut.png."""
import sys,pathlib,numpy as np,cv2
from PIL import Image
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from sources import PICKS,photo,work
im=photo(PICKS['dome'])
a=np.array(im)[:,:,::-1];H,W=a.shape[:2]
k=4;sm=cv2.resize(a,(W//k,H//k),interpolation=cv2.INTER_AREA);h,w=sm.shape[:2]
m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
sx,sy=w/480,h/640
def poly(pts,v):cv2.fillPoly(m,[np.int32([[x*sx,y*sy] for x,y in pts])],v)
# loose region -> probable fg, inner -> sure fg (coords in the 480x640 preview)
poly([(228,36),(262,36),(274,165),(330,225),(362,300),(366,415),(480,400),(480,640),(0,640),(0,395),(118,415),(124,300),(158,225),(212,165)],cv2.GC_PR_FGD)
poly([(244,95),(246,95),(250,125),(256,165),(262,176),(285,195),(305,225),(318,262),(328,290),(350,315),(352,415),(405,428),(455,440),(460,500),(470,640),(5,640),(30,452),(92,432),(135,425),(137,315),(162,290),(172,262),(185,225),(205,195),(228,176),(234,165),(240,125)],cv2.GC_FGD)
m[:int(35*sy)]=cv2.GC_BGD;m[:int(330*sy),:int(110*sx)]=cv2.GC_BGD;m[:int(330*sy),int(375*sx):]=cv2.GC_BGD
m[int(300*sy):int(398*sy),int(366*sx):]=cv2.GC_BGD;m[int(300*sy):int(398*sy),:int(120*sx)]=cv2.GC_BGD
br=(sm.min(2)>200)&(np.arange(h)[:,None]<int(426*sy))&(np.arange(h)[:,None]>int(380*sy))&((np.arange(w)[None]>int(360*sx))|(np.arange(w)[None]<int(130*sx)));m[br]=cv2.GC_BGD
b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(sm,m,None,b,f,6,cv2.GC_INIT_WITH_MASK)
al=((m==1)|(m==3)).astype(np.float32)
n,l,st,_=cv2.connectedComponentsWithStats(al.astype(np.uint8));al=(l==1+np.argmax(st[1:,4])).astype(np.float32)
# guided filter at full res/2
g=cv2.resize(a,(W//2,H//2),interpolation=cv2.INTER_AREA).astype(np.float32)/255
p=cv2.resize(al,(W//2,H//2),interpolation=cv2.INTER_LINEAR)
def gf(I,p,r,e):
    bx=lambda x:cv2.boxFilter(x,-1,(r,r))
    mI=bx(I);mp=bx(p);c=bx(I*p)-mI*mp;v=bx(I*I)-mI*mI;A=c/(v+e);B=mp-A*mI
    return bx(A)*I+bx(B)
q=sum(gf(g[:,:,c],p,13,1e-4) for c in range(3))/3
q=np.clip((q-.25)/.5,0,1)
out=np.dstack([(g*255).astype(np.uint8)[:,:,::-1],(q*255).astype(np.uint8)])
Image.fromarray(out,'RGBA').save(work('dome-cut.png'))
