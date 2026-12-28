"""Cut three small botanical plates as deterministic single-ink SVGs, without raster assets.
Run with python3 tools/afar-plates.py. All geometry and shading use the standard library.
"""
from math import pi, cos, sin, sqrt, hypot, exp
from pathlib import Path
from random import Random
from collections import defaultdict

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
INK, PAPER = '#363a36', '#faf8f1'
R = Random(1638)
rand, uni = R.random, R.uniform
n = lambda x: ('%.1f' % x).rstrip('0').rstrip('.')
pt = lambda v: n(v.real)+' '+n(v.imag)
polar = lambda a: complex(cos(a), sin(a))
at = lambda a,b,t: a+(b-a)*t
def bz(a,b,c,d,t):
    u=1-t
    return a*u**3+3*t*u*u*b+3*t*t*u*c+d*t**3
def curve(a,b,c): return 'M'+pt(a)+'Q'+pt(b)+' '+pt(c)
def line(a,b): return 'M'+pt(a)+' '+pt(b)
def seq(P): return 'M'+' '.join(pt(z) for z in P)
def smooth(P):
    return ('M'+pt((P[-1]+P[0])/2)+''.join('Q'+pt(p)+' '+pt((p+q)/2) for p,q in zip(P,P[1:]+P[:1]))+'Z')

def begin(name,w,h,seed):
    R.seed(seed)
    global out
    out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round"><title>{name}</title>']

def end(name):
    out.append('</svg>')
    svg='\n'.join(out)
    assert len(svg.encode())<250000, (name,len(svg))
    (ASSETS/(name+'-line.svg')).write_text(svg)
    print(name, len(svg))
def path(d,w=1,fill=None):
    if not d:return
    props=f'stroke-width="{n(w)}"' if w else 'stroke="none"'
    if fill:props+=f' fill="{fill}"'
    out.append(f'<path d="{d}" {props}/>')
def paths(group):
    for w,d in group.items():path(''.join(d),w)
def clip(id_,d):
    out.append(f'<clipPath id="{id_}"><path d="{d}" stroke="none" fill="black"/></clipPath><g clip-path="url(#{id_})">')
def group(x,y,angle=0,scale=1):
    out.append(f'<g transform="translate({x} {y}) rotate({angle}) scale({scale})">')
def close():out.append('</g>')
def stem(a,b,c,d,w1,w2):
    def xy(t,u):
        m=bz(a,b,c,d,t)
        v=bz(a,b,c,d,t+.001)-m
        return m+(at(w1,w2,t)+sin(t*29)*.23)*.5*u*v*1j/abs(v)
    path(seq([xy(i/30,1) for i in range(31)] + [xy(i/30,-1) for i in range(30,-1,-1)])+'Z',1.9,PAPER)
    pen=defaultdict(list)
    for j in range(int(abs(d-a)/6)):
        t=uni(.01,.946);u=uni(-.6,.8)
        t1=min(.999,t+uni(3,26)/abs(d-a))
        pen[R.choice([.7,1.1])].append(curve(xy(t,u),xy((t+t1)*.5,u+.12),xy(t1,u-.12)))
    paths(pen)
    for k in [.06,.74]:
        path(curve(xy(k,-1.2),xy(k+.04,.2),xy(k,1.05)),1.25)
def leaf(a,b,width,bend,fold=.3,twist=0):
    u=b-a;L=abs(u);v=1j*u/L
    def xy(t,s):
        m=max(0,sin(t*pi))
        ridge=bend*m+twist*sin(2*t*pi)
        roll=1+.052*sin(14*t+s*2)+.024*sin(29*t)
        breadth=width*m**.86*(1.22-.4*t)*roll
        asym=1+(1 if s>0 else -1)*fold*cos(4*t+.4)
        return a+u*t+v*(ridge+s*breadth*asym) -u/L*(.22*bend*s*m)
    points=[xy(j/24,-1) for j in range(25)]+[xy(j/24,1) for j in range(23,0,-1)]
    path(smooth(points),1.9,PAPER)
    pen=defaultdict(list)
    path(seq([xy(j/20,0) for j in range(21)]),1.55)
    for side in (1,-1):
        pen[.75].append(seq([xy(j/20,.925*side) for j in range(1,20)]))
        N=round(L/18)
        for i in range(N):
            t=(i+.4+(side+1)*.24)/N*.8; span=.22-.08*t
            for j in range(1+int(L/N/2.5)):
                x=t+j*.805/(N*8)
                if j==0: end=.914
                else:end=min(.96, .32+.27*sin(9*x+.8*side)+uni(.04,.3)+.14*side)
                def vein(s):
                    return xy(x+min(span,(1-x)*.82)*(s-.15*sin(pi*s)),side*s)
                s0=0 if j==0 else .05
                if end-s0>.09:pen[1.2 if j==0 else .68].append(curve(vein(s0),vein((s0+end)/2),vein(end)))
        for i in range(round(L/2.45)):
            t=(i+.26+rand()*.53)/(L/2.45)
            d=uni(.09,.24)+.18*(.65+.6*cos(9*t+side))+.075*side
            k=min(.085*d,(1-t)*.33*d,t*.44)
            if abs(xy(t,side)-xy(t,0))>3:
                pen[.8].append(curve(xy(t,side*.99),xy(t-k,side*(1-d*.54)),xy(t-2.2*k,side*(1-d))))
    paths(pen)

def dot(a,b):
    return sum(i*j for i,j in zip(a,b))
def sphere_cells(N):
    """Convex facets on a jittered Fibonacci mesh, projected onto a tangent chart."""
    sites=[]
    for j in range(N):
        x=1-2*(j+uni(.27,.73))/N
        t=pi*(3-sqrt(5))*j+uni(-.048,.048)
        r=sqrt(1-x*x)
        sites.append((x,cos(t)*r,sin(t)*r))
    for p in sites:
        if p[2]<-.19:continue
        x,y,z=p
        s=hypot(x,z)
        e=(z/s,0,-x/s)
        f=(-x*y/s,s,-z*y/s)
        vs=[-1-1j,1-1j,1+1j,-1+1j]
        for q in sites:
            h=1-dot(p,q)
            if h==0 or h>.19 or q==p:continue
            dx,dy=dot(e,q),dot(f,q)
            def distance(t):return t.real*dx+t.imag*dy-h
            trimmed=[]
            for a,b in zip(vs,vs[1:]+vs[:1]):
                da,db=distance(a),distance(b)
                if da<=0:trimmed.append(a)
                if da*db<0:trimmed.append(at(a,b,da/(da-db)))
            vs=trimmed
        def onto(t):
            return tuple((v+t.real*u+t.imag*w)/sqrt(1+abs(t)**2) for u,v,w in zip(e,p,f))
        if vs:yield p,[onto(v) for v in vs]

def lychee(x,y,tilt,scale,idx):
    group(x,y,tilt,scale)
    def xy(a,b,h=0):
        return complex(80*(a*(1-.135*b)+.043*b*b+.055*b) ,86*(b+.094*(1-b*b)*a*a+.083*exp(-(a/.24)**2)*max(0,-b)**4))*(1+h)
    hull=[]
    for i in range(127):
        p=polar(i*2*pi/127)
        hull.append(xy(p.real,p.imag,uni(-.025,.021)))
    outline=seq(hull)+'Z'
    path(outline,2.6,PAPER)
    clip('peel'+str(idx),outline)
    pen=defaultdict(list)
    for (a,b,z),vs in sphere_cells(293):
        if z<=-.09:continue
        d=.61+.27*a+.4*b-.37*z
        m=xy(a,b,.025)+complex(uni(-.9,.9),uni(-1,1))
        ps=[xy(*v[0:2]) for v in vs]
        if z<.05:continue
        for p,q in zip(ps,ps[1:]+ps[:1]):
            p=at(p,m,.08);q=at(q,m,.08)
            mid=at(p,q,.48)
            dark=mid.imag+.7*mid.real>m.imag+.7*m.real
            if dark or (d>.36 and rand()<.48):
                pen[1.37 if dark else .63].append(curve(p,at(mid,m,uni(-.2,.08)),q))
            if rand()<d+.28:
                pen[.84].append(line(p,at(p,m,uni(.28,.99))))
            if dark and z>.22:
                for j in range(int(d*4+rand()*1.65)):
                    r=at(p,q,(j+.33)/(d*4+1.65))
                    pen[1.24].append(line(r,at(r,m,.22+d*uni(.37,.86))))
        if z>.18:
            pen[1.35].append(curve(m-1-.8j,m+.3+1.35j,m+1.2-.55j))
            if d>.42:pen[1.2].append(line(m+1.3j,m+1.4+2.1j))
    for i in range(48):
        a=i*.078-.9
        p=xy(cos(a),sin(a),.003)
        pen[1.2].append(curve(p,xy(cos(a+.05),sin(a+.05),-.02),xy(cos(a+.123),sin(a+.123),-.048)))
    paths(pen);close()
    path('M-19 -81L-10 -82L-5 -89L3 -88L11 -83L18 -82Q10 -78 4 -75Q0 -70 -13 -78Z',1.5,PAPER)
    path('M-9 -81L-2 -76M-3 -84L2 -76M6 -82L4 -78M8 -81L6 -79',1)
    close()

def lychee_plate():
    begin('荔枝',548,444,3714)
    stem(46+23j,92+46j,191+88j,276+131j,14,6)
    stem(149+73j,120+83j,98+90j,84+108j,5,3)
    stem(195+96j,172+114j,154+126j,153+180j,5,3)
    stem(252+119j,295+98j,355+81j,405+91j,7.5,2.5)
    stem(238+111j,287+161j,242+190j,268+274j,5,3)
    leaf(129+82j,10+240j,31,16,.27,-4)
    leaf(168+91j,52+273j,27,-9,.25,-7)
    leaf(204+97j,436+45j,34,-26,.18,5)
    leaf(379+86j,539+61j,26,10,.45,-7)
    leaf(385+88j,521+231j,38,-17,.23,-3)
    leaf(310+103j,498+294j,35,-20,.41,6)
    stem(265+122j,288+141j,340+122j,375+168j,5,4)
    lychee(173,241,-13,.96,1)
    lychee(364,251,7,1.03,2)
    lychee(265,338,2,1.04,3)
    end('lychee')



def berry(x,y,w,h,tilt,light):
    group(x,y,tilt)
    def at_angle(a,r):return complex(w*cos(a),h*sin(a))*r
    pts=[at_angle(j*pi/6,uni(1.005,1.05)) for j in range(12)]
    path(smooth(pts),1.95,PAPER)
    pen=defaultdict(list)
    # Fine parallel cuts ride the planes of each berry. An uncut, lightly
    # stippled patch high and left catches the light from the sky.
    for direction in [0,1]:
        count=int((w if not direction else h)/1.1)
        for i in range(count):
            u=(i+.35+rand()*.34)*2/count-1
            thick=sqrt(1-u*u)
            t=.47*light-1.17*u*u + uni(-.15,.15)
            if direction:t+=.41
            t=max(-.91,min(.86,t))
            def locus(a):
                X=u + .145*(1-a*a)*u
                Y=thick*a
                z=complex(X,Y)*.967
                z=z if not direction else z.imag+z.real*1j
                z*=polar(-.5)
                return complex(z.real*w,z.imag*h)
            pen[.79 if direction else 1.1].append(curve(locus(t),2*locus((t+1)/2)-.5*(locus(t)+locus(1)),locus(1)))
    for j in range(15):
        a0=1.41-j*.031
        length=(1.25-j*.058)
        r=.92-j*.037
        off=complex(-7,-9)*(1-r)
        def p(t):
            a=a0+length*t
            return at_angle(a,r)+off
        for u in [-1,-.5,0,.5]:
            q0=p(u);q1=p(u+.5)
            pen[1.1 if j<8 else .72].append(curve(q0,2*p(u+.25)-.5*(q0+q1),q1))
    for i in range(10):
        a=uni(.2,3.6)
        pen[1.04].append(curve(at_angle(a,.95),at_angle(a+.18,.97),at_angle(a+.4,.93)))
    for i in range(21):
        a=uni(-pi,0)
        p=at_angle(a,uni(.2,.88))
        if abs(p+9+12j)>8:pen[1].append(line(p,p+1+uni(-1,1)*1j))
    paths(pen)
    close()

def vine_leaf(x,y,tilt,size):
    group(x,y,tilt,size)
    # Five main veins terminate at the five largest teeth. Shorter serrated
    # lobes follow the same veins and share the petiolar sinus.
    half=[(0,3),(10,-6),(17,-17),(29,-23),(40,-23),(57,-17),(76,-16),(81,-8),
          (99,-1),(89,11),(82,16),(71,15),(62,20),(67,25),(89,23),(98,32),
          (112,32),(108,42),(126,52),(107,63),(109,76),(98,81),(99,88),
          (87,101),(74,98),(69,82),(60,79),(56,86),(62,106),(51,119),
          (44,117),(40,136),(26,138),(22,152),(12,160),(0,184)]
    def side(s):
        P=[complex(a*s,b) for a,b in half]
        face=[]
        for j,(p,q) in enumerate(zip(P,P[1:])):
            outward=1j*(p-q)/abs(q-p)
            face.append(p)
            if j not in [0,1,11,12,25,26,27]:
                face+= [at(p,q,.57)+outward*s*uni(1.7,3.9),at(p,q,.66)-outward*s*1.4]
        face.append(P[-1])
        return [complex(p.real*(1+uni(-.025,.025)),p.imag*uni(.935,1.025)) for p in face]
    outline=seq(side(-1)+side(1)[::-1])+'Z'
    path(outline,2.25,PAPER)
    clip('vine'+str(x),outline)
    pen=defaultdict(list)
    for s in [-1,1]:
        for a,b,c in [(0,28,-28),(4,63,-18),(9,97,0),(25,91,25),(26,111,30),(33,130,52),(46,120,76),(49,92,96),(58,84,119),(70,69,130),(94,58,147),(125,47,169),(146,31,177)]:
            root=complex(1.2*s,a)
            mid=complex((b*.52+5)*s,a+.3*(c-a))
            end=complex(b*s,c)
            key=b in (97,130)
            if not key and a>25:root+=complex(.8*s,5)
            pen[2 if key else 1.18].append(curve(root,mid,end))
            for k in range(16 if key else 10):
                jj=uni(-.26,.26)
                v=(k+.5)/(16 if key else 10)+jj*.11
                z=at(root,mid,v)*(1-v)+at(mid,end,v)*v
                Z=at(mid-root,end-mid,v)
                Z=Z/abs(Z)
                L=uni(6,12)+max(0,52*(.72-v))*.39
                pen[.72].append(curve(z+Z*1j*s*1.6,z+Z*(.4+.41j*s)*L,z+Z*(.68+.9j*s)*L))
                if key or (s>0 and rand()<.4):
                    pen[.61].append(curve(z-Z*1j*s*2.6,z+Z*(.3-.44j*s)*L,z+Z*(.57-.92j*s)*L))
        # A second pass follows the margin.
        for j in range(98):
            t=j/98*pi
            if s==1:p=complex(152*cos(t),69-152*sin(t))
            else:p=complex(152*cos(t),69+152*sin(t))
            pen[.8].append(line(p,at(p,68j,uni(.28,.52))))
        for j in range(55):
            y0=15+2.8*j
            L=uni(6,19)
            x0=-3*sin(y0/183*pi)+2.2*s
            pen[.9].append(curve(complex(x0,y0),complex(x0+L*s*.49,y0+L*.27),complex(x0+L*s,y0+L*.84)))
    paths(pen)
    close()
    path("M-1 1Q-7 62 0 181M2 3Q-4 72 1 141",1.6)
    close()

def grape_plate():
    begin('葡萄',567,453,724)
    stem(519+10j,459+30j,343+83j,237+79j,13,8)
    stem(242+78j,207+85j,121+34j,63+82j,6,2)
    path('M521 4Q529 12 525 16Q516 16 513 8Z',1.5,PAPER)
    path('M65 82C39 102 57 120 71 111Q83 99 74 89Q60 79 40 95C8 122 7 157 18 166Q29 179 42 165Q51 154 46 144Q40 135 30 145Q25 151 32 155',2.3)
    path('M64 80Q51 92 56 106M71 86Q51 82 36 101Q18 120 16 134M37 144Q31 145 30 150',.9)
    path('M320 73C401 34 388 14 374 17C355 26 388 51 403 29Q415 16 407 12Q399 8 399 19',1.95)
    stem(238+78j,227+126j,200+139j,210+206j,7,4)
    stem(223+123j,193+135j,129+112j,97+188j,3,2)
    stem(222+129j,224+168j,249+150j,290+178j,4,2)
    stem(352+68j,363+75j,393+89j,420+92j,5,4)
    vine_leaf(407,89,-56,.75)
    stem(362+63j,348+91j,338+138j,318+158j,6,3)
    vine_leaf(327,149,-24,1.07)
    # A tapering cluster of overlapping berries.
    berries=[(146,152),(251,154),(202,189),(294,184),(103,201),(152,219),(264,228),
             (85,254),(291,241),(248,311),(137,289),(156,341),(221,365),(186,404),
             (87,214),(185,145),(244,161),(300,209),(93,269),(147,171),(199,212),
             (240,240),(262,286),(218,322),(156,359),(208,372),(125,289),(167,242),
             (184,304),(200,260),(139,212),(237,191)]
    for j,(x,y) in enumerate(berries):
        a=R.randint(27,33)
        berry(x,y,a,a+R.randint(2,7),R.randint(-25,25),.26 if j<14 else uni(.57,.98))
    end('grape')

if __name__=='__main__':
    lychee_plate()
    grape_plate()
