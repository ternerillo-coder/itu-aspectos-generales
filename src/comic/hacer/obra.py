"""Pasa a tinta las fotos y esquemas de la clase y calcula en qué orden se dibuja cada trazo.
Uso: python3 src/comic/hacer/obra.py (necesita numpy y opencv); después, python3 build.py"""
import sys,os;sys.dont_write_bytecode=True;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(sys.path[0])
from tinta import tinta;import cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
F='../../fotos/'
def recorta(im,c): h,w=im.shape[:2]; return im if not c else im[int(c[1]*h):int(c[3]*h),int(c[0]*w):int(c[2]*w)]
def crop_a(im,c,asp):  # ajusta el recorte al formato de la viñeta
    h,w=im.shape[:2]; x,y,X,Y=c; cx,cy=(x+X)/2*w,(y+Y)/2*h; W,H=(X-x)*w,(Y-y)*h
    if W/H>asp: H=W/asp
    else: W=H*asp
    if W>w: W=w;H=W/asp
    if H>h: H=h;W=H*asp
    cx=min(max(cx,W/2),w-W/2);cy=min(max(cy,H/2),h-H/2); return ((cx-W/2)/w,(cy-H/2)/h,(cx+W/2)/w,(cy+H/2)/h)
def tiempo(ink,semilla):
    """0..1: cuándo llega la tinta a cada punto. Primero la pluma sigue los contornos; después el pincel rellena en zigzag."""
    r=np.random.RandomState(semilla); H,W=ink.shape; m=(ink>.5).astype(np.uint8); T=np.full((H,W),1.,np.float32)
    # relleno a pincel
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); a=-.62; u=xx*np.cos(a)+yy*np.sin(a); v=-xx*np.sin(a)+yy*np.cos(a)
    n=cv2.resize(r.rand(9,14).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); v=v+n*70; an=46.; b=np.floor((v-v.min())/an); nb=b.max()+1; q=(u-u.min())/(u.max()-u.min()); q=np.where(b%2==0,q,1-q)
    # tres pinceles a la vez para que no sea una persiana
    g=(b%3); orden=(np.floor(b/3)+q)/np.ceil(nb/3); T=.34+.62*np.clip(orden*.9+g*.045+.03*n,0,1)
    # contornos
    cs,_=cv2.findContours(m,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cs=[c[:,0] for c in cs if len(c)>25]; cs.sort(key=len,reverse=True); L=np.full((H,W),9.,np.float32)
    for i,c in enumerate(reversed(cs)):
        k=len(cs)-1-i; t0=.0 if k<4 else .02+.36*r.rand(); vel=1/ (2600. if k<4 else 1500.); 
        N=len(c); vuelta=max(1,int(np.ceil(N*vel/.42)))  # varias plumas en los contornos larguísimos
        st=np.arange(0,N,7)
        for j in st: 
            s=(j%(N/vuelta))*vel+t0; cv2.line(L,tuple(int(z) for z in c[j]),tuple(int(z) for z in c[min(N-1,j+7)]),float(min(s,.8)),5)
    T=np.minimum(T,L); T[m==0]=1; 
    # el borde suavizado hereda el instante de la tinta vecina
    E=cv2.erode(T,np.ones((5,5),np.uint8)); return np.where(m==1,T,E)
P=dict( # nombre: fuente, recorte, formato, ancho y ajustes
 guardia=('pasillo',(0,.05,1,.95),1560/600,1560,dict(lo=.3)),
 frio=('elena',(.5,.0,.98,.98),1000/600,1300,dict()),
 mano=('mano',(.25,.05,1,1),1144/600,1400,dict(lo=.34,mid=.58)),
 rinon=('f/rinon.webp',(0,0,1,1),1000/700,1500,dict(eq=.1,lo=.34,mid=.7)),
 piedra=('f/piedra.webp',(.38,.05,.92,1),780/700,1200,dict(eq=.35)),
 hunde=('elena',(.56,.02,.95,.8),1000/724,1400,dict(lo=.50,mid=.68)),
 sangre=('f/sangre.webp',(.42,0,1,1),840/724,1200,dict(lo=.28,mid=.46)),
 jota=('f/jota.webp',(.36,.05,.92,1),1000/724,1400,dict(lo=.34,mid=.5,eq=.35)),
 alba=('f/alba.webp',(0,0,.62,1),840/724,1200,dict(lo=.12,mid=.3,eq=.3)))
def hace(kv):
    k,(s,c,asp,W,o)=kv; src=s if '/' in s else F+s+'.jpg'; im=cv2.imread(src); c=crop_a(im,c,asp); a=tinta('',src=src,crop=c,W=W,**o); H=a.shape[0]
    im=cv2.resize(recorta(im,c),(W,H)); R=np.zeros((H,W),np.float32); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    if k=='rinon': R=cv2.resize(recorta(cv2.imread('f/rinon_r.webp',0),c),(W,H)).astype(np.float32)/255
    if k in('sangre','jota'): 
        
        R=cv2.inRange(hsv,(20,95,95),(38,255,255))
        if k=='jota': B,G,Q=cv2.split(np.clip(cv2.GaussianBlur(im,(0,0),1.2).astype(np.float32)*6,0,255)); R=((G>78)&(G>Q*.72)&(G<Q*1.3)&(B<G*.92)).astype(np.uint8)*255
        R=cv2.morphologyEx(R,cv2.MORPH_OPEN,np.ones((3,3))); R=cv2.dilate(cv2.morphologyEx(R,cv2.MORPH_OPEN,np.ones((3,3))),np.ones((9,9))).astype(np.float32)/255; a=np.where(cv2.GaussianBlur(R,(0,0),2)>.45,0,a) if k=='sangre' else np.where(cv2.erode(R,np.ones((5,5)))>.5,0,a)
    if k=='hunde':
        b,g,r=[cv2.GaussianBlur(z.astype(np.float32),(0,0),6) for z in cv2.split(im)]; R=((g>r*.97)).astype(np.uint8); R=cv2.morphologyEx(R,cv2.MORPH_OPEN,np.ones((25,25)));n,l,st,_=cv2.connectedComponentsWithStats(R);R=(l==(1+np.argmax(st[1:,4]))).astype(np.float32); R=cv2.GaussianBlur(R,(0,0),1.5)
    T=tiempo(a.astype(np.float32),len(k)); h2=H//2*2; pila=np.vstack([a[:h2],T[:h2],cv2.GaussianBlur(R,(0,0),1.)[:h2]]); cv2.imwrite(f'../{k}.webp',(pila*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
    return k,W,h2,os.path.getsize(f'../{k}.webp')//1024
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e: print(*e.map(hace,P.items()),sep='\n')
