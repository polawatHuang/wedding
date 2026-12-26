"""แขนแบบ IK: มือไปแตะผิวของอีกคนจริง ข้อศอกเลือกมุมที่ไม่ทะลุตัวใคร"""
import sys;sys.path.insert(0,'.')
import human as H
from couple import *
import couple as C
from mathutils.bvhtree import BVHTree
_r=H.rot; H.rot=lambda ax,d: d if isinstance(ax,str) else _r(ax,d)
_ap=C.armpose
def armpose(p):
    o=_ap(p); o.update(p.get('_arm',{})); return o
C.armpose=armpose
nz=lambda v:np.asarray(v,float)/max(1e-9,np.linalg.norm(v))
BI={b['name']:i for i,b in enumerate(BM['bones'])}; PAR={b['name']:b['parent'] for b in BM['bones']}
w=wmat()[:13380]; ARM={s:w[:,[i for n,i in BI.items() if n.endswith('.'+s) and any(k in n for k in('upperarm','lowerarm','wrist','finger','meta'))]].sum(1) for s in 'LR'}
arm=ARM['L']+ARM['R']; F0=BA['faceVerts'].reshape(-1,4); F0=F0[(F0<13380).all(1)]
RS={'m':shape(MALE),'f':shape(FEM)}
def fr(a,b):
    a=nz(a); b=nz(np.asarray(b)-a*np.dot(a,b)); return np.array([a,b,np.cross(a,b)]).T
class Body:
    def __init__(s,k,p):
        s.k=k; s.p=p; s.R=RS[k]; s.g=math.radians(p['root'][0]); s.Q=np.array(Matrix.Rotation(s.g,3,'Z')); s.up=None; s.go()
    def go(s):
        s.M,s.J=pose_mats(s.R,armpose(s.p)); V=tobl(skin(s.R[:13380],w,s.M))
        if s.up is None: s.up=np.array([s.p['root'][1],s.p['root'][2],-(V[:,2].min() if s.k=='m' else s.R[:13380,1].min()*.1)])
        s.V=V@s.Q.T+s.up
    def world(s,v): return tobl(np.atleast_2d(v))@s.Q.T+s.up
    def dirm(s,d): d=s.Q.T@np.asarray(d,float); return np.array([d[0],d[2],-d[1]])
    def dirw(s,d): return s.Q@np.array([d[0],-d[2],d[1]])
    def model(s,x): return s.dirm(np.asarray(x)-s.up)*10
    def tree(s,torso=True):
        f=F0[(arm[F0]<.5).all(1)] if torso else F0
        return BVHTree.FromPolygons([tuple(v) for v in s.V],[tuple(map(int,q)) for q in f])
    def j(s,b): i=BI[b]; return (s.M[i]@np.r_[s.J[BM['bones'][i]['head']],1])[:3]
    def loc(s,x,y,z): return s.Q@np.array([x,y,0])+np.array([s.up[0],s.up[1],z])   # y ลบ = ด้านหน้า
def contact_side(b,tr,ang,z,sg):
    """จุดบนลำตัวที่มุม ang จากด้านหน้า (sg=+1 คือซ้ายของตัว)"""
    t=arm<.1; q=t&(abs(b.V[:,2]-z)<.03); c=b.V[q].mean(0); a=math.radians(ang); d=b.Q@np.array([sg*math.sin(a),-math.cos(a),0]); h=tr.ray_cast(Vector(c+d*.7),Vector(-d)); return np.array(h[0]),np.array(h[1])
def contact_top(b,tr,lat,back,sg):
    o=b.loc(sg*lat,back,3); o[:2]+=(b.V[(arm<.1)&(b.V[:,2]>1.25)&(b.V[:,2]<1.4)].mean(0)-b.up)[:2]-0; h=tr.ray_cast(Vector(o),Vector((0,0,-1))); return np.array(h[0]),np.array(h[1])
def solve(b,s,wr,Fd,Nd,pole,k=1,e0=None):
    """ตั้งแขนข้าง s ให้ข้อมืออยู่ที่ wr นิ้วชี้ไป Fd ฝ่ามือหันไป Nd (พิกัดโลก) k ผสมจากท่าเดิม"""
    J=b.J; B=lambda n:BM['bones'][BI[n]]; hd=lambda n:J[B(n+'.'+s)['head']]
    S0,E0,W0=hd('upperarm01'),hd('lowerarm01'),hd('wrist'); f0=J[B('finger3-1.'+s)['head']]-W0; sp=J[B('finger2-1.'+s)['head']]-J[B('finger5-1.'+s)['head']]; n0=np.cross(sp,f0); n0*= -np.sign(n0[1])
    hx=np.array(EL if s=='L' else ER,float); S=b.j('upperarm01.'+s); E=b.j('lowerarm01.'+s); Wk=b.j('wrist.'+s)
    T=b.model(wr); a=np.linalg.norm(E0-S0); c=np.linalg.norm(W0-E0)
    d=T-S; D=min(np.linalg.norm(d),(a+c)*.985); b.short=max(0,np.linalg.norm(d)-D)*10; T=S+nz(d)*D+b.dirm(b.p.get('_push',{}).get(s,(0,0,0)))*10; d=T-S; D=min(np.linalg.norm(d),(a+c)*.985); u=nz(d); T=S+u*D
    pw=b.dirm(pole); pk=(E-S)-u*np.dot(E-S,u); pw=nz(pw-u*np.dot(pw,u)); 
    pd=nz(nz(pk)*(1-k)+pw*k) if k<1 else pw; pd=nz(pd-u*np.dot(pd,u))
    x=(a*a-c*c+D*D)/(2*D); y=math.sqrt(max(a*a-x*x,1e-6)); El=S+u*x+pd*y
    hn=np.cross(El-S,T-El); Gu=fr(El-S,hn)@fr(E0-S0,hx).T; Gl=fr(T-El,hn)@fr(W0-E0,hx).T
    Gh1=fr(b.dirm(Fd),b.dirm(Nd))@fr(f0,n0).T; Gk=b.M[BI['wrist.'+s]][:3,:3]
    q=lambda G:Matrix(G.tolist()).to_quaternion(); Gh=np.array(q(Gk).slerp(q(Gh1),k).to_matrix())
    # แขนท่อนล่างช่วยบิดครึ่งหนึ่ง ข้อมือไม่หักเป็นเกลียว
    ax=nz(T-El); rel=q(Gh@Gl.T); v=np.dot(np.array(rel.axis),ax)*math.sin(rel.angle/2); tw=2*math.atan2(v,math.cos(rel.angle/2)); tw=(tw+math.pi)%(2*math.pi)-math.pi
    Gt=np.array(Matrix.Rotation(tw*.55,3,Vector(ax)))@Gl
    Gc=b.M[BI[PAR['upperarm01.'+s]]][:3,:3]; o=b.p.setdefault('_arm',{}); I=[]
    o['upperarm01.'+s]=[('M',Gc.T@Gu)]; o['upperarm02.'+s]=I; o['lowerarm01.'+s]=[('M',Gu.T@Gl)]; o['lowerarm02.'+s]=[('M',Gl.T@Gt)]; o['wrist.'+s]=[('M',Gt.T@Gh)]
    for j in(1,2,3):
        nm=f'finger1-{j}.{s}'
        if nm in BI:
            t0=nz(J[B(f'finger1-3.{s}')['tail']]-J[B(f'finger1-1.{s}')['head']]) if j==1 else None
            if j==1: nn=nz(n0); t1=nz(t0-nn*(np.dot(t0,nn)+.05)); o[nm]=[('M',np.eye(3)*(1-k)+k*np.array(Vector(t0).rotation_difference(Vector(t1)).to_matrix()) if k in(0,1) else np.array(Matrix.Identity(3).to_quaternion().slerp(Vector(t0).rotation_difference(Vector(t1)),k).to_matrix()))]
    for i in range(2,6): o[f'finger{i}-1.{s}']=[((0,0,1),-SG[s]*(12-9*k))]; o[f'finger{i}-2.{s}']=[((0,0,1),-SG[s]*(16-9*k))]
    return b.world(S)[0],b.world(El)[0],b.world(T)[0],math.degrees(tw)
def segd(p,q,r,s_,n=9):
    A=p+(q-p)*np.linspace(0,1,n)[:,None]; B=r+(s_-r)*np.linspace(0,1,n)[:,None]; return np.linalg.norm(A[:,None]-B[None],axis=2)
def sdist(tr,x):
    l,n,i,d=tr.find_nearest(Vector(x)); return d if (Vector(x)-l).dot(n)>0 else -d
def score(b,s,arm3,others,trees,own):
    S,E,W=arm3; c=0
    for a,q,r,skip in((S,E,.058,.35),(E,W,.047,0)):
        for t in np.linspace(skip,1,6):
            x=a+(q-a)*t
            for tr in trees: c+=max(0,r+.012-sdist(tr,x))*(1 if t<.9 or r>.05 else .4)
            if t>.6 or r<.05: c+=max(0,r-sdist(own,x))
        for (o1,o2) in others: c+=max(0,.105-segd(a+(q-a)*skip,q,o1,o2).min())*4
    return c
def best(b,s,wr,Fd,Nd,pref,others,trees,k=1):
    """ลองหมุนข้อศอกรอบแนวไหล่-ข้อมือ เลือกท่าที่ชนน้อยสุดและใกล้ท่าที่อยากได้"""
    S=b.world(b.j('upperarm01.'+s))[0]; ax=nz(wr-S); pr=nz(np.asarray(pref)-ax*np.dot(pref,ax)); own=b.tree(); r=[]; keep=dict(b.p.get('_arm',{}))
    for a in range(-90,91,10):
        pl=np.array(Matrix.Rotation(math.radians(a),3,Vector(ax)))@pr; q=solve(b,s,wr,Fd,Nd,pl,k); r.append((score(b,s,q[:3],others,trees,own)+abs(a)/90*.02,a,pl))
        b.p['_arm']=dict(keep)
    r.sort(key=lambda x:x[0]); return r[0]
SG={'L':1,'R':-1}
def embrace(pm,pf,km,kf,wm=None,wf=None,o={}):
    """km,kf = 0 ปล่อยแขนตามท่าเดิม ถึง 1 = แตะตัวอีกคนเต็มที่"""
    g=lambda k,d:o.get(k,d)
    m,f=Body('m',pm),Body('f',pf); tm,tf=m.tree(),f.tree(); segs=[]; info={}
    for s in 'LR':
        # มือชาย: โอบเอวด้านหลัง (ซ้ายของชายอยู่ฝั่งขวาของหญิง)
        sg=-SG[s]; ln=sum(np.linalg.norm(m.J[BM['bones'][BI[x+'.'+s]]['head']]-m.J[BM['bones'][BI[y+'.'+s]]['head']]) for x,y in(('upperarm01','lowerarm01'),('lowerarm01','wrist')))*.0965; Sw=m.world(m.j('upperarm01.'+s))[0]; lo,hi=40.,float(g('ma',126))
        def aimat(ang):
            P,n,F=palm(f,tf,ang,g('mz',1.17)+(.03 if s=='L' else 0),sg); return P,n,F,P+n*g('mt',.044)-F*.088
        if np.linalg.norm(aimat(hi)[3]-Sw)>ln:
            for _ in range(9):
                md=(lo+hi)/2; lo,hi=(md,hi) if np.linalg.norm(aimat(md)[3]-Sw)<ln else (lo,md)
            hi=lo
        P,n,F,W=aimat(hi)
        side=f.loc(sg*g('sx',.40),-.10,1.18); W=mid(m,s,W,side,km); pref=m.Q@np.array([SG[s]*.8,.25,-.6]); c=best(m,s,W,F,-n,pref,[],[tf],km) if wm is None else (0,0,wm[s])
        q=solve(m,s,W,F,-n,c[2],km); segs+=[(q[0]+(q[1]-q[0])*.3,q[1]),(q[1],q[2])]; info['m'+s]=(round(c[0],3),c[1],c[2],q[3],round(m.short,1))
    for s in 'LR':
        # มือหญิง: พาดบนบ่า ปลายนิ้วเลยไปด้านหลัง
        sg=-SG[s]; P,n=contact_top(m,tm,g('fl',.125),g('fb',.03),sg); n=nz(n+np.array([0,0,.6])); F=m.Q@np.array([-sg*g('fi',.35),1,0]); F=nz(F-n*np.dot(F,n))
        W=P+n*g('ft',.036)-F*.082; side=m.loc(sg*g('hx',.24),-g('hy',.26),0)+np.array([0,0,W[2]+g('hz',.03)]); W=mid(f,s,W,side,kf); pref=f.Q@np.array([SG[s]*g('fpo',.9),0,-g('fpd',.55)]); c=best(f,s,W,F,-n,pref,segs,[tm],kf) if wf is None else (0,0,wf[s])
        q=solve(f,s,W,F,-n,c[2],kf); info['f'+s]=(round(c[0],3),c[1],c[2],q[3],round(f.short,1))
    m.go(); f.go(); return m,f,info
def palm(f,tf,ang,z,sg):
    P,n=contact_side(f,tf,ang,z,sg); n=nz(n*np.array([1,1,.3])); tan=nz(np.cross([0,0,1],n)); a=math.radians(ang); back=f.Q@np.array([sg*math.cos(a),math.sin(a),0]); return P,n,nz(tan*np.sign(np.dot(tan,back))+np.array([0,0,.10]))
def mid(b,s,W,side,k):
    if k>=1: return W
    A=b.world(b.j('wrist.'+s))[0]; return A*(1-k)**2+side*2*k*(1-k)+W*k*k
def check(m,f):
    """ระยะผิวถึงผิว (ซม.) ค่าติดลบ = ทะลุ"""
    r={}; tm,tf=m.tree(False),f.tree(False)
    for n,b,t in(('หญิง>ชาย',f,tm),('ชาย>หญิง',m,tf)):
        for part,q in(('แขน',arm>.6),('ตัว',(arm<.3)&(b.V[:,2]>.85))):
            d=np.array([sdist(t,x) for x in b.V[q]]); r[n+part]=(round(d.min()*100,1),int((d<-.002).sum()))
    return r

def deep(b,t,s):
    """จุดที่แขนข้าง s จมลึกสุดในตัวอีกคน และทิศที่ต้องดันออก"""
    best=(9,None)
    for x in b.V[ARM[s]>.6]:
        l,n,i,d=t.find_nearest(Vector(x)); d=d if (Vector(x)-l).dot(n)>0 else -d
        if d<best[0]: best=(d,np.array(n))
    return best
