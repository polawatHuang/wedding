"""ท่าของสามธีมใหม่ ใช้ร่วมกับ lay.py: villa = ยืนจูงมือโบกทักทาย · palace = นั่งเคียงกันหันหลังดูตะวันตก"""
import math,numpy as np
def villa(i,n=12):
    """หันหน้าหากัน กุมมือกันทั้งสองข้าง โยกตัวเบา ๆ แล้วเอนเข้าหากัน วนกลับเฟรมแรกพอดี"""
    import ik
    a=i/n*math.pi*2; k=.5-.5*math.cos(a); s=math.sin(a)
    m=dict(root=(78,-.30+.012*k,0),lgL=3,lgR=-2,lzL=3,lzR=3,knL=3,knR=2,dnL=36,dnR=36,swL=20,swR=20,elL=30,elR=30,hd=7+3*k,ht=3*s,nk=5+2*k,side=1.6*s)
    f=dict(root=(282,.30-.012*k,0),lgL=0,lgR=0,knL=2,knR=2,lzL=3,lzR=3,dnL=38,dnR=38,swL=22,swR=22,elL=34,elR=34,hd=-7-3*k,ht=5+3*s,nk=-3,side=1.6*s)
    M=ik.Body('m',m); F=ik.Body('f',f); nz=ik.nz; z=1.03+.014*s; dy=.012*s
    # ฝ่ามือชายหงายรับ ฝ่ามือหญิงคว่ำวาง ซ้ายชายคู่กับขวาหญิง
    for a_,b_,y in(('L','R',.105),('R','L',-.105)):
        y=y+dy; ik.solve(M,a_,np.array([-.095,y,z-.025]),nz([1,-.1*np.sign(y),.12]),nz([0,0,1]),nz([-.45,np.sign(y)*.55,-1]),1); ik.solve(F,b_,np.array([.105,y,z+.022]),nz([-1,-.1*np.sign(y),-.05]),nz([0,0,-1]),nz([.45,np.sign(y)*.55,-1]),1)
    return m,f
