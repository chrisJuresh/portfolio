"""Bake what shoot.mjs took: portfolio/img/apps/, eater/ and book/. Name some to bake only
those. The vault is full of photographs, so its two are left in work/ for photos/bake.py to seal."""
import sys,pathlib,subprocess,numpy as np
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
    m=m.resize((w,round(m.height*w/m.width)),Image.LANCZOS);m=m.crop((0,0,w,min(h,m.height)))
    if q:save(m,f'apps/{name}.avif',q)
    else:m.save(work(f'app-{name}.png'))
def stations(_):
    m=Image.open(work('stations.png')).convert('RGBA');w,h=m.size;k=4;M=Image.new('L',(w*k,h*k),0)
    ImageDraw.Draw(M).rounded_rectangle((3*k,3*k,(w-3)*k,(h-3)*k),radius=39*k,fill=255)
    m.putalpha(M.resize((w,h),Image.LANCZOS));save(m,'eater/stations.avif',66)
BOOK=(('wide',1920,58),('tall',960,52))
def rgba(name):return np.asarray(Image.open(work(f'book-{name}.png')).convert('RGBA')).astype(np.float32)/255
def book(name,image):
    for size,w,q in BOOK:save(image.resize((w,round(image.height*w/image.width)),Image.LANCZOS),f'book/{name}-{size}.avif',q)
def sun(i):
    # A long shadow runs off the picture, so it is let go over a fifth of the way in, and the
    # model, which is solid, only at the very edge.
    m=rgba(f'sun-{i}');h,w=m.shape[:2];a=m[...,3]
    def fade(part):
        near=lambda n:np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/(n*part),0,1)
        f=np.multiply.outer(near(h),near(w));return f*f*(3-2*f)
    solid=np.clip((a-.75)/.2,0,1);m[...,3]*=fade(.2)*(1-solid)+fade(.02)*solid;book(f'sun-{i}',Image.fromarray((m*255).round().astype(np.uint8)))
def over(name):
    # Only what a throw adds to the last of the sun's pictures, to be laid on top of it.
    base,top=rgba('sun-8'),rgba(name);d=np.abs(top-base).max(2);a=np.clip((d-.03)/.1,0,1);top[...,3]*=a
    book(name,Image.fromarray((top*255).round().astype(np.uint8)))
def film(_):
    Image.open(work('book-aim.webp')).convert('RGB').resize((960,540),Image.LANCZOS).save(work('book-aim.png'))
    subprocess.run(['ffmpeg','-v','error','-y','-sseof','-0.3','-i',str(work('book-throw.mp4')),'-frames:v','1',str(work('book-land.png'))],check=True)
    save(Image.open(work('book-aim.png')),'book/aim.avif',58)
    # Closer in on the window, which is small in the film.
    save(Image.open(work('book-land.png')).convert('RGB').crop((119,67,759,427)),'book/land.avif',62)
def tablet(_):
    for n,w in(('wide',1600),('tall',1000)):
        m=Image.open(work(f'book-tablet-{n}.png')).convert('RGB');save(m.resize((w,round(m.height*w/m.width)),Image.LANCZOS),f'book/tablet-{n}.avif',56)
if __name__=='__main__':
    asked=sys.argv[1:] or['map','apps','book']
    apps=(('vault-desktop','vault',2304,1440,0),('vault-phone','vault-phone',864,1874,0),('films','films',1600,2160,52),('tf2','tf2',1600,2160,54))
    with ProcessPoolExecutor(8) as pool:
        jobs=[]
        if'map'in asked:jobs+=[pool.submit(zmap,(k,i)) for k in('wide','tall') for i in range(5)]+[pool.submit(stations,0)]
        if'apps'in asked:jobs+=[pool.submit(app,a) for a in apps]
        if'book'in asked:jobs+=[pool.submit(sun,i) for i in range(9)]+[pool.submit(over,n) for n in('throws','smoke')]+[pool.submit(film,0)]
        if'tablet'in asked:jobs+=[pool.submit(tablet,0)]
        for job in jobs:job.result()
