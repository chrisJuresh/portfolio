"""Seals photographs for the store: marked, encoded, encrypted, and listed in api/_photos/list.json.

`seal` is used by the other generators. Run by itself, this publishes what they sealed:

    python design/photos/seal.py --publish
    python design/photos/seal.py --mark card.jpg

It needs chrisJuresh/landing beside this repository, whose private/ holds the key everything here
is made from and the Pixel Seal model, and that repository's Python: private/venv.
"""
import hashlib,hmac,io,json,os,pathlib,re,shutil,subprocess,sys,threading,urllib.request
import numpy as np
from PIL import Image
LANDING=pathlib.Path.home()/'Desktop'/'landing'
PYTHON=LANDING/'private'/'venv'/'Scripts'/'python.exe'
sys.path.insert(0,str(LANDING/'pipeline'))
ROOT=pathlib.Path(__file__).parents[2]
LIST=ROOT/'api'/'_photos'/'list.json'
STORE_URL='https://portfolio-photo-store.vercel.app'
PROJECT='portfolio-photo-store'
# What is inside the encryption is whatever decodes fastest, because the function decodes it for
# every visit: AVIF took five times as long. This is part of a version, so change it with the formats.
CODEC=b'jpeg95 webp94'
ONE=threading.Lock() # the model is asked for one picture at a time
GIF=bytes.fromhex('47494638396101000100800000000000ffffff21f90401000000002c00000000010001000002024401003b')

def store():
    """In the main checkout and ignored, because both branches' photographs are in the one store."""
    common=subprocess.run(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=ROOT,capture_output=True,text=True,check=True).stdout.strip()
    path=pathlib.Path(common).parent/'design'/'work'/'photo-store'
    (path/'s').mkdir(parents=True,exist_ok=True)
    return path

def key():
    import trace
    return trace.derive(trace.master(),'portfolio')

def stored_as(master,name,version):
    import trace
    return hmac.new(trace.derive(master,'name'),f'{name}|{version}'.encode(),hashlib.sha256).hexdigest()[:32]

def pixelseal_on(image):
    """The picture with its author's name in it, which is the first of the three marks."""
    with ONE:
        import pixelseal
        marked=pixelseal.embed(np.asarray(image.convert('RGB')))
    noise=np.random.default_rng(0).random(marked.shape[:2],np.float32)[...,None]
    return Image.fromarray(np.floor(marked+noise).clip(0,255).astype(np.uint8))

def seal(image,name):
    """Returns what the list says of it. `name` is the page's for it, such as strip/boat."""
    with ONE:import trace
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    alpha=image.mode=='RGBA' and image.getchannel('A').getextrema()[0]<255
    image=image.convert('RGBA' if alpha else 'RGB')
    version=hashlib.sha256(CODEC+image.tobytes()).hexdigest()[:10]
    master=key();to=store()/'s'/stored_as(master,name,version)
    said={'w':image.width,'h':image.height,'edge':max(image.size),**({'alpha':True} if alpha else {}),'v':version}
    if to.exists():return said
    out=pixelseal_on(image)
    if alpha:out.putalpha(image.getchannel('A'))
    made=io.BytesIO()
    if alpha:out.save(made,'WEBP',quality=94,alpha_quality=95,method=6)
    else:out.save(made,'JPEG',quality=95,subsampling=0,optimize=True)
    nonce=os.urandom(12);part=to.with_suffix('.part')
    part.write_bytes(nonce+AESGCM(trace.derive(master,'photo',to.name)).encrypt(nonce,made.getvalue(),None))
    part.replace(to)
    return said

def commit(originals):
    """Adds each original file's salted hash to commitments.txt. In git it has a date, and it says
    nothing until the salt is given to prove whose the file was by then. The salt is landing's."""
    import trace
    path=ROOT/'design'/'photos'/'commitments.txt';master=trace.master()
    had=set(path.read_text('utf8').split()) if path.exists() else set()
    had|={hashlib.sha256(trace.derive(master,'salt',sha)+bytes.fromhex(sha)).hexdigest() for sha in originals}
    path.write_text('\n'.join(sorted(had))+'\n',encoding='utf8',newline='\n')

def write(listed,whole=()):
    """Puts `listed` in the list. Of the kinds in `whole`, what is not in `listed` comes out."""
    had=json.loads(LIST.read_text('utf8')) if LIST.exists() else {}
    had={n:v for n,v in had.items() if n.split('/')[0] not in whole}|listed
    LIST.write_text('{\n'+',\n'.join(f'  {json.dumps(n)}: {json.dumps(had[n])}' for n in sorted(had))+'\n}\n',encoding='utf8',newline='\n')

def vercel(*words,cwd):
    node=shutil.which('node');npx=pathlib.Path(node).parent/'node_modules/npm/bin/npx-cli.js'
    done=subprocess.run([node,str(npx),'--yes','vercel@latest',*words],cwd=cwd,capture_output=True,text=True,encoding='utf8',errors='replace')
    if done.returncode:raise SystemExit(f'vercel {words[0]}: {(done.stdout+done.stderr)[-1500:]}')
    return done.stdout+done.stderr

def publish():
    here=store();(here/'t.gif').write_bytes(GIF)
    (here/'vercel.json').write_text(json.dumps({'framework':None,'buildCommand':'','outputDirectory':'.','headers':[{'source':'/(.*)','headers':[
        {'key':'x-robots-tag','value':'noindex, nofollow'},{'key':'x-content-type-options','value':'nosniff'},
        {'key':'cross-origin-resource-policy','value':'cross-origin'},
        # Vercel allows every origin to read a file unless it is told one, and t.gif is there not to be read.
        {'key':'access-control-allow-origin','value':STORE_URL},{'key':'cache-control','value':'public, max-age=31536000, immutable'}]}]},indent=2),encoding='utf8')
    if not(here/'.vercel'/'project.json').exists():vercel('link','--yes','--project',PROJECT,cwd=here)
    print(*re.findall(r'https://[\w-]+\.vercel\.app',vercel('deploy','--prod','--yes',cwd=here))[:1])
    check()

def mark(file):
    """For the one picture a link unfurls to, which has to be a file: the mark anybody can read."""
    pixelseal_on(Image.open(file)).save(file,quality=90,subsampling=0,optimize=True)

def check():
    """Every photograph this tree's list names is in the store."""
    from concurrent.futures import ThreadPoolExecutor
    master=key();listed=json.loads(LIST.read_text('utf8'))
    def there(item):
        ask=urllib.request.Request(f"{STORE_URL}/s/{stored_as(master,item[0],item[1]['v'])}",method='HEAD')
        try:return urllib.request.urlopen(ask,timeout=20).status==200
        except OSError:return False
    with ThreadPoolExecutor(16) as pool:gone=[n for n,ok in zip(listed,pool.map(there,listed.items())) if not ok]
    if gone:raise SystemExit(f'{len(gone)} of {len(listed)} are not in the store: {gone[:5]}')
    print(f'all {len(listed)} are in the store')

if __name__=='__main__':
    if '--publish' in sys.argv:publish()
    elif '--mark' in sys.argv:mark(pathlib.Path(sys.argv[-1]))
    elif '--check' in sys.argv:check()
    else:raise SystemExit(__doc__)
