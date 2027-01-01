"""The public mark, for pack.mjs: python design/censor/mark-wall.py <its scratch folder>

Resizes each picture there to the width sizes.json gives, marks it with Pixel Seal as every other
photograph here is, and keeps a sealed copy beside theirs, which design/photos/check.py needs to
read the other two marks out of a picture found somewhere.
"""
import json,pathlib,sys
from PIL import Image
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'photos'))
from check import sealed # before seal, which puts landing's own check.py first
from seal import key,seal
at=pathlib.Path(sys.argv[1]);listed={};master=key()
for s,width in json.loads((at/'sizes.json').read_text()).items():
    image=Image.open(at/f'{s}.webp').convert('RGB')
    if width<image.width:image=image.resize((width,round(image.height*width/image.width)),Image.LANCZOS)
    name=f'wall/{s[:16]}';said=seal(image,name)
    photo,rgb=sealed(master,name,said)
    Image.fromarray(rgb).save(at/f'{s}.png');listed[s]={**said,'name':name,'photo':photo}
(at/'listed.json').write_text(json.dumps(listed))
