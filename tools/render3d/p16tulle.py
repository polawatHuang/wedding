"""ผ้าโปร่งจากความหนาแน่นของเส้นใย: นับเส้นใยหลายหมื่นเส้นที่พับซ้อนกัน ตรงไหนพับจึงสว่างเองเหมือนผ้าจริง : python p16tulle.py <ปลายทาง>"""
import numpy as np,cv2,sys
O=sys.argv[1].rstrip('/')+'/'; rng=np.random.default_rng(12); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def fold(v,u,r,n=7):
    """ระยะพับของเส้นใย v ณ ตำแหน่ง u ตามความยาว"""
    y=np.zeros(np.broadcast(v,u).shape,'f4')
    for k in range(1,n+1): y+=np.sin(v*2*np.pi*(k*1.3+r[k,0])+r[k,1]*6.28+u*(r[k,2]-.5)*5)*r[k,3]/k**.8
    return y
def save(n,D,hem,q=78):
    D=D/np.percentile(D[D>0],97); a=1-np.exp(-D*1.6); a=np.clip(a*.84+hem*.5,0,.94); lit=np.clip(.80+.24*G(D,1.2)**.7+.1*hem,0,1); im=np.dstack([lit*c for c in(238,246,253)]+[a*255]); cv2.imwrite(O+n+'.png',np.clip(im,0,255).astype('u1'))
def acc(D,X,Y,w): 
    h,W=D.shape; x0=np.floor(X).astype(int); y0=np.floor(Y).astype(int); fx,fy=X-x0,Y-y0
    for dx,dy,k in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
        xx,yy=x0+dx,y0+dy; m=(xx>=0)&(yy>=0)&(xx<W)&(yy<h); np.add.at(D,(yy[m],xx[m]),(k*w)[m])
def swag(W=1400,H=560):
    D=np.zeros((H,W),'f4'); M=np.zeros((H,W),'f4'); x=np.arange(W,dtype='f4'); u=x/W
    for s in range(3):
        r=rng.random((9,4)); c=H*(.50+.13*np.sin(u*6.28*(.9+.1*s)+s*.9+.3)+.03*np.sin(u*14+s*2)); wd=H*(.30+.10*np.sin(u*6.28*1.1+s*2.1)+.02*np.sin(u*17))
        for v in np.linspace(0,1,2600,dtype='f4'):
            y=c+wd*((v-.5)*.8+fold(v,u,r)*.17); acc(D,x,y,np.full(W,.35,'f4')); 
            if v in(0,1): acc(M,x,y,np.full(W,1.,'f4'))
    save('tulswag',G(D,.8),np.clip(G(M,1.3)*3.2,0,1))
def fan(S=1000):
    D=np.zeros((S,S),'f4'); M=np.zeros((S,S),'f4'); t=np.linspace(0,1,1500,dtype='f4')
    for s in range(2):
        r=rng.random((9,4))
        for v in np.linspace(0,1,3400,dtype='f4'):
            a=np.pi/2*(.02+.96*v)+fold(v,t*.8,r)*.16*t**.5; L=S*(.90+.05*np.sin(v*9+s*2)+.03*np.sin(v*31+s)); q=t*L; X=q*np.cos(a)-8; Y=q*np.sin(a)*(1+.0*t)-8+40*np.sin(t*3.14)*(v-.5); acc(D,X,Y,(.3+2.2*t)*.5)
            X,Y=X[-3:],Y[-3:]; acc(M,X,Y,np.full(3,.35,'f4'))
        for v,e in((0,0),(1,0)): pass
    yy,xx=np.mgrid[:S,:S]; rr=np.hypot(xx,yy)/S; save('tulle',G(D,.9)*np.clip(1.15-rr*.35,0,1),np.clip(G(M,1.5)*1.1,0,1))
swag(); fan()
