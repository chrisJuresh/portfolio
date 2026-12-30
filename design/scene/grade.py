"""Light both cut-outs twice, by day and by floodlight: portfolio/img/scene/."""
import sys,pathlib,numpy as np,cv2
from PIL import Image
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from sources import OUT,work
g=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
lin=lambda x:x**2.2
enc=lambda x:np.clip(x,0,1)**(1/2.2)
rng=np.random.default_rng(4)
def save(rgb,al,name,ws):
    o=Image.fromarray((np.dstack([np.clip(rgb,0,1),np.clip(al,0,1)])*255+.5).astype(np.uint8),'RGBA')
    for w in ws:
        r=o.resize((w,round(o.height*w/o.width)),Image.LANCZOS);r.save(OUT/f'scene/{name}-{w}.avif',quality=58,speed=3)
def paul():
    a=np.array(Image.open(work('dome-cut.png'))).astype(np.float32)/255;H,W=a.shape[:2]
    a=a[int(H*.045):int(H*.90)];h=a.shape[0];C,A=a[...,:3],a[...,3]
    y=(np.arange(H)[int(H*.045):int(H*.90)]/H)[:,None].astype(np.float32);x=(np.arange(W)/W)[None].astype(np.float32)
    # the foreground roof and the trees go: fade out under the ground storey, and at both sides
    edge=ss(0,.05,x)*(1-ss(.955,.995,x))
    roof=.80+.055*(1-x)          # the modern roof's own edge
    A=A*edge*(1-ss(roof-.05,roof+.012,y))
    green=np.clip((C[...,1]-np.maximum(C[...,0],C[...,2]))*14,0,1);green=g(green,3)
    A=A*(1-green*ss(.70,.76,y))
    day=enc(lin(C)*1.12);l=day@np.float32([.3,.59,.11]);day=l[...,None]+(day-l[...,None])*1.08
    day=np.clip((day-.5)*1.12+.5,0,1)*np.float32([1.02,1.0,.97])
    save(day,A,'paul-day',(820,1500))
    # night. The overcast frame is close to pure albedo, so light it: a cold sky, and floodlamps on every ledge throwing up
    alb=lin(C)
    def lamp(base,reach,p):  # brightest at the ledge, falling upwards; nothing below
        d=(base-y)/reach;return np.where((d>=0)&(d<1),(1-np.clip(d,0,1))**p,0)
    F=1.05*lamp(.885,.26,1.1)*1.0+1.25*lamp(.632,.155,.8)+1.0*lamp(.478,.05,.6)+.62*lamp(.452,.21,.9)+1.35*lamp(.272,.13,.55)+1.1*lamp(.14,.09,.4)
    F=g(F.astype(np.float32)*np.ones((1,W),np.float32),5)
    cx=.512;F*=1-.35*np.clip(np.abs(x-cx)/.5,0,1)
    warm=np.float32([1.0,.74,.43]);cool=np.float32([.80,.86,1.0]);dome=(ss(.262,.30,y)*(1-ss(.43,.455,y)))[...,None]
    lampc=warm*(1-dome*.62)+cool*dome*.62
    n=alb*F[...,None]*lampc*1.05+alb*np.float32([.030,.045,.095])*1.1
    bloom=g(np.clip(n-.35,0,1),22)*.9
    n=enc(n+bloom)
    save(n,A,'paul-night',(820,1500))
def eye():
    a=np.array(Image.open(work('eye-cut.png'))).astype(np.float32)/255;H,W=a.shape[:2];C,A=a[...,:3],a[...,3]
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/3;Y=yy/3   # preview units
    water=622.
    k=.05+.20*ss(380,455,Y)*(Y<500);A=np.clip((A-k)/(1-k),0,1)
    side=ss(0,150,X)
    fade=1-ss(water+20,water+190,Y)
    AA=A*side*fade
    # day: keep the wheel white, cool the stray green of the unmix
    d=C.copy();l=d@np.float32([.3,.59,.11]);sky=(Y<470)
    sat=np.where(sky,.35,1.0)[...,None];d=l[...,None]+(d-l[...,None])*g(sat[...,0].astype(np.float32),6)[...,None]
    top=ss(380,470,Y)[...,None];lift=np.where(l>.5,1.08,.92)[...,None]
    d=np.clip(d*(lift*(1-top)+top),0,1)
    save(d,AA,'eye-day',(900,1700))
    # night
    cx,cy=531.,319.;r=np.hypot(X-cx,(Y-cy));
    rim=ss(212,222,r)*(1-ss(258,266,r));l0=l
    white=ss(.52,.78,l0)
    legs=((np.abs(X-(cx-(Y-285)*.115))<9)|(np.abs(X-(cx+(Y-285)*.175))<9))&(Y>285)&(Y<560)|((np.hypot(X-531,Y-288)<14))
    bld=(Y>470)|((X<445)&(Y>375)&(X>225))
    wheel=np.clip(rim*white*np.where(Y>372,.9,1)+g(legs.astype(np.float32),1.5)*white,0,1)*np.where(Y<water,1,0)
    wheel*=np.where(bld&(rim>.1),ss(.70,.92,l0),1)
    pods=ss(262,266,r)*(1-ss(288,292,r))*(Y<560)
    mag=np.float32([1.0,.23,.86])
    alb=lin(np.clip(C,0,1))
    n=alb*np.float32([.020,.030,.066])*1.5
    # County Hall takes the wheel's colours off its own floodlamps
    hall=(ss(640,700,X)*ss(455,475,Y)*(Y<612))[...,None];up=np.clip(1-(610-Y)/150,0,1)[...,None]
    hue=(1-ss(700,1000,X))[...,None];n+=alb*hall*up*(np.float32([.62,.16,.95])*hue+np.float32([.12,.28,1.0])*(1-hue))*.85
    # lit windows: the dark cells of the towers, some rooms on
    loc=np.clip(g(l,9)-l,0,1);win=ss(.06,.16,loc)
    cell=(rng.random((H//26+2,W//30+2))>.60).astype(np.float32)*(.45+.55*rng.random((H//26+2,W//30+2)).astype(np.float32))
    cell=np.kron(cell,np.ones((26,30),np.float32))[:H,:W]
    tw=((X>225)&(X<445)&(Y>388)&(Y<560))|((X>445)&(X<570)&(Y>445)&(Y<560))|((X>665)&(Y>505)&(Y<585))|((X>95)&(X<225)&(Y>490)&(Y<550))
    n+=(win*cell*tw*(1-rim*.8))[...,None]*np.float32([1.0,.66,.30])*.75
    # the pier's lamps
    pier=((Y>583)&(Y<612)&(X>270)).astype(np.float32)*ss(.62,.85,l);n+=pier[...,None]*np.float32([.35,.42,1.0])*.55
    n=n*(1-wheel[...,None])+wheel[...,None]*mag*(.10+.95*np.clip((l0-.35)/.6,0,1)[...,None]**2)
    n+=(pods*A*ss(.25,.7,l))[...,None]*np.float32([.55,.6,1.0])*.35
    # lamps on the inner rim
    t=np.arctan2(Y-cy,X-cx);lamps=np.exp(-((r-222)/2.2)**2)*np.clip(np.cos(t*64)*1.6-.75,0,1)*(Y<water-55);n+=lamps[...,None]*np.float32([1.0,.62,.95])*1.3
    WY=int(water*3)
    src=np.concatenate([n[:WY][::-1]],0);m=min(H-WY,WY);tex=l[WY:WY+m]-g(l[WY:WY+m],14)
    ref=cv2.resize(src[:min(WY,int(m*2.4))],(W,m),interpolation=cv2.INTER_AREA);ref=cv2.blur(ref,(9,71));ref=cv2.blur(ref,(15,31))
    n[WY:WY+m]=np.float32([.0035,.005,.012])+ref*(.55+np.clip(tex*7,-.5,2.2))[...,None]*1.7
    glow=g(np.clip(n,0,1.2)*(wheel+lamps)[...,None],44)*.85+g(np.clip(n,0,1.2)*(wheel+lamps)[...,None],9)*.28
    spokes=((r<214)&(r>14)&(Y<372))
    An=np.where(spokes&~(legs),A*.30,A)
    ga=np.clip(enc(glow.max(-1))*.95,0,.9)*np.where(Y<water,1,0)
    n=n*An[...,None]
    out=n+glow;oa=np.clip(np.maximum(An,ga),0,1)
    rgb=enc(np.where(oa[...,None]>0.003,out/np.maximum(oa[...,None],.003),0))
    save(rgb,oa*side*(1-ss(water+110,water+225,Y))*np.minimum(1,ss(0,60,Y)*1.0+(0)),'eye-night',(900,1700))
paul()
eye()
