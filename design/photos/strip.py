"""Seals the Front Screen's photographs, and bakes the link card from one of them.

    python design/photos/strip.py

Reads the originals in the main checkout's portfolio/photos/, which is ignored, for every file
content.ts names. It needs what seal.py needs; `seal.py --publish` is the step after it.
"""
import hashlib,io,pathlib,re,subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageCms,ImageOps
from seal import ROOT,commit,pixelseal_on,seal,write

COMMON=subprocess.run(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=ROOT,capture_output=True,text=True,check=True).stdout.strip()
ORIGINALS=pathlib.Path(COMMON).parent/'portfolio'/'photos'
SIZE=(1200,1600)
# The one photograph that has to be a file: it is the picture a link to /portfolio unfurls to, and
# what fetches it reads a URL and nothing else. It carries the mark like the rest.
CARD='1100328.jpg'

def develop(file):
    image=Image.open(ORIGINALS/file);profile=image.info.get('icc_profile')
    image=ImageOps.exif_transpose(image).convert('RGB')
    if profile:image=ImageCms.profileToProfile(image,ImageCms.ImageCmsProfile(io.BytesIO(profile)),ImageCms.createProfile('sRGB'))
    return image

def one(file):
    name=f"strip/{pathlib.Path(file).stem}"
    return name,seal(ImageOps.fit(develop(file),SIZE,Image.LANCZOS),name)

def main():
    words=(ROOT/'src'/'sections'/'front-screen'/'content.ts').read_text('utf8')
    files=re.findall(r"file: '([^']+\.jpg)'",words)
    with ThreadPoolExecutor(4) as pool:listed=dict(pool.map(one,files))
    write(listed,['strip']);commit(hashlib.sha256((ORIGINALS/f).read_bytes()).hexdigest() for f in files)
    pixelseal_on(ImageOps.fit(develop(CARD),(800,1065),Image.LANCZOS)).save(
        ROOT/'portfolio'/'img'/CARD,quality=90,subsampling=0,optimize=True)
    print(f'{len(listed)} sealed, and the card')

if __name__=='__main__':main()
