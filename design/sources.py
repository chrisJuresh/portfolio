"""Where the pictures come from. PICKS names each one by content hash, for a
photograph in the photo vault on this machine, or by camera number, for an
original in the main checkout's ignored portfolio/photos/."""
import hashlib,io,json,pathlib,subprocess,urllib.request
from PIL import Image,ImageOps
Image.MAX_IMAGE_PIXELS=None
HERE=pathlib.Path(__file__).parent
OUT=HERE.parent/'portfolio'/'img'
PICKS=json.loads((HERE/'photos'/'picks.json').read_text())
VAULT='http://127.0.0.1:8770'

def work(name):
    """A scratch file. design/work/ is ignored."""
    (HERE/'work').mkdir(exist_ok=True)
    return HERE/'work'/name

def original(number):
    shared=subprocess.run(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=HERE,capture_output=True,text=True,check=True).stdout.strip()
    return pathlib.Path(shared).parent/'portfolio'/'photos'/f'{number}.jpg'

def content_hash(name):return name if len(name)==64 else hashlib.sha256(original(name).read_bytes()).hexdigest()

def photo(name,sizes='xd'):
    if len(name)<64:return ImageOps.exif_transpose(Image.open(original(name))).convert('RGB')
    for size in sizes:
        for kind in('avif','webp'):
            try:return Image.open(io.BytesIO(urllib.request.urlopen(f'{VAULT}/{size}/{name}.{kind}').read())).convert('RGB')
            except urllib.error.HTTPError:pass
    raise SystemExit(f'the vault has no {name}')

def save(image,name,quality):
    path=OUT/name;path.parent.mkdir(parents=True,exist_ok=True);image.save(path,quality=quality,speed=4)
