import numpy as np,cv2
W,H=1024,512; la=(np.arange(H)+.5)/H*np.pi-np.pi/2; lo=np.arange(W)/W*2*np.pi; LO,LA=np.meshgrid(lo,la); P=np.stack([np.cos(LA)*np.cos(LO),np.cos(LA)*np.sin(LO),np.sin(LA)],-1).astype('f4'); rg=np.random.default_rng(3); Z=np.zeros((H,W),'f4')
def nz(k,o):
    a=np.zeros((H,W),'f4')
    for j in range(o):
        for _ in range(9): d=rg.normal(size=3); d/=np.linalg.norm(d); a+=np.sin(P@d*k*2**j+rg.uniform(0,6.28))/2**j/5
    return a
n1,n2=nz(3,4),nz(11,3); Z+=.012*n1+.006*n2
for i in range(330):
    c=rg.normal(size=3); c/=np.linalg.norm(c); r=.028+.25*rg.random()**4.2; t=np.arccos(np.clip(P@c,-1,1))/r; m=t<1.8; Z[m]+=(-r*.20*np.clip(1-t*t,0,1)**.7+r*.09*np.exp(-((t-1.06)/.16)**2))[m]
gx=(np.roll(Z,-1,1)-np.roll(Z,1,1))/(4*np.pi/W)/np.maximum(np.cos(LA),.25); gy=np.gradient(Z,np.pi/H,axis=0); sh=np.clip(1-1.25*gx*-1*.8+-gy*-1*.9,.35,1.55); mare=1/(1+np.exp(-(n1-.25)*4)); c1,c2=np.array([222,214,212.]),np.array([176,158,158.]) # BGR
im=(c1*(1-mare[...,None]*.75)+c2*mare[...,None]*.75)*(.55+.45*sh[...,None])*(1+.03*n2[...,None]); cv2.imwrite('out/f/space/p/moonmap.png',np.clip(im,0,255).astype('u1'))
