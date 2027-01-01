"""Says whether a picture found somewhere is one of this page's, and which page load it came from.

    python design/photos/check.py found.jpg [screenshot.png ...]

A screenshot, a crop or an edit will do. It reads the three marks with chrisJuresh/landing's own
tools: the public one, and the two that need the key and the photograph. Needs what seal.py needs,
and the sealed photographs in the main checkout.
"""
import datetime,io,json,sys
import cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps
from seal import LIST,key,store,stored_as
import pixelseal,trace

def sealed(master,name,listed):
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    photo=stored_as(master,name,listed['v']);held=(store()/'s'/photo).read_bytes()
    plain=AESGCM(trace.derive(master,'photo',photo)).decrypt(held[:12],held[12:],None)
    return photo,np.asarray(Image.open(io.BytesIO(plain)).convert('RGB'))

def wall():
    """Those of the photo wall, which are listed in design/censor/wall.sealed and not with the page's."""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    held=(LIST.parents[2]/'design'/'censor'/'wall.sealed').read_bytes()
    plain=AESGCM(trace.derive(trace.master(),'wall')).decrypt(held[:12],held[12:],None)
    return {one['listed']['name']:one['listed'] for one in json.loads(plain[4:4+int.from_bytes(plain[:4],'big')])}

def points(rgb):
    grey=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY);by=min(1,800/max(grey.shape))
    return cv2.SIFT_create(2000).detectAndCompute(cv2.resize(grey,None,fx=by,fy=by,interpolation=cv2.INTER_AREA),None)

def laid(one,other):
    """What lays `one` over `other`, and how many points say so."""
    (ka,da),(kb,db)=one,other
    if da is None or db is None or min(len(ka),len(kb))<4:return None,0
    good=[m[0] for m in cv2.BFMatcher().knnMatch(da,db,2) if len(m)==2 and m[0].distance<.72*m[1].distance]
    if len(good)<8:return None,0
    move,kept=cv2.findHomography(np.float32([ka[m.queryIdx].pt for m in good]),np.float32([kb[m.trainIdx].pt for m in good]),cv2.USAC_MAGSAC,3)
    return move,0 if kept is None else int(kept.sum())

def cut_out(found,original):
    move,count=laid(points(found),points(original))
    if count<15:return None
    (h,w),(oh,ow)=found.shape[:2],original.shape[:2]
    small=lambda by:np.diag([by,by,1.]);f,o=min(1,800/max(h,w)),min(1,800/max(oh,ow))
    move=small(1/o)@move@small(f)
    corners=cv2.perspectiveTransform(np.float32([[[0,0],[ow,0],[ow,oh],[0,oh]]]),np.linalg.inv(move))[0]
    (x0,y0),(x1,y1)=corners.min(0),corners.max(0)
    x0,y0,x1,y1=(int(round(v)) for v in(max(0,x0),max(0,y0),min(w,x1),min(h,y1)))
    return found[y0:y1,x0:x1].copy() if x1-x0>=64 and y1-y0>=64 else None

def main(files):
    master=key();listed=json.loads(LIST.read_text('utf8'))|wall()
    with ThreadPoolExecutor(6) as pool:
        known=dict(zip(listed,pool.map(lambda n:points(sealed(master,n,listed[n])[1]),listed)))
    for file in files:
        found=np.asarray(ImageOps.exif_transpose(Image.open(file)).convert('RGB'))
        print(f'\n{file}, {found.shape[1]}x{found.shape[0]}')
        mine=points(found);likest=sorted(((laid(mine,known[n])[1],n) for n in known),reverse=True)[:4]
        likest=[n for count,n in likest if count>=15]
        # It is looked for in the photograph alone: a screenshot has the page round it.
        whole=[found]+[cut for cut in(cut_out(found,sealed(master,n,listed[n])[1]) for n in likest[:2]) if cut is not None]
        bits,odds=min((pixelseal.detect(one) for one in whole),key=lambda said:said[1])
        print(f'  Pixel Seal: {bits} of 256 bits agree'+(f', by chance once in 10^{-odds:.0f}: it carries the mark' if odds<-6 else ': no sign of it'))
        if not likest:print('  not a photograph on this page');continue
        # The same photograph is listed at more than one size, and only the one it was made from reads.
        read=[]
        for name in likest:
            photo,original=sealed(master,name,listed[name]);trace.EDGE=listed[name]['edge']
            reading=trace.read(found,original,photo,master)
            if reading:read.append((reading.odds,name,reading))
        if not read:print(f'  {likest[0]}, too little of it to read');continue
        odds,name,reading=min(read)
        when=datetime.datetime.fromtimestamp(reading.second,datetime.timezone.utc)
        print(f'  {name}: from the site by {reading.site:.0f} standard deviations')
        if name.startswith('wall/'):print('  from the film of the photo wall, which no page load made');continue
        print(f'  page load: {when:%Y-%m-%d %H:%M:%S} UTC, by chance once in 10^{-odds:.0f}' if odds<-4 else '  page load: too faint to read')

if __name__=='__main__':
    if len(sys.argv)<2:raise SystemExit(__doc__)
    main(sys.argv[1:])
