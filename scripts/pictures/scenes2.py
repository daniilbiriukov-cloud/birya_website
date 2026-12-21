from kit import *
import random
def jig(r,a): return (r.random()-.5)*2*a
def gate():
    # loose sheets on the left, in line after the gate: the process
    stage(); lights(); r=random.Random(11)
    ring(1.28,1.02,.24,(0,0,1.18),green(),(0,math.pi/2,0),.05)
    box((.5,1.3,.12),(0,0,.06),graphite2(),.04)
    for i in range(9):
        x=(i-4.2)*.66
        k=max(0,-x-.35)
        m=chalk() if i in(1,3,6,8) else graphite2()
        plate((1.05,1.36,.035),.08,(x,jig(r,.32)*k,1.18+jig(r,.22)*k),m,(math.radians(90+jig(r,17)*k),math.radians(jig(r,22)*k),math.radians(78+jig(r,22)*k)),.01)
    camera((-3.3,-7.7,2.9),(.05,0,1.1),58,3.4,(0,-1.0,1.2))
def layers():
    # stacked stores with one clean green layer: the data foundation
    stage(); lights()
    z=.16
    for i,(m,h) in enumerate([(coal(),.22),(graphite2(),.42),(graphite2(),.42),(glass(),.36),(chalk(),.3),(dark_steel(),.16)]):
        rr=[1.75,1.6,1.6,1.6,1.6,1.6][i]
        z+=h/2+(.07 if i else 0); cyl(rr,h,(0,0,z),m,(0,0,0),.06); z+=h/2
    for i in range(3):
        ring(1.63,1.6,.02,(0,0,.74+i*.0),steel(),(0,0,0),.004) if i==0 else None
    r=random.Random(5)
    for i in range(16):
        a=i*2.4; q=2.35+r.random()*1.1; box((.2,.2,.2),(q*math.cos(a),q*math.sin(a)*.8,.1),chalk() if i%5==0 else (green() if i%7==0 else graphite2()),.03,(0,0,r.random()*3))
    camera((-3.0,-8.0,4.3),(0,0,1.05),55,4,(0,-1.5,1.4))
def core():
    # a bright core held by a frame: a model alone is not enough
    stage(); lights()
    ball(.64,(0,0,1.45),clear()); ball(.4,(0,0,1.45),glow(.35))
    e=1.12
    for a in(-1,1):
        for b in(-1,1):
            box((2*e+.16,.12,.12),(0,a*e,1.45+b*e),steel() if b>0 else dark_steel(),.03)
            box((.12,2*e+.16,.12),(a*e,0,1.45+b*e),steel() if b>0 else dark_steel(),.03)
            box((.12,.12,2*e+.16),(a*e,b*e,1.45),dark_steel(),.03)
            box((.26,.26,.26),(a*e,b*e,1.45+e),chalk(),.04); box((.26,.26,.26),(a*e,b*e,1.45-e),graphite2(),.04)
    for d in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0)):
        tube([(d[0]*.55,d[1]*.55,1.45),(d[0]*e,d[1]*e,1.45)],.03,steel(),False)
    box((2.9,2.9,.12),(0,0,.12),coal(),.05)
    camera((-3.6,-7.4,3.3),(0,0,1.35),58,3.6,(0,-.6,1.5))
def modules():
    # a new module slides into the standard block: extending the ERP
    stage(); lights()
    n=3; g=.94
    for x in range(n):
        for y in range(2):
            for z in range(n):
                if (x,y,z)==(1,0,2): continue
                box((.88,.88,.88),((x-1)*g,(y)*g,.47+z*g),chalk() if (x,y,z)in((2,0,0),) else graphite2(),.09)
    box((.86,.86,.86),(0,-1.25,.47+2*g),green(),.09)
    for s in(-1,1): tube([(s*.3,-.8,.47+2*g),(s*.3,-.3,.47+2*g)],.035,steel(),False)
    camera((-4.3,-7.6,4.0),(0,-.15,1.28),58,4,(0,-1.3,2.2))
def connector():
    # two halves about to meet: an API is a contract
    stage(); lights()
    for s,m in((-1,graphite2()),(1,graphite2())):
        box((1.9,1.5,1.5),(s*1.62,0,1.0),m,.16,seg=6)
        plate((1.16,1.16,.06),.16,(s*.66,0,1.0),coal() if s>0 else dark_steel(),(0,math.pi/2,0),.02)
        tube([(s*2.5,0,1.0),(s*3.4,0,1.0),(s*4.3,.2,.6),(s*5.5,.7,.25),(s*8,1.4,.22)],.2,coal())
        ring(.33,.2,.12,(s*2.6,0,1.0),steel(),(0,math.pi/2,0),.03)
    for y in(-1,0,1):
        for z in(-1,0,1):
            c=(y==0 and z==0)
            o=cyl(.075,.62,(-.42,y*.34,1.0+z*.34),glow(1.6) if c else steel(),(0,math.pi/2,0),.02,48)
            ring(.13,.09,.05,(.62,y*.34,1.0+z*.34),glow(1.6) if c else steel(),(0,math.pi/2,0),.012,48)
    camera((-1.7,-7.5,2.9),(0,0,.98),56,3.4,(0,-.5,1.0))
def assemble():
    # scattered pieces become one cube: from fragments to a picture
    stage(); lights(); r=random.Random(21); g=.56; n=4
    for x in range(n):
        for y in range(n):
            for z in range(n):
                d=(x+z+ (n-1-y)*.2)/(2*n-2+.6); gone=max(0,1-d*1.9)
                p=Vector(((x-1.5)*g+.6,(y-1.5)*g,.3+z*g))
                hit=(x,y,z)==(3,0,2)
                if gone>.02:
                    p+=Vector((-gone*2.6-r.random()*.9*gone,jig(r,1.4)*gone,r.random()*.9*gone+jig(r,.3)*gone)); p.z=max(.28,p.z)
                rot=(jig(r,1.4)*gone,jig(r,1.4)*gone,jig(r,1.4)*gone)
                m=green() if hit or (gone>.3 and r.random()<.12) else (chalk() if r.random()<.12 else graphite2())
                box((.52,.52,.52),p,m,.06,rot)
    camera((-3.0,-8.0,3.3),(-.55,0,1.15),56,4,(.6,-1.0,1.3))
def papers():
    # the pile that leans: work done by hand
    stage(); lights(); r=random.Random(8); z=.02; x=0
    for i in range(74):
        t=.034; x+=.0085+jig(r,.012)*1.2
        m=green() if i==50 else (chalk() if i%9 else graphite2())
        plate((1.75,2.35,t*.8),.03,(x-.35,jig(r,.04),z+t/2),m,(0,0,math.radians(-18+jig(r,3.2)+i*.08)),.004); z+=t+.001
    plate((1.75,2.35,.03),.03,(-2.5,-1.1,.02),chalk(),(0,0,.5),.004); plate((1.75,2.35,.03),.03,(-2.25,.7,.05),graphite2(),(0,0,-.35),.004)
    camera((-4.1,-7.2,3.1),(-.1,0,1.15),56,3.6,(.0,-1.1,1.5))
def network():
    # parts and what holds them together: think in systems
    stage(); lights()
    N=[(0,0,1.55,.42),(-1.5,-.3,2.15,.26),(-1.75,.2,.75,.3),(1.45,-.35,2.35,.3),(1.75,.3,1.0,.26),(.35,-.75,.55,.24),(-.25,.7,2.75,.22),(2.75,.5,1.95,.17),(-2.75,.4,1.6,.18)]
    L=[(0,1),(0,2),(0,3),(0,4),(0,5),(0,6),(1,2),(3,4),(3,7),(4,7),(1,8),(2,8),(1,6),(2,5),(4,5),(3,6)]
    for a,b in L: tube([N[a][:3],N[b][:3]],.032 if a else .045,steel() if a else dark_steel(),False)
    for i,(x,y,z,q) in enumerate(N): ball(q,(x,y,z),glass() if i==0 else (chalk() if i in(3,5) else graphite2()))
    ball(.2,N[0][:3],glow(1.2))
    camera((-1.8,-7.8,2.4),(0,0,1.5),56,3.0,(0,-.4,1.55))
def gearpts(n,m,phase=0):
    pitch=2*math.pi/n; root=(n/2-1.15)*m; tip=(n/2+.85)*m; P=[]
    for i in range(n):
        a=phase+i*pitch
        for rr,f in((root,-.3),(tip,-.16),(tip,-.05),(tip,.05),(tip,.16),(root,.3),(root,.42),(root,.5),(root,.58)): P.append((rr*math.cos(a+f*pitch),rr*math.sin(a+f*pitch)))
    return P
def gears():
    # every part earns its place: engineer with purpose
    stage(); lights()
    circ=lambda r:[(r*math.cos(2*math.pi*i/96),r*math.sin(2*math.pi*i/96)) for i in range(96)]
    M=.155
    def G(n,x,z,ph,m,hole,y=0,th=.42):
        hs=[circ(hole)]
        rr=(n/2-1.15)*M
        if n>14:
            for k in range(6):
                a=k*math.pi/3+.3; q=(rr+hole)/2+.02; hs.append([(q*math.cos(a)+.17*rr/1.2*math.cos(t*2*math.pi/48),q*math.sin(a)+.17*rr/1.2*math.sin(t*2*math.pi/48)) for t in range(48)])
        o=prism(gearpts(n,M,ph),th,(x,y,z),m,(math.pi/2,0,0),.02,hs); cyl(hole*.86,th*1.5,(x,y,z),steel(),(math.pi/2,0,0),.03); return o
    d=math.radians(28); n1,n2,n3=20,12,14
    x1,z1=-.75,2.8; D=(n1+n2)/2*M; x2,z2=x1+D*math.cos(d),z1+D*math.sin(d)
    G(n1,x1,z1,d,mat('gm',(.33,.345,.34),.36,1),.42); G(n2,x2,z2,d+math.pi+math.pi/n2,green(),.26)
    d2=math.radians(-42); D2=(n1+n3)/2*M; G(n3,x1+D2*math.cos(d2),z1+D2*math.sin(d2),d2+math.pi+math.pi/n3+0,chalk(),.28)
    area((-3.5,-7,5.5),(0,0,2.3),3,420); camera((-4.0,-9.6,3.6),(.12,0,2.55),50,3.6,(.3,-.3,2.6))
def switches():
    # a row of switches, one is on: automate what repeats
    stage(); lights()
    box((6.4,2.1,.3),(0,0,.9),graphite2(),.12,(math.radians(38),0,0))
    M=Matrix.Rotation(math.radians(38),4,"X")
    for i in range(4):
        x=(i-1.5)*1.5; on=(i!=3); m=green() if i==2 else graphite()
        def P(v): return Vector((0,0,.9))+M@Vector(v)
        o=plate((.92,1.6,.1),.46,P((x,0,.17)),coal() if i!=2 else glow(.18),(math.radians(38),0,0),.03)
        up=.34 if i in(2,) else -.34
        cyl(.36,.22,P((x,up,.29)),chalk() if i==2 else steel(),(math.radians(38),0,0),.05)
    camera((-3.0,-7.2,4.0),(0,-.05,.95),60,3.6,(.7,-.3,1.2))
def desk():
    # a single lamp-lit plan: the quiet start of a system
    stage(); lights(700,500,150)
    r=random.Random(3)
    plate((5.2,3.2,.08),.1,(0,0,.06),coal(),(0,0,0),.02)
    for i in range(6):
        for j in range(4):
            h=[.18,.3,.5,.8,1.25][r.randrange(5)] if (i+j)%2==0 else .12
            box((.62,.62,h),((i-2.5)*.78,(j-1.5)*.74,.1+h/2),glass() if (i,j)==(3,1) else (chalk() if r.random()<.14 else graphite2()),.045)
    camera((-3.6,-6.4,4.6),(0,-.1,.35),56,3,(.4,-.5,.8))
W=[(11,3),(24,15),(40,15),(53,3),(58,33),(43,46),(32,60),(21,46),(6,33)]
H=[[(18,29),(29,34),(25,36.6)],[(46,29),(35,34),(39,36.6)],[(28.4,49),(35.6,49),(32,53.6)]]
def wolf():
    # the mark of the house, cut from metal
    stage(); lights(1100,900,220)
    k=.055; T=lambda P:[((x-32)*k,(60-y)*k) for x,y in P]
    prism(T(W),.5,(1.3,0,.34),mat("wm",(.42,.435,.43),.3,1,aniso=.3),(math.pi/2,0,math.radians(-16)),.04,[T(h) for h in H])
    box((2.4,1.5,.24),(1.3,0,.12),coal(),.05,(0,0,math.radians(-16)))
    area((-4.5,-7.5,4.8),(1.3,0,2.0),3.4,620)
    box((1.9,.1,.5),(1.3,1.05,1.95),glow(2.2),.02,(0,0,math.radians(-16)))
    camera((-1.4,-10.6,2.7),(-.1,0,1.8),56,4,(1.3,-.3,1.9))
def tubes():
    # lines that run together: the picture for new articles
    stage(); lights()
    for i in range(13):
        z=.24+ (i%2)*.0; y=(i-6)*.36
        a=(i-6)*.0
        P=[(-9,y*.55-1.2,.2),(-4.5,y*.6-1.0,.2),(-2.2,y*.8,.2+.25*math.cos(i)),(0,y*1.0+.2,.9+.35*math.sin(i*1.3)),(2.2,y*.8+.4,.5),(4.5,y*.55+.8,.2),(9,y*.5+1.4,.2)]
        tube(P,.13,green() if i==5 else (chalk() if i==9 else (steel() if i%4==2 else graphite2())))
    camera((-3.2,-6.6,4.2),(0,0,.45),52,3,(-.2,-.8,.9))
SC=dict(gate=gate,layers=layers,core=core,modules=modules,connector=connector,assemble=assemble,papers=papers,network=network,gears=gears,switches=switches,wolf=wolf,tubes=tubes)
