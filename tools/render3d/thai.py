"""คู่บ่าวสาวชุดไทย: ราชปะแตน โจงกระเบน / สไบ ผ้านุ่งจีบหน้านาง และท่าไหว้
thai.py <เฟรม> [low]"""
import sys; ARGV=sys.argv[1]; LOW='low' in sys.argv; sys.argv=['x','0,']
from ik import *
from flora import lin
from sala import goldm
F4=BA['faceVerts'].reshape(-1,4); BODY=(F4<13380).all(1); SM={'expression/units/asian/'+k:v for k,v in {'mouth-corner-puller':.8,'mouth-elevation':.3,'eyebrows-left-inner-up':1.0,'eyebrows-right-inner-up':1.0,'eyebrows-left-extern-up':.2,'eyebrows-right-extern-up':.2,'eye-left-opened-up':.5,'eye-right-opened-up':.5}.items()}
yy=lambda J,n:J[n+'____head'][1]
def normals(R):
    N=np.zeros_like(R); q=R[F4[BODY]]; fn=np.cross(q[:,2]-q[:,0],q[:,3]-q[:,1])
    for k in range(4): np.add.at(N,F4[BODY][:,k],fn)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def garment(name,R,N,M,ok,off,m,smooth=5,th=.004,fix=None,uv=None):
    """ผ้าที่ตามตัวจริง: คัดผิวแล้วดันออก จึงขยับตามกระดูกโดยไม่ทะลุ"""
    sel=BODY&ok[F4].all(1); B=R+N*np.asarray(off).reshape(-1,1); 
    if fix is not None: B=fix(B)
    V=skin(B,wmat(),M); u=np.unique(F4[sel]); mp=-np.ones(len(R),int); mp[u]=range(len(u)); o=mesh(name,tobl(V[u]),mp[F4[sel]],np.full(sel.sum(),4),*((uv,F4[sel].ravel()) if uv is not None else ())); o.data.materials.append(m)
    so=o.modifiers.new('so','SOLIDIFY'); so.thickness=th; so.offset=1; sm=o.modifiers.new('sm','SMOOTH'); sm.iterations=smooth; sb=o.modifiers.new('s','SUBSURF'); sb.levels=0; sb.render_levels=2; return o
def bones(*k): return wmat()[:,[i for n,i in BI.items() if any(x in n for x in k)]].sum(1)
def silk(name,c,r=.38,sheen=.5,weave=170):
    m=mat(name,lin(c),r,sheen=sheen); n=m.node_tree.nodes;l=m.node_tree.links; t=n.new('ShaderNodeTexCoord'); w=n.new('ShaderNodeTexWave'); w.bands_direction='Z'; w.inputs['Scale'].default_value=weave; l.new(t.outputs['Object'],w.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; b.inputs['Distance'].default_value=.003; l.new(w.outputs[1],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); return m
def brocade(name,base,gold='#f3c063',nx=15,ny=17,hem=.17):
    """ผ้ายก: ลายดอกพิกุลในตาข่ายข้าวหลามตัด เชิงผ้าทองกว้าง (uv: รอบตัว, สูง 0=ชาย)"""
    m=mat(name,lin(base),.36,sheen=.35); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; uv=n.new('ShaderNodeUVMap'); s=n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0],s.inputs[0])
    def M(op,a,b=None,c=None):
        q=n.new('ShaderNodeMath'); q.operation=op
        for i,x in enumerate((a,b,c)):
            if x is None: continue
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: l.new(x,q.inputs[i])
        return q.outputs[0]
    U,V=s.outputs[0],s.outputs[1]; a=M('MULTIPLY',U,nx*6.2832); b=M('MULTIPLY',V,ny*6.2832/2); d=M('MULTIPLY',M('COSINE',M('MULTIPLY',M('ADD',a,b),.5)),M('COSINE',M('MULTIPLY',M('SUBTRACT',a,b),.5))); ln=M('LESS_THAN',M('ABSOLUTE',d),.10); fl=M('GREATER_THAN',M('ABSOLUTE',d),.62); g=M('MAXIMUM',ln,fl)
    a2=M('MULTIPLY',U,nx*3*6.2832); v2=M('MULTIPLY',V,ny*3*6.2832/2); h=M('GREATER_THAN',M('ADD',M('SINE',a2),M('MULTIPLY',M('SINE',v2),1.0)),-.35); inh=M('LESS_THAN',V,hem); ed=M('MULTIPLY',M('GREATER_THAN',V,hem),M('LESS_THAN',V,hem+.022)); g=M('MAXIMUM',M('MAXIMUM',M('MULTIPLY',g,M('SUBTRACT',1,inh)),M('MULTIPLY',h,inh)),ed)
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*lin(base),1); mx.inputs[7].default_value=(*lin(gold),1); l.new(g,mx.inputs[0]); l.new(mx.outputs[2],p.inputs['Base Color']); l.new(M('MULTIPLY',g,.75),p.inputs['Metallic']); bu=n.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=.003; bu.inputs['Strength'].default_value=.5; l.new(g,bu.inputs['Height']); l.new(bu.outputs[0],p.inputs['Normal']); return m
def sabaim():
    m=silk('sb','#f2789a',.36,.6,0); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; uv=n.new('ShaderNodeUVMap'); s=n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0],s.inputs[0]); a=n.new('ShaderNodeMath'); a.operation='ABSOLUTE'; l.new(s.outputs[1],a.inputs[0]); g=n.new('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.80; l.new(a.outputs[0],g.inputs[0])
    x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(*lin('#f2789a'),1); x.inputs[7].default_value=(*lin('#f3bd5c'),1); l.new(g.outputs[0],x.inputs[0]); l.new(x.outputs[2],p.inputs['Base Color']); l.new(g.outputs[0],p.inputs['Metallic'])
    k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=40; l.new(s.outputs[1],k.inputs[0]); c=n.new('ShaderNodeMath'); c.operation='SINE'; l.new(k.outputs[0],c.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.8; b.inputs['Distance'].default_value=.006; l.new(c.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); return m
def beads(P,r,m):
    V=[];F=[]
    for p in P:
        q=len(V)
        for j in range(6):
            for k in range(8): t=j/5*math.pi; a=k*.7854; V.append((p[0]+r*math.sin(t)*math.cos(a),p[1]+r*math.sin(t)*math.sin(a),p[2]+r*math.cos(t)))
        F+=[(q+j*8+k,q+(j+1)*8+k,q+(j+1)*8+(k+1)%8,q+j*8+(k+1)%8) for j in range(5) for k in range(8)]
    o=mesh('bd',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); return o
def finish(d,objs,g):
    z=d['P'][:,2].min()
    for o in objs: o.location.z-=z
    d['root']=root(objs,g); d['z']=z; return d
def groom(p,ps=None):
    ps=ps or armpose(p); GD=goldm('mg','#e9b355',.25)
    m=human('man',dict(MALE,**SM),'young_asian_male',ps,[('hair','short04',dict(tint=(.22,.17,.15),rough=.4)),('eyebrows','eyebrow001',dict(tint=(.12,.09,.08)))]+EYE,tone=(1.0,.93,.88)); O=[o for k,o in m.items() if k not in('P','J')]
    R=shape(MALE); M,J=pose_mats(R,ps); N=normals(R); x,y,z=R.T; an=yy(J,'foot.L'); hand=bones('wrist','finger','meta'); leg=bones('leg','foot','toe'); yh=yy(J,'upperleg01.L'); yn=yy(J,'neck01'); ykn=yy(J,'lowerleg01.L'); hd=bones('head','jaw','eye','tongue','oris','levator')
    iv=silk('iv','#fff4e4',.5,.35,120)
    # เสื้อราชปะแตน คอตั้ง ชายเสื้อคลุมสะโพก
    hem=yh-.75; O.append(garment('coat',R,N,M,(y>hem-.35)&(hand<.35)&(y<yn+.42)&(hd<.6),.05+(.04+.30*np.clip((yh+1.4-y)/2.2,0,1))*(bones('arm')<.3),iv,7,fix=lambda B:np.c_[B[:,0],np.maximum(B[:,1],hem),B[:,2]]))
    cc=(y>yn+.02)&(y<yn+.62)&(hd<.9)&(bones('arm','clav','shoulder')<.4); O.append(garment('collar',R,N,M,cc,.17,iv,3,.006))
    # โจงกระเบน พองช่วงขา รวบใต้เข่า
    t=np.clip((yh-y)/(yh-ykn),0,1.4); lc=np.sign(x)*.9; th=np.arctan2(z,x-lc); pf=.14+.58*np.sin(np.clip(t/1.34,0,1)*math.pi)**.75+(.085*np.cos(th*11+y*.9)+.05*np.cos(th*6-y*1.6))*np.clip(t*3,0,1); jm=silk('jk','#b8456a',.33,.7,150); O.append(garment('jong',R,N,M,(y<yh+1.0)&(y>ykn-1.25)&(hand<.1)&(bones('arm')<.1),pf,jm,4,fix=lambda B:np.c_[B[:,0],np.maximum(B[:,1],ykn-1.0),B[:,2]]))
    O.append(garment('sock',R,N,M,(y<ykn-.2)&(y>an-.1),.05,mat('sk',lin('#fffaf2'),.75),3)); O.append(garment('shoe',R,N,M,(y<an+.12),.27,mat('sh',(.012,.010,.012),.18,Coat_Weight=.6),22))
    # ชายพกและจีบหน้า
    c=(R[(np.abs(y-yh)<.4)&(np.abs(R[:,0])<.5)&(bones('arm')<.1)]); zf=c[:,2].max(); V=[]; nu,nv=30,26
    for j in range(nv+1):
        for i in range(nu+1): u=i/nu*2-1; q=j/nv; V.append((u*(.55-.20*q),yh-.2-q*(yh-ykn)*.72,zf+.30+.10*math.cos(u*16)*(.4+q*.6)-.10*u*u+.10*math.sin(q*3)))
    V=(np.c_[np.array(V),np.ones(len(V))]@M[BI['root']].T)[:,:3]; o=mesh('fold',tobl(V),np.array([(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]),np.full(nu*nv,4)); o.data.materials.append(jm); O.append(o)
    # กระดุมทองห้าเม็ด ตามแนวอกหลังจัดท่า
    B=skin(R+N*.20,wmat(),M); P=[]
    for yb in np.linspace(yn+.25,yh+1.1,5): i=np.argmin(np.where((R[:,2]>0)&(np.arange(len(R))<13380),np.hypot(R[:,0]*1.5,y-yb),9)); P.append(tobl(B[i:i+1])[0])
    O.append(beads(P,.0125,GD)); return finish(m,O,p['root'])
def bride(p,ps=None):
    ps=ps or armpose(p); GD=goldm('fg','#f0bb58',.22)
    f=human('fem',dict(FEM,**SM),'young_asian_female',ps,[('hair','rehmanpolanski_hair_bun_brown',dict(tint=(.20,.14,.12),rough=.38)),('eyebrows','eyebrow004',dict(tint=(.14,.10,.09)))]+EYE,'spine04____head',(1.0,.95,.90)); O=[o for k,o in f.items() if k not in('P','J')]
    R=shape(FEM); M,J=pose_mats(R,ps); N=normals(R); x,y,z=R.T; arm=bones('arm','wrist','finger','meta'); yb=yy(J,'breast.L'); yh=yy(J,'upperleg01.L'); yw=yy(J,'spine04'); yn=yy(J,'neck01'); hd=bones('head','jaw','eye','tongue','oris','levator'); T=np.arange(len(R))<13380
    pk=silk('sb','#f08aa6',.34,.7,210)
    top=yb+.42; def_=lambda B:np.c_[B[:,0],np.clip(B[:,1],yw-.02,top),B[:,2]]
    O.append(garment('tube',R,N,M,(y<top+.1)&(y>yw-.45)&(arm<.35),.05,silk('tb','#fbe3d6',.4,.4),6,fix=def_))
    # สไบ: แถบเฉียงจากเอวขวาพาดไหล่ซ้าย จีบตามแนวผ้า
    a=math.radians(47); s=(x*math.cos(a)-(y-(yb-.15))*math.sin(a)*1.0); s=-(x)*math.sin(a)*1.0+(y-(yb+.05))*math.cos(a)   # ระยะห่างจากเส้นกลางแถบ
    g=np.array([-math.sin(a),math.cos(a)]); lim=np.clip(s,-.86,.86)-s; sf=lambda B:np.c_[B[:,0]+g[0]*lim,B[:,1]+g[1]*lim,B[:,2]]
    O.append(garment('sabai',R,N,M,(np.abs(s)<1.22)&(y>yw-.35)&(arm<.62)&(hd<.2)&(y<yn+.35),.16,sabaim(),2,.006,fix=sf,uv=np.c_[np.zeros(len(s)),np.clip(s,-.86,.86)/.86]))
    # ชายสไบทิ้งด้านหลังจากไหล่ซ้าย
    i=np.argmin(np.where(T&(arm<.5),(x-1.15)**2+(y-(yn-.35))**2+(z+.5)**2*.3,99)); q0=R[i]; V=[];nu,nv=26,46
    for j in range(nv+1):
        t=j/nv
        for k in range(nu+1): u=k/nu*2-1; V.append((q0[0]+.12+u*(.62-.12*t)-.25*t,q0[1]+.10-t*(q0[1]-yh+3.6),q0[2]-.42-.55*math.sin(min(1,t*1.6)*1.57)-.25*t*t+.06*math.cos(u*17)))
    bi=BI['spine02'] if 'spine02' in BI else BI['root']; V=(np.c_[np.array(V),np.ones(len(V))]@M[bi].T)[:,:3]; o=mesh('tail',tobl(V),np.array([(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]),np.full(nu*nv,4)); o.data.materials.append(pk); O.append(o)
    # ผ้านุ่งยกทอง จีบหน้านาง
    tor=(arm<.1)&T; bd=tor&(abs(y-yw)<.18); c=R[bd].mean(0); rx=np.ptp(R[bd][:,0])/2+.12; rz=np.ptp(R[bd][:,2])/2+.14; hb=tor&(abs(y-yh)<.5); hx=abs(R[hb][:,0]).max()+.12; hz=np.ptp(R[hb][:,2])/2+.10; hc=(R[hb][:,2].max()+R[hb][:,2].min())/2; fl=R[T][:,1].min(); H=yw-fl-.12; na,nh=420,80; V=[];UV=[]
    for j in range(nh+1):
        t=j/nh; h=t*H; k=min(1,t/((yw-yh)/H)); k=1-(1-k)**2; fr=max(0,(t-.25)/.75)
        for i in range(na):
            a=i/na*6.2832; ca,sa=math.cos(a),math.sin(a); bx=rx+(hx-rx)*k+.42*fr**1.3; bz=rz+(hz-rz)*k+.50*fr**1.2; fro=math.exp(-((a-1.5708)/.34)**2) # จีบอยู่ด้านหน้า
            r=1+fro*(.05+.028*math.cos((a-1.5708)*46))*(.35+.65*t)+.012*fr*math.sin(5*a+1); V.append((bx*r*ca,yw-h-.10*fro*(t>.985),c[2]+(hc-c[2])*k+bz*r*sa)); UV.append((i/na,1-t))
    n1=len(V); F=[(j*na+i,(j+1)*na+i,(j+1)*na+(i+1)%na,j*na+(i+1)%na) for j in range(nh) for i in range(na)]; V=(np.c_[np.array(V),np.ones(n1)]@M[BI['root']].T)[:,:3]; UV=np.array(UV); fi=np.array(F); uvl=UV[fi.ravel()].reshape(-1,4,2); wr=(uvl[:,:,0].max(1)-uvl[:,:,0].min(1))>.5; uvl[wr,:,0]=np.where(uvl[wr,:,0]<.5,uvl[wr,:,0]+1,uvl[wr,:,0]); o=mesh('nung',tobl(V),fi,np.full(len(F),4),uvl.reshape(-1,2),np.arange(len(F)*4)); o.data.materials.append(brocade('br','#e58a9c')); O.append(o)
    # เข็มขัดทอง สร้อยคอ ต้นแขน
    V=[(c[0]+(rx+.05+q)*math.cos(i/90*6.2832),yw-.12+h,c[2]+(rz+.05+q)*math.sin(i/90*6.2832)) for q,h in((-.1,-.2),(.02,-.2),(.06,-.12),(.03,0),(.06,.12),(.02,.2),(-.1,.2)) for i in range(90)]; V=(np.c_[np.array(V),np.ones(len(V))]@M[BI['root']].T)[:,:3]; o=mesh('belt',tobl(V),np.array([(j*90+i,(j+1)*90+i,(j+1)*90+(i+1)%90,j*90+(i+1)%90) for j in range(6) for i in range(90)]),np.full(540,4)); o.data.materials.append(GD); O.append(o)
    O.append(garment('neck',R,N,M,(y>yn-.25)&(y<yn+.60)&(hd<.75)&(arm<.1),.05,GD,1,.004,fix=lambda B:np.c_[B[:,0],np.clip(B[:,1],yn+.02,yn+.26),B[:,2]]))
    lo=bones('upperarm02'); 
    for sd in'LR':
        q=J['upperarm01.'+sd+'____head']; e=J['lowerarm01.'+sd+'____head']; ax=(e-q)/np.linalg.norm(e-q); h=(R-q)@ax/np.linalg.norm(e-q); O.append(garment('arml',R,N,M,(abs(h-.56)<.085)&(arm>.7)&(np.sign(x)==np.sign(q[0])),.05,GD,1,.004))
        q=J['lowerarm01.'+sd+'____head']; e=J['wrist.'+sd+'____head']; ax=(e-q)/np.linalg.norm(e-q); h=(R-q)@ax/np.linalg.norm(e-q); O.append(garment('wr',R,N,M,(abs(h-.90)<.09)&(arm>.7)&(np.sign(x)==np.sign(q[0])),.05,GD,1,.004))
    # มวยผมประดับดอกไม้ทองกับพวงมะลิ
    ho=f['rehmanpolanski_hair_bun_brown']; co=np.array([v.co for v in ho.data.vertices]); hj=np.array(f['J']['head>']); fw=np.array((M[BI['head']][:3,:3]@np.array([0,0,1.])))[[0,2,1]]*np.array([1,-1,1]); b=co[(co@-fw)>np.quantile(co@-fw,.90)].mean(0); up=np.array((M[BI['head']][:3,:3]@np.array([0,1.,0])))[[0,2,1]]*np.array([1,-1,1]); rt=np.cross(fw,up); ce=b+fw*.018
    O.append(beads([ce+(rt*math.cos(q)+up*math.sin(q))*.056-fw*.004*(k%2) for k,q in enumerate(np.linspace(0,6.2832,27)[:-1])],.0085,mat('ja',lin('#fffbef'),.5,sss=.2)))
    tp=hj+fw*.028+up*.0; O.append(beads([tp+rt*.018*k-up*.0025*k*k+fw*.0 for k in range(-3,4)],.0095,GD)); return finish(f,O,p['root'])
def wai(b,k,z,y=.205):
    """สองมือประกบกลางอก นิ้วชี้ขึ้นเอนออกเล็กน้อย"""
    for s in 'LR':
        sg=SG[s]; A=b.world(b.j('wrist.'+s))[0]; T=b.loc(sg*.026,-y,z); W=A*(1-k)**2+b.loc(sg*.20,-.32,(A[2]+z)/2)*2*k*(1-k)+T*k*k
        solve(b,s,W,b.Q@nz([sg*.085,-.30,1]),b.Q@np.array([-sg,0,0]),b.Q@nz([sg*.30,.15,-1]),k)
N=40; ss=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
def frame(i):
    t1=ss((i-7)/11); k=ss((i-12)/12); bow=ss((i-23)/6)*(1-ss((i-31)/7)); look=(1-t1)
    pm=dict(root=(52*look,-.30,0),dnL=36,dnR=36,elL=14,elR=14,swL=4,swR=4,hy=16*look,hd=2*look+13*bow,nk=9*bow,bend=11*bow,ht=0)
    pf=dict(root=(-52*look,.29,0),dnL=43,dnR=43,elL=16,elR=16,swL=6,swR=6,hy=-16*look,hd=-4*look+13*bow,nk=9*bow,bend=11*bow,ht=0)
    e=ss((i-34)/5); pm['hy']+=9*e; pf['hy']-=9*e; pm['ht']=-3*e; pf['ht']=3*e
    out=[]
    for kd,p,z in(('m',pm,1.33),('f',pf,1.215)):
        b=Body(kd,p)
        if k>0: wai(b,k,z-.05*bow,.215+.06*bow+(.0 if kd=='m' else .012))
        out.append(p)
    return out
def light(): world((1,.86,.80),.62); area((-2.8,-4.6,3.4),(0,0,1.1),2.4,330,(1,.93,.86)); area((2.6,3.6,3.2),(0,0,1.2),1.8,420,(1,.80,.58)); area((-3.2,2.4,2.4),(0,0,1.1),1.4,170,(1,.70,.74))
if __name__=='__main__':
    D='./out/f/lo/cp/'; os.makedirs(D,exist_ok=True)
    fs=[int(x) for x in ARGV.split(',') if x] if ',' in ARGV else range(*map(int,ARGV.split('-')))
    for i in fs:
        clear(); a,b=frame(i); groom(a); bride(b); light(); setup(*((420,504,8) if LOW else (600,720,26)),exposure=.28,look='AgX - Medium High Contrast'); c=cam((0,-12,1.40),(0,0,.955),lens=190); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36*12.05/2.16; render(D+f'{"low" if LOW else ""}{i:03d}.png')
