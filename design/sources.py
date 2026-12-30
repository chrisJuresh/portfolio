"""Where the pictures come from. PICKS names each one by content hash, for a
photograph in the photo vault on this machine, or by camera number, for an
original in the main checkout's ignored portfolio/photos/."""
import io,json,pathlib,subprocess,urllib.request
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

def photo(name,sizes='xd'):
    if len(name)<64:
        shared=subprocess.run(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=HERE,capture_output=True,text=True,check=True).stdout.strip()
        return ImageOps.exif_transpose(Image.open(pathlib.Path(shared).parent/'portfolio'/'photos'/f'{name}.jpg')).convert('RGB')
    for size in sizes:
        for kind in('avif','webp'):
            try:return Image.open(io.BytesIO(urllib.request.urlopen(f'{VAULT}/{size}/{name}.{kind}').read())).convert('RGB')
            except urllib.error.HTTPError:pass
    raise SystemExit(f'the vault has no {name}')

def save(image,name,quality):
    path=OUT/name;path.parent.mkdir(parents=True,exist_ok=True);image.save(path,quality=quality,speed=4)
