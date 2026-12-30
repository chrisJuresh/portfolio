"""The moon, the stars and the film grain."""
import sys,pathlib,numpy as np
from PIL import Image
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from sources import OUT,PICKS,photo
m=photo(PICKS['moon']);a=np.array(m).astype(np.float32)/255;l=a.max(2);ys,xs=np.where(l>.25);cy,cx=int(np.median(ys)),int(np.median(xs));r=int(max(np.ptp(np.percentile(ys,[1,99])),np.ptp(np.percentile(xs,[1,99])))*.62)
c=a[cy-r:cy+r,cx-r:cx+r];g=c.mean(2,keepdims=True);c=g+(c-g)*.45;al=np.clip((c.max(2)-.045)/.16,0,1);c=np.clip(c*1.45,0,1)
Image.fromarray((np.dstack([c,al])*255).astype(np.uint8),'RGBA').resize((420,420),Image.LANCZOS).save(OUT/'scene/moon.avif',quality=62,speed=3)
rng=np.random.default_rng(11);W,H=2200,1300;s=np.zeros((H,W,4),np.float32)
for _ in range(1500):
    x,y=rng.integers(3,W-3),int(rng.beta(1,1.5)*(H-6))+3;b=min(1,.10+rng.pareto(2.6)*.22);t=rng.random();col=np.float32([1,.93,.84]) if t<.25 else np.float32([.86,.92,1])
    k=.45+b*.65;yy,xx=np.mgrid[-3:4,-3:4];g=np.exp(-(xx**2+yy**2)/(2*k*k))*b;p=s[y-3:y+4,x-3:x+4];p[...,:3]=np.maximum(p[...,:3],col*(g[...,None]>.004));p[...,3]=np.maximum(p[...,3],g)
Image.fromarray((s*255).astype(np.uint8),'RGBA').save(OUT/'scene/stars.webp',quality=70,method=6)
g=rng.normal(0,1,(220,220));v=np.where(g>0,255,0);al=np.clip(np.abs(g)*17,0,60);Image.fromarray(np.dstack([v,v,v,al]).astype(np.uint8),'RGBA').quantize(24).save(OUT/'scene/grain.png',optimize=True)
