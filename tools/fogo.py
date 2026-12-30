"""Gera 64 campos de combustão advectados. R = temperatura, G = combustível, B = fuligem."""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from pathlib import Path
from subprocess import run
H,W,N=176,128,8
rng=np.random.default_rng(78)
y,x=np.indices((H,W),dtype=np.float32);Z=x*0
U=Z.copy();V=Z.copy();heat=Z.copy();fuel=Z.copy();smoke=Z.copy()
src=np.exp(-((x-64)/39)**6)*np.exp(-((y-10-3*np.cos(x*.4))/6)**2)
out=[]
def adv(q,xy):return map_coordinates(q,xy,order=1,mode='constant')
def dx(a):return (np.roll(a,-1,1)-np.roll(a,1,1))*.5
def dy(a):return (np.roll(a,-1,0)-np.roll(a,1,0))*.5
def diffuse(a):return (np.roll(a,-1,1)+np.roll(a,1,1)+np.roll(a,-1,0)+np.roll(a,1,0))*.25
for i in range(420):
 p=np.array([y-V*.53,x-U*.53])
 U,V,heat,fuel,smoke=[adv(q,p) for q in [U,V,heat,fuel,smoke]]
 if not i%4:
  n=gaussian_filter(rng.normal(size=(H,W)).astype('f'),2.9)*10
  g=gaussian_filter(rng.normal(size=W).astype('f'),3.65)*4
 flow=src*(.77+.43*g[None,:]+.31*n)
 U=U*.964+(.168*n+.13*np.sin(.086*i)-.008*(x-64))*np.minimum(heat,1)
 V=V*.964+.461*heat+.05*n+.19*flow
 curl=dx(V)-dy(U)
 u=dx(abs(curl));v=dy(abs(curl));a=.126*curl/(.0001+np.sqrt(u*u+v*v))
 U+=v*a;V-=u*a
 d=dx(U)+dy(V)
 P=Z
 for k in range(9):P=diffuse(P)-d*.25
 U-=dx(P);V-=dy(P)
 fuel=np.clip(fuel*.956+flow*.411-.023,0,1.25)
 heat=np.clip((heat*.985+.112*fuel-.029+.13*flow),0,1.57)
 heat=heat*.846+.154*diffuse(heat)
 smoke=np.clip(smoke*.984+.037*heat,0,1)
 if i>=100 and i%4==0:out.append(np.stack([heat/1.57,fuel/1.25,smoke],2))
# Transição circular de 16 quadros com dissipação nas bordas
buf=np.zeros((H*N,W*N,3),'uint8')
for j in range(N*N):
 w=.5+.5*np.cos(min(1,j/16)*np.pi)
 f=out[j]*(1-w)+(out[j+64] if j<16 else out[0])*w
 f*=np.minimum.reduce([np.ones_like(x),x/12,(W-1-x)/12,(H-1-y)/24,y/6])[:,:,None]
 r,c=divmod(j,N);buf[H*r:H*r+H,W*c:W*c+W]=np.clip(f[::-1]*255,0,255).astype('uint8')
run(['convert','-size',f'{W*N}x{H*N}','-depth','8','rgb:-','-quality','92','data/brasa.webp'],input=buf.tobytes(),check=True)
