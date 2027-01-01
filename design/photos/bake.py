"""Everything on the page that is a photograph, sealed: the strip, the gallery's stacks, the closing
dusk, the two buildings and the captures of the vault (docs/agents/photographs.md).

    bake.py [strip] [stacks] [scene] [apps]
"""
import sys,pathlib
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from PIL import Image,ImageOps
sys.path.insert(0,str(pathlib.Path(__file__).parent));sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from seal import commit,seal,write
from sources import PICKS,content_hash,photo,work
FULL=2560

def small(source,w,h):return ImageOps.fit(photo(source),(w,h),Image.LANCZOS)
def full(source):m=photo(source);m.thumbnail((FULL,FULL),Image.LANCZOS);return m
def dusk():m=photo(PICKS['dusk'],'x');m=m.crop((0,0,m.width,int(m.height*.8)));m.thumbnail((FULL,FULL),Image.LANCZOS);return m
def made(name):return Image.open(work(f'{name}.png'))

KINDS={
    'strip':lambda:{f'strip/{n}':partial(small,s,1080,1440) for n,s in PICKS['strip'].items()}|{f'full/{n}':partial(full,s) for n,s in PICKS['strip'].items()},
    'stacks':lambda:{f'stacks/{n}-{i}':partial(small,s,540,720) for n,l in PICKS['stacks'].items() for i,s in enumerate(l)},
    'scene':lambda:{'scene/dusk':dusk}|{f'scene/{n}':partial(made,n) for n in('eye-day','eye-night','paul-day','paul-night')},
    'apps':lambda:{f'apps/{n}':partial(made,f'app-{n}') for n in('vault','vault-phone')},
}

def every(picks):
    """Each photograph picks.json names, wherever in it."""
    if isinstance(picks,str):yield picks
    else:
        for one in(picks.values() if isinstance(picks,dict) else picks):yield from every(one)

if __name__=='__main__':
    kinds=sys.argv[1:] or list(KINDS);jobs={}
    for kind in kinds:jobs|=KINDS[kind]()
    with ThreadPoolExecutor(4) as pool:listed=dict(zip(jobs,pool.map(lambda name:seal(jobs[name](),name),jobs)))
    write(listed,{name.split('/')[0] for name in jobs})
    commit({content_hash(n) for n in every(PICKS)});print(len(listed),'sealed')
