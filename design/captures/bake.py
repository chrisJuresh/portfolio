"""Bake what shoot.mjs took: portfolio/img/apps/, portfolio/img/eater/ and portfolio/img/cs2/. The vault is full of
photographs, so its two are left in work/ for photos/bake.py to seal. Takes the names of
some of them: map, apps, throws, tablet."""
import os,sys,pathlib,subprocess,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageChops,ImageDraw,ImageFilter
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
    m=m.resize((w,round(m.height*w/m.width)),Image.LANCZOS);m=m.crop((0,0,w,min(h,m.height)))
    if q:save(m,f'apps/{name}.avif',q)
    else:m.save(work(f'app-{name}.png'))
def stations(_):
    m=Image.open(work('stations.png')).convert('RGBA');w,h=m.size;k=4;M=Image.new('L',(w*k,h*k),0)
    ImageDraw.Draw(M).rounded_rectangle((3*k,3*k,(w-3)*k,(h-3)*k),radius=39*k,fill=255)
    m.putalpha(M.resize((w,h),Image.LANCZOS));save(m,'eater/stations.avif',66)
def model(name):
    m=Image.open(work(f'throws-{name}.png')).convert('RGBA');w,h=m.size
    fade=np.clip(np.arange(h)/(h*.11),0,1)[:,None];a=np.asarray(m)[...,3]*fade;m.putalpha(Image.fromarray(a.astype(np.uint8)))
    for size in(2240,1200):save(m.resize((size,round(h*size/w)),Image.LANCZOS),f'cs2/model-{name}-{size}.avif',56)
def smoke(_):
    """What the smoke changed, and nothing else. OpeningBook.astro puts it back at SMOKE."""
    m,n=(Image.open(work(f'throws-{k}.png')).convert('RGB') for k in('smoke','none'));w,h=m.size
    d=ImageChops.difference(m,n).convert('L').point(lambda v:255 if v>10 else 0).filter(ImageFilter.MedianFilter(5))
    box=d.getbbox();m.putalpha(d.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2)))
    save(m.crop(box),'cs2/smoke.avif',66);print('smoke at',[round(v/s,4) for v,s in zip(box,(w,h,w,h))])
def aim(spawn):
    m=Image.open(work(f'aim-{spawn}.webp')).convert('RGB');w,h=m.size;c=round(h*1217/833);m=m.crop(((w-c)//2,0,(w-c)//2+c,h))
    save(m.resize((640,round(640*h/c)),Image.LANCZOS),f'cs2/aim-{spawn}.avif',58)
    if spawn==2:save(m,'cs2/aim-large.avif',60)
def clip(spawn):
    """The throw as a picture that moves, so that it loads, waits and stands still as the others do."""
    out=pathlib.Path(__file__).parents[2]/f'portfolio/img/cs2/throw-{spawn}.avif'
    subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i',work(f'clip-{spawn}.mp4'),'-an','-vf','fps=24,scale=560:-2:flags=lanczos',
        '-c:v','libsvtav1','-preset','4','-crf','42','-svtav1-params','lp=2','-pix_fmt','yuv420p','-loop','0','-f','avif',out],check=True,env={**os.environ,'SVT_LOG':'1'})
def tablet(_):
    """Its picture is put in work/ by hand."""
    save(Image.open(work('tablet.png')).convert('RGB'),'cs2/tablet.avif',60)
if __name__=='__main__':
    apps=(('vault-desktop','vault',2304,1440,0),('vault-phone','vault-phone',864,1874,0),('films','films',1600,2160,52),('tf2','tf2',1600,2160,54))
    groups={'map':[(zmap,(k,i)) for k in('wide','tall') for i in range(5)]+[(stations,0)],'apps':[(app,a) for a in apps],
        'throws':[(model,n) for n in('all','none')]+[(smoke,0)]+[(f,n) for f in(aim,clip) for n in range(1,6)],'tablet':[(tablet,0)]}
    with ProcessPoolExecutor(8) as pool:
        jobs=[pool.submit(*job) for name in sys.argv[1:] or groups for job in groups[name]]
        for job in jobs:job.result()
