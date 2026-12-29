import cv2,numpy as np,sys
F='../../fotos/'
def tinta(k,crop=None,W=1500,lo=.30,mid=.52,flip=False,ang=None,det=1.0,eq=.5,src=None):
    im=cv2.imread(src or F+k+'.jpg'); h,w=im.shape[:2]
    if crop: x,y,x2,y2=crop; im=im[int(y*h):int(y2*h),int(x*w):int(x2*w)]
    if flip: im=im[:,::-1]
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); H=int(W*g.shape[0]/g.shape[1]); g=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)
    for _ in range(3): g=cv2.bilateralFilter(g,9,28,7)
    f=g.astype(np.float32)/255; cl=cv2.createCLAHE(2.2,(6,6)).apply(g).astype(np.float32)/255
    f=(1-eq)*f+eq*cl; p2,p98=np.percentile(f,[2,98]); f=np.clip((f-p2)/(p98-p2+1e-6),0,1)
    # trazo: diferencia de gaussianas extendida
    s=1.7; a=cv2.GaussianBlur(f,(0,0),s); b=cv2.GaussianBlur(f,(0,0),s*1.6); d=a-b; lin=d< -.012/det
    s=3.6; d2=cv2.GaussianBlur(f,(0,0),s)-cv2.GaussianBlur(f,(0,0),s*1.6); lin|=d2< -.03/det
    t=cv2.GaussianBlur(f,(0,0),3.2); neg=t<lo
    # medios tonos: trama de pincel cuyo grosor sigue la luz
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); bl=cv2.GaussianBlur(f,(0,0),14); th=ang if ang is not None else .9
    ph=(xx*np.cos(th)+yy*np.sin(th)+26*bl)/11.; r=np.random.RandomState(3); n=cv2.resize(r.rand(H//18+2,W//18+2).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    on=.5+.5*np.cos(2*np.pi*(ph+.35*n)); k_=np.clip((mid-t)/(mid-lo),0,1)*.95; tr=(on<k_*.9+.08*(n-.5))&(t<mid)
    ink=(neg|lin|tr).astype(np.uint8)
    num,lab,st,_=cv2.connectedComponentsWithStats(ink,connectivity=8); ink[(st[:,4]<40)[lab]]=0
    num,lab,st,_=cv2.connectedComponentsWithStats(1-ink,connectivity=8); ink[(st[:,4]<30)[lab]]=1
    o=cv2.GaussianBlur(ink.astype(np.float32),(0,0),1.5); o=np.clip((o-.5)*3.2+.5,0,1)
    return o # 1=tinta
