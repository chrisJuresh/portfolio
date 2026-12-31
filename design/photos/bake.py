"""The photograph strip, the gallery's stacks, and the dusk at the foot of the page."""
import sys,pathlib
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageOps
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from sources import PICKS,photo,save

def strip(item):
    name,source=item;m=photo(source)
    save(ImageOps.fit(m,(660,880),Image.LANCZOS),f'photos/{name}.avif',56)
    m.thumbnail((2000,2000),Image.LANCZOS);save(m,f'photos/{name}-large.avif',56)

def stack(item):
    name,depth,source=item
    save(ImageOps.fit(photo(source,'dx' if depth else 'xd'),(360,480) if depth else (480,640),Image.LANCZOS),f'stacks/{name}-{depth}.avif',54)

def dusk(source):
    m=photo(source,'x');m=m.crop((0,0,m.width,int(m.height*.8)))
    for w in(1200,2400):save(m.resize((w,round(m.height*w/m.width)),Image.LANCZOS),f'scene/dusk-{w}.avif',60)

if __name__=='__main__':
    with ProcessPoolExecutor(8) as pool:
        jobs=[pool.submit(strip,x) for x in PICKS['strip'].items()]
        jobs+=[pool.submit(stack,(n,i,s)) for n,l in PICKS['stacks'].items() for i,s in enumerate(l)]
        jobs.append(pool.submit(dusk,PICKS['dusk']))
        for job in jobs:job.result()
