# The pictures in public/images/photos, modelled in code and rendered with Blender (free, blender.org).
#   pip install bpy
#   S=/path/for/results python scripts/pictures/scenes.py key,bars 100 220     names, size in %, samples
# kit.py holds the studio (materials, light, camera), scenes.py and scenes2.py the still lifes.
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from kit import *
R=random.Random(4)
def intake():
    # records slide one by one into a slot: the import
    stage(); lights()
    box((2.5,1.5,1.9),(1.9,0,.95),graphite2(),.09)
    box((.16,1.02,.94),(.68,0,.92),coal(),.03)
    box((.05,1.22,.05),(.635,0,1.45),glow(3),.02)
    for i in range(6):
        k=max(0,i-2)
        m=green() if i==2 else (chalk() if i%2==0 else graphite2())
        plate((.95,.9,.05),.1,(.62-i*.62,-.02-k*.1,.92-k*.05),m,(math.radians(90-k*4),0,math.radians(90-28-k*7)),.014)
    camera((-1.9,-7.6,2.7),(-.35,0,.92),60,3.2,(-.4,-.4,.95))
def key():
    # one lit key on a keyboard: ask, and the system answers
    stage(.4); lights(780,620,150)
    box((9,4.2,.3),(0,.2,.15),coal(),.12)
    for r in range(4):
        for c in range(9):
            x=(c-4)*.98+[0,.24,.42,.1][r]*1.0-.1; y=(1.5-r)*.98+.2
            hit=(r==2 and c==4)
            o=box((.84,.84,.42),(x,y,.5+(0 if not hit else -.03)),glow(.2) if hit else graphite(),.13,seg=6)
    camera((-2.7,-5.4,4.3),(-.05,-.05,.45),66,2.6,(0,-.75,.7))
def bars():
    # figures become shape
    stage(); lights()
    hs=[.7,1.05,.9,1.45,1.8,1.6,2.35]
    for i,h in enumerate(hs):
        x=(i-3)*.74
        box((.5,.5,h),(x,0,h/2+.12),glass() if i==6 else (chalk() if i in(3,) else graphite2()),.06)
    box((6.0,1.5,.12),(0,0,.06),coal(),.04)
    pts=[((i-3)*.74,-.02,h+.12+.42) for i,h in enumerate(hs)]
    tube(pts,.028,steel(),False)
    for p in pts: ball(.075,p,steel())
    camera((-4.2,-8.2,3.2),(.1,0,1.42),58,4,(.4,-.2,1.4))
def hub():
    # one hub, every system
    stage(); lights()
    box((1.35,1.35,1.35),(0,0,.95),graphite2(),.2,seg=6)
    ring(.42,.3,.06,(0,-.69,.95),glow(2.4),(math.pi/2,0,0),.012)
    ends=[(-3.1,-.6,.45),(-2.6,1.5,.45),(2.7,1.4,.45),(3.2,-.7,.45),(-1.5,-2.1,.45),(1.6,-2.2,.45)]
    for i,(x,y,z) in enumerate(ends):
        box((.82,.82,.82),(x,y,z),chalk() if i in(1,3) else graphite2(),.13,seg=5)
        d=Vector((x,y,0)).normalized()
        for k in(-1,0,1):
            n=Vector((-d.y,d.x,0))*k*.13
            a=Vector((d.x*.5,d.y*.5,1.0+0))+n; b=Vector((x-d.x*.38,y-d.y*.38,z+.05))+n
            tube([a,a+d*.55,a+d*1.0+Vector((0,0,-.05)),b-d*.8+Vector((0,0,-.02)),b-d*.35,b],.042,glass() if False else (green() if i==4 else steel() if k==0 else dark_steel()))
    camera((-2.9,-8.6,5.4),(0,-.2,.5),52,4.5,(0,-.7,.9))
SC=dict(intake=intake,key=key,bars=bars,hub=hub)
if __name__=="__main__":
    import scenes2
    SC.update(scenes2.SC)
    names=sys.argv[1].split(","); pct=int(sys.argv[2]); sm=int(sys.argv[3])
    for n in names:
        w,h=(2100,1200) if n in("wolf",) else (1800,1200)
        reset(w,h,sm,pct); SC[n](); render(n if pct==100 else "t-"+n)
