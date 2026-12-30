"""Bake what shoot.mjs took: portfolio/img/apps/ and portfolio/img/eater/."""
import sys,pathlib,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from sources import save,work
def zmap(a):
    k,i=a;m=Image.open(work(f'map-{k}-{i}.png')).convert('RGB');w,h=m.size
    if i:
        x=np.minimum(np.arange(w),np.arange(w)[::-1])/(w*.13);y=np.minimum(np.arange(h),np.arange(h)[::-1])/(h*.13)
        f=np.clip(np.minimum.outer(y,np.ones(w)*9),0,1)*np.clip(x,0,1)[None];f=f*f*(3-2*f);m.putalpha(Image.fromarray((f*255).astype(np.uint8)))
    save(m,f'eater/{k}-{i}.avif',46)
def app(a):
    shot,name,w,h,q=a;m=Image.open(work(f'{shot}.png')).convert('RGB')
    m=m.resize((w,round(m.height*w/m.width)),Image.LANCZOS);save(m.crop((0,0,w,min(h,m.height))),f'apps/{name}.avif',q)
def stations(_):
    m=Image.open(work('stations.png')).convert('RGBA');w,h=m.size;k=4;M=Image.new('L',(w*k,h*k),0)
    ImageDraw.Draw(M).rounded_rectangle((3*k,3*k,(w-3)*k,(h-3)*k),radius=39*k,fill=255)
    m.putalpha(M.resize((w,h),Image.LANCZOS));save(m,'eater/stations.avif',66)
if __name__=='__main__':
    apps=(('vault-desktop','vault',2160,3280,50),('vault-phone','vault-phone',780,3400,50),('films','films',1600,2160,52),('tf2','tf2',1600,2160,54))
    with ProcessPoolExecutor(8) as pool:
        jobs=[pool.submit(zmap,(k,i)) for k in('wide','tall') for i in range(5)]+[pool.submit(app,a) for a in apps]+[pool.submit(stations,0)]
        for job in jobs:job.result()
