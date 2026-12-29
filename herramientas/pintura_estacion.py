"""Textura propia de chapa pintada (teselable): color casi blanco con suciedad, rugosidad y normal suaves."""
import numpy as np, os; from PIL import Image
r=np.random.default_rng(4); N=1024; f=np.fft.fftfreq(N)*N; k=np.hypot(*np.meshgrid(f,f)); k[0,0]=1
def ru(b,a=0,s=(1,1)):
    kx,ky=np.meshgrid(f,f); q=np.hypot(kx*s[0],ky*s[1]); q[0,0]=1; z=np.fft.ifft2(np.fft.fft2(r.normal(size=(N,N)))*q**-b*(q>a)).real; return (z-z.mean())/z.std()
g=ru(1.6); fino=ru(.6,40); vert=ru(1.3,2,(1,.12)); man=np.clip(g*.5+vert*.6-1.0,0,2.2)/2.2
ray=np.zeros((N,N))
for _ in range(70):
    x,y=r.integers(0,N,2); L=r.integers(8,70); a=r.normal(0,.5); t=np.arange(L); ray[(y+(t*np.sin(a))).astype(int)%N,(x+(t*np.cos(a))).astype(int)%N]=r.uniform(.3,1)
c=np.stack([.93-.30*man+.012*fino-.12*ray,.925-.32*man+.012*fino-.12*ray,.90-.36*man+.012*fino-.10*ray],-1); D='arte/texturas/pintura'; os.makedirs(D,exist_ok=True)
S=lambda a,n:Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'{D}/{n}.jpg',quality=84)
S(c,'color'); S(np.stack([np.ones((N,N)),np.clip(.46+.07*g+.05*fino+.3*man-.15*ray,.2,.95),np.zeros((N,N))],-1),'arm')
h=fino*.25+ru(2.2,3)*.7-ray*2; dx=np.roll(h,-1,1)-np.roll(h,1,1); dy=np.roll(h,-1,0)-np.roll(h,1,0); n=np.stack([-dx*.12,dy*.12,np.ones((N,N))],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); S(n*.5+.5,'normal')
