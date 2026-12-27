"""ท่าของธีม 7-10: vine = ยื่นมือรับเจ้าสาว · coast = จูงมือโบกทักทาย · forest = หมุนตัวเจ้าสาวใต้มือ · fair = จูงมือถือลูกโป่ง"""
import math,numpy as np
A=lambda *a:np.array(a,float)
def heart(ik,b,s,z=1.33,ang=8,lift=.045):
    """วางมือข้าง s แนบอกตัวเอง"""
    sg=1 if s=='L' else -1; p,n=ik.contact_side(b,b.tree(),ang,z,-sg); fd=b.Q@ik.nz([-sg,-.10,.42]); fd=ik.nz(fd-n*np.dot(fd,n)); ik.solve(b,s,p+n*lift-fd*.105,fd,-n,b.Q@A(sg*.8,.0,-1),1)
def vine(i,n=12):
    import ik
    a=i/n*math.tau; k=.5-.5*math.cos(a); s=math.sin(a); nz=ik.nz
    m=dict(root=(52,-.36+.010*k,0),lgL=6,lgR=-3,lzL=3,lzR=4,knL=4,knR=2,dnL=36,dnR=36,swL=20,swR=20,elL=30,elR=30,hd=9+3*k,ht=3*s,nk=6+4*k,side=1.4*s)
    f=dict(root=(312,.34-.010*k,0),lgL=0,lgR=0,knL=2,knR=2,lzL=3,lzR=3,dnL=38,dnR=38,swL=22,swR=22,elL=34,elR=34,hd=-8-3*k,ht=6+3*s,nk=-3,side=1.4*s)
    M=ik.Body('m',m); F=ik.Body('f',f); z=1.16+.02*k
    ik.solve(M,'L',A(-.085,-.10,z-.028),nz([1,-.1,.22]),nz([-.2,0,1]),nz([-.3,.5,-1]),1); ik.solve(F,'R',A(.095,-.10,z+.028),nz([-1,-.1,-.12]),nz([0,0,-1]),nz([.4,.5,-1]),1); heart(ik,M,'R')
    ik.solve(F,'L',F.loc(.37,-.05,.99),F.Q@nz([.50,-.15,-.85]),F.Q@nz([-.5,.1,-.5]),F.Q@A(.5,.9,-.4),1); return m,f
def coast(i,n=12):
    import ik
    a=i/n*math.tau; s=math.sin(a); c=math.cos(a); nz=ik.nz
    m=dict(root=(14,-.30,0),lgL=3,lgR=-2,lzL=3,lzR=5,knL=3,knR=2,dnL=36,dnR=36,swL=10,swR=20,elL=20,elR=30,hd=4+2*s,ht=-4+3*c,nk=-1,side=1.5*s)
    f=dict(root=(346,.30,0),lgL=0,lgR=0,knL=2,knR=2,lzL=3,lzR=3,dnL=38,dnR=38,swL=22,swR=12,elL=34,elR=20,hd=-4+2*s,ht=5+3*c,nk=-1,side=1.5*s)
    M=ik.Body('m',m); F=ik.Body('f',f); sw=.02*s; z=.94
    ik.solve(M,'L',A(-.034,-.13+sw,z),nz([.10,-.30,-1]),nz([1,.1,0]),nz([-.2,1,-.3]),1); ik.solve(F,'R',A(.036,-.13+sw,z+.012),nz([-.10,-.30,-1]),nz([-1,.1,0]),nz([.2,1,-.3]),1)
    w=.34*s; ik.solve(M,'R',A(-.67-.03*s,-.16,1.42),nz([-.20-w,-.05,1]),nz([.05,-1,0]),nz([-.7,.3,-1]),1); w=.34*c; ik.solve(F,'L',A(.62+.03*c,-.16,1.34),nz([.20+w,-.05,1]),nz([-.05,-1,0]),nz([.7,.3,-1]),1); return m,f
def forest(i,n=12):
    import ik
    t=i/n; a=t*math.tau; nz=ik.nz; s=math.sin(a)
    m=dict(root=(50,-.36,.03),lgL=5,lgR=-3,lzL=3,lzR=4,knL=4,knR=2,dnL=36,dnR=36,swL=20,swR=20,elL=30,elR=30,hd=8+2*s,ht=3*s,nk=-2,side=1.4*s)
    f=dict(root=(332+20*s,.28,0),lgL=0,lgR=0,knL=2,knR=2,lzL=3,lzR=3,dnL=38,dnR=38,swL=22,swR=22,elL=34,elR=34,hd=0,ht=4,nk=-6,side=0)
    M=ik.Body('m',m); F=ik.Body('f',f); H=A(.01,-.11,1.79)
    ik.solve(M,'L',H+A(-.095,-.02,-.02),nz([1,-.05,.30]),nz([.2,0,1])*-1,nz([-.3,-.4,-1]),1); d=nz(F.Q@A(-.25,-.12,0)); fw=nz(A(-.16,-.06,1)); ik.solve(F,'R',H+A(.03,.0,-.115),fw,nz(F.Q@A(.2,-1,.1)),F.Q@A(-1,-.15,-.3),1); heart(ik,M,'R')
    # มือซ้ายจับกระโปรงกางออกข้างตัว
    ik.solve(F,'L',F.loc(.37,-.06,1.0),F.Q@nz([.55,-.15,-.8]),F.Q@nz([-.5,.1,-.5]),F.Q@A(.5,.9,-.4),1); return m,f
def fair(i,n=12):
    import ik
    a=i/n*math.tau; s=math.sin(a); c=math.cos(a); nz=ik.nz
    m=dict(root=(26,-.30,0),lgL=3,lgR=-2,lzL=3,lzR=5,knL=3,knR=2,dnL=36,dnR=36,swL=10,swR=20,elL=20,elR=30,hd=14+3*c,ht=2+3*s,nk=3,side=1.6*s)
    f=dict(root=(334,.30,0),lgL=0,lgR=0,knL=2,knR=2,lzL=3,lzR=3,dnL=38,dnR=38,swL=22,swR=12,elL=34,elR=20,hd=-14-3*c,ht=5+3*s,nk=2,side=1.6*s)
    M=ik.Body('m',m); F=ik.Body('f',f); sw=.02*s; z=.94
    ik.solve(M,'L',A(-.034,-.13+sw,z),nz([.10,-.30,-1]),nz([1,.1,0]),nz([-.2,1,-.3]),1); ik.solve(F,'R',A(.036,-.13+sw,z+.012),nz([-.10,-.30,-1]),nz([-1,.1,0]),nz([.2,1,-.3]),1)
    ik.solve(M,'R',A(-.60,-.20,1.20+.012*s),nz([.05,-.55,.75]),nz([1,-.1,.1]),nz([-.7,.2,-1]),1); ik.solve(F,'L',A(.56,-.20,1.14+.012*c),nz([-.05,-.55,.75]),nz([-1,-.1,.1]),nz([.7,.2,-1]),1); return m,f
def balloons(i,n=12):
    """ลูกโป่งในมือทั้งสอง เชือกผ่านกำมือ แกว่งตามลม"""
    import fairt as R; M=R.mats(); a=i/n*math.tau; s=math.sin(a); c=math.cos(a)
    for hx,hz,sg,L in((-.594,1.265+.012*s,-1,((0,-.10,2.02,.150),(2,-.02,2.23,.135),(3,-.20,2.28,.125))),(.554,1.205+.012*c,1,((1,.10,1.93,.140),(4,.00,2.13,.125),(0,.19,2.20,.115)))):
        for k,(b,dx,z,r) in enumerate(L): x=hx+dx+.022*math.sin(a+k); y=-.20+.09*(k-1); zz=z+.012*math.cos(a+k*2); R.ball_(M,b,x,y,zz,r,(0,.06*math.sin(a+k),0)); R.tube([(x,y,zz-1.1*r),((x*.45+hx*.55),-.24,(zz-r)*.5+hz*.5),(hx,-.262,hz),(hx+.01*sg,-.262,hz-.06),(hx+.03*sg,-.25,hz-.24)],.0022,M['g'],5)
def zoo(i,n=12):
    """ลูบหัวลูกช้าง อีกมือจูงเจ้าสาวที่โบกทักทาย"""
    import ik
    a=i/n*math.tau; s=math.sin(a); c=math.cos(a); nz=ik.nz
    m=dict(root=(2,-.16,0),lgL=3,lgR=-2,lzL=3,lzR=6,knL=3,knR=2,dnL=36,dnR=36,swL=10,swR=20,elL=20,elR=30,hd=9+2*s,ht=7+2*c,nk=5,side=-3+1.2*s)
    f=dict(root=(346,.42,0),lgL=0,lgR=0,knL=2,knR=2,lzL=3,lzR=3,dnL=38,dnR=38,swL=22,swR=12,elL=34,elR=20,hd=3+2*s,ht=5+3*c,nk=1,side=1.5*s)
    M=ik.Body('m',m); F=ik.Body('f',f); sw=.02*s; z=.94; x=.13
    ik.solve(M,'L',A(x-.034,-.13+sw,z),nz([.10,-.30,-1]),nz([1,.1,0]),nz([-.2,1,-.3]),1); ik.solve(F,'R',A(x+.036,-.13+sw,z+.012),nz([-.10,-.30,-1]),nz([-1,.1,0]),nz([.2,1,-.3]),1)
    # ฝ่ามือวางบนหลังหัวลูกช้าง เลื่อนไปมาเบา ๆ
    ik.solve(M,'R',A(-.41+.014*c,-.25,.880),nz([-1,-.30,-.10]),nz([-.08,0,-1]),nz([-.6,.6,-.4]),1)
    w=.34*c; ik.solve(F,'L',A(.76+.03*c,-.16,1.34),nz([.20+w,-.05,1]),nz([-.05,-1,0]),nz([.7,.3,-1]),1); return m,f
def zoofriends(i,n=12):
    """ลูกช้างชูงวง กับเพนกวินโบกปีก"""
    import zooa as Z, zoot as T; a=i/n*math.tau; s=math.sin(a); FL,LF=T.fls(); P=T.trunk_pose(.72+.10*s); f=11*math.sin(a*2); P['eL']=[((0,0,1),-17-5*math.sin(a*2))]; P['eR']=[((0,0,1),f+10)]; P['head']=[]; 
    Z.animal('elephant',(-.69,.08,0),-74,.55,P,.016,deco=lambda on,S:on('head',lambda:T.cluster(FL,LF,(.80,-.33,1.70),.17,__import__('random').Random(3),9,6,(.55,-.75,.45)))); Z.animal('penguin',(.985,-.12,0),-104,.50,{'root':[((1,0,0),4*s)],'wR':[((1,0,0),-62-24*s)],'wL':[((1,0,0),10+5*s)]},.012)
