"""Generate monochrome copperplate-style drawings. No embedded pictures or external references."""
import math, random
from math import sin,cos,pi,hypot,atan2,exp,sqrt
from pathlib import Path
asset = Path(__file__).resolve().parents[1] / "assets"
paper="#faf8f1"
ink="#363a36"
rng=random.Random(8107)
r=rng.random
def f(x):return ("%.1f"%x).rstrip("0").rstrip(".")
def pt(xy):return f(xy[0])+" "+f(xy[1])
def emit(x): out.append(x)
def start(x,y,w,h):
    global out
    out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}" fill="none" stroke="{ink}" stroke-linecap="round" stroke-linejoin="round">']
def finish(name):
    emit("</svg>")
    (asset/(name+"-line.svg")).write_text("\n".join(out))
def opts(w,fill=None,o=1):
    return f' stroke-width="{f(w)}"'+(f' fill="{fill}"' if fill else '')+(f' opacity="{str(round(o,2))}"' if o<1 else '')
def path(d,w=1,fill=None,o=1):emit(f'<path d="{d}"{opts(w,fill,o)}/>')
def ellipse(x,y,a,b,w=1,fill=None,deg=0,o=1):
    emit(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(a)}" ry="{f(b)}"'+(f' transform="rotate({f(deg)} {f(x)} {f(y)})"' if deg else "")+opts(w,fill,o)+"/>")
def group(x,y,angle=0,sx=1,sy=None):
    emit(f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)}) scale({sx} {sy if sy is not None else sx})">')
def close():emit("</g>")
def curve(a,b,c):return "M"+pt(a)+" Q"+pt(b)+" "+pt(c)
def seq(points):return "M"+" ".join(pt(p) for p in points)
def stem(d,w):
    path(d,w+2.8)
    emit(f'<path d="{d}" stroke="{paper}" stroke-width="{f(w)}"/>')
def polar(deg,rx,ry=None):
    return cos(deg*pi/180)*rx,sin(deg*pi/180)*(rx if ry==None else ry)

def tea():
    start(0,0,640,500)
    # woody shoot with stipules, petiole collars and axillary buds
    path("M82 472Q99 448 151 409L171 393 209 353Q262 304 291 268L286 258Q294 262 300 259Q348 203 409 171L448 139 491 116Q444 148 415 177Q338 231 302 275L220 362Q194 397 158 420L95 477Z",2.4,paper)
    path("M92 467Q149 409 161 411 M111 445L169 399M113 452L133 432M163 412L203 368 207 361 223 346M191 389L224 355M223 352L266 303M259 316L303 268M322 248Q351 221 365 212M374 197L403 177M183 388L171 406M193 382L199 375",1.35)
    for i in range(30):
        x=105+r()*55;y=455-(x-105)*.84+r()*7
        path(f'M{pt((x,y))}l4 -2',.8)
    path("M82 472Q95 463 95 477Q83 483 82 472Z",1.6,paper)
    path("M191 372Q212 372 216 365M190 374Q203 383 216 368M286 280Q296 284 304 274M296 273Q291 273 288 269",1.45)
    stem("M199 374Q183 364 160 362",3)
    stem("M222 353Q236 344 268 353",4)
    stem("M296 268Q278 259 258 242",3)
    stem("M334 229Q321 213 318 192",3)
    stem("M385 193Q375 171 356 150",3)
    stem("M415 170Q449 160 477 176",3)
    stem("M400 178Q425 183 452 217",3)
    def leaf(x0,y0,x1,y1,W,bend,fold):
        # curved midvein and saw-tooth blade with browned margin
        L=hypot(x1-x0,y1-y0)
        group(x0,y0,atan2(y1-y0,x1-x0)*180/pi)
        def XY(t,u):
            a=sin(pi*t);m=(a**.77 if a>0 else 0)*W*(1.14-.34*t)
            mid=bend*a*(.88+.12*sin(7*t))
            m*=1+.05*sin(11*t+3*u)+.04*cos(21*t+2*u)+fold*(t-.8)*(1 if u>0 else -1)
            return L*t-.14*bend*u*a,mid+u*m
        pairs=[]
        for side in (-1,1):
            steps=int(L/10.4)
            arr=[]
            for i in range(steps):
                t=i/steps
                arr+=[XY(t,side*.948),XY(t+.36/steps,side*.965),XY(t+.91/steps,side*(1+.045*r()))]
            pairs.append(arr)
        path(seq(pairs[0]+[XY(1,0)]+pairs[1][::-1])+'Z',2.05,paper)
        path(seq([XY(i/25,0) for i in range(26)]),1.8)
        bundle=[];deep=[]
        for sign in [-1,1]:
            inner=[XY(i/20,sign*.93) for i in range(1,20)]
            path(seq(inner),.75)
            # secondary veins arch back and meet one another before the serrations
            ct=max(6,int(L/23))
            for n in range(ct):
                a=.04+.81*(n+.5*(sign==1))/ct
                b=min(.971,a+.15-.05*a)
                p0=XY(a,0)
                p1=XY(a+(b-a)*.59,sign*.34)
                p2=XY(b,sign*.92)
                deep.append(curve(p0,p1,p2))
                bundle.append(curve(XY(a+.009,0),XY((a+b)/2+.009,sign*.37),XY(b+.004,sign*.86)))
                for i in range(3):
                    u=.2+.18*i;t=a+(b-a)*u
                    bundle.append(curve(XY(t,sign*u),XY(t+.006,sign*(u+.18)),XY(t+.022,sign*(u+.24))))
                for i in range(6):
                    t=a+.014+i*.009
                    bundle.append(curve(XY(t,sign*.03),XY(t+.008,sign*.15),XY(t+.036,sign*(.24+r()*.18))))
            # partial hatching for folded planes
            for i in range(int(L/3)):
                t=.01+.955*(i+.15*r())/(L/3)
                if sin(12*t+sign)+r()*.55<-.41:continue
                d=.06+r()*.16+.1*(1+cos(12*t))
                bundle.append(curve(XY(t,sign*.94),XY(t+.01,sign*(.94-d*.5)),XY(t+.014,sign*(.94-d))))
            for i in range(int(L/2.8)):
                t=.016+.964*i/(L/2.8)
                d=.11+sin(t*10-sign*4)*.09 +(.21 if sign>0 else .08)+r()*.12
                u=.5+.12*cos(t*19-sign*5)
                if sign<0 and sin(t*13)>.1:continue
                bundle.append(curve(XY(t,sign*(u-.13)),XY(t+.01,sign*(u-.03)),XY(t+.026,sign*min(.89,u+d-.13))))
        path(''.join(bundle),.66,None,.91);path(''.join(deep),1.3)
        close()
    leaf(324,205,261,20,36,-14,.25)
    leaf(412,172,581,21,42,-25,-.35)
    leaf(452,169,619,247,38,-16,.2)
    leaf(279,257,29,120,49,26,.18)
    leaf(186,369,14,314,32,-19,-.27)
    leaf(247,348,489,456,53,-11,-.21)
    leaf(447,210,592,350,36,5,.36)
    # tea buds
    def bud(x,y,ang,scale):
        group(x,y,ang,scale)
        path("M0 5Q-24 -11 -14 -30Q-9 -41 6 -39Q25 -31 16 -10Q11 1 0 5Z",1.8,paper)
        path("M-15 -15Q-4 -8 0 3Q4 -10 17 -20 M-5 1Q-2 -25 11 -29 M-15 -23Q-11 -29 -5 -31 M-12 -22Q-7 -19 -4 -12 M16 -14L11 -12L8 -7M-10 -13L-4 -8M-3 -8L-2 -3M6 -22L11 -27",1)
        close()
    bud(364,152,-33,1.1);bud(392,184,6,.84)
    # open five-petaled Camellia
    group(369,280,-17)
    for idx,ang in enumerate([2,145,75,287,214]):
        group(0,0,ang,round(.93+.17*r(),3),round(.9+r()*.12,3))
        path("M-8 -8C-25 -15 -60 -42 -56 -72C-53 -83 -48 -80 -44 -86C-37 -102 -19 -93 -13 -93Q-8 -95 -4 -91Q11 -100 28 -92C36 -88 47 -91 52 -75Q63 -43 33 -27Q13 -7 1 0Z",2.2,paper)
        lines=[]
        for i in range(28):
            u=(i-14)/14
            lines.append(curve((u*10,-13),(u*30,-35-r()*18),(u*46,-57-r()*25+u*u*10)))
        for i in range(22):
            x=(r()-.5)*82
            lines.append(curve((x,-91+.003*x*x),(x-1,-88+.003*x*x),(x*.86,-86+r()*10)))
        path(''.join(lines),.72,None,.97)
        path("M-13 -93Q-16 -84 -7 -79 M30 -90Q45 -82 42 -67 M-42 -82Q-57 -67 -48 -52 M37 -73Q35 -54 23 -42 M-34 -49L-28 -41",1.03)
        close()
    ellipse(0,0,22,23,1.4,paper)
    for n,R in [(29,39),(22,28),(15,19),(9,10)]:
        for i in range(n):
            angle=(i+r()*.5)*360/n;D=R+r()*9
            x,y=polar(angle,D);a,b=polar(angle+8,D*.42)
            path(curve((a,b),((a+x)*.5+3,(b+y)*.5-1),(x,y)),1.4)
            ellipse(x,y,1.8+r(),3.2+r(),1.3,paper,angle+90+r()*60)
    ellipse(0,0,5,5,2,paper)
    close()
    finish('tea')
tea()

def bass():
    start(0,-5,812,383)
    # The spiny and soft dorsal are drawn separately, with fine raised osseous rays.
    rays=[]
    for j in range(13):
        x=229+j*19;y=112-19*sin(j/12*pi)
        a=x+16+j*2.05;b=[88,68,48,32,10,18,23,28,33,39,47,51,58][j]
        rays.append((x,y,a,b))
    def fin(rays,notch=6,coarse=1):
        x,y,a,b=rays[0]
        outline="M"+pt((x,y))+"L"+pt((a,b))
        previous=None
        for x,y,a,b in rays[1:]:
            outline+="Q"+pt((a-10,b+notch))+ " "+pt((a,b))
        path(outline+"L"+pt((x,y))+"Z",2,paper)
        lines=[]
        for x,y,a,b in rays:
            if previous:
                xi,yi,ai,bi=previous
                for j in range(1,6):
                    t=j/6
                    l=ai+(a-ai)*t
                    m=bi+(b-bi)*t+.99*notch*sin(t*pi)
                    lines.append(curve((xi+(x-xi)*t,yi+(y-yi)*t),(l*.48+xi*.52+6,m*.5+yi*.5),(l,m)))
            path(curve((x,y),(x*.5+a*.5+5,y*.5+b*.5),(a,b)),1.8*coarse)
            path(curve((x+6,y),(x*.5+a*.5+7,y*.5+b*.5),(a,b)),.85)
            previous=(x,y,a,b)
        path(''.join(lines),.71)
    fin(rays,14)
    fin([(412+i*11,114+i*3,475+i*13,135-85*sin(.19+i/12*2.93)**.65) for i in range(13)],3)
    # membranes in tail fan
    path("M605 155Q666 146 749 98Q793 98 798 156L790 180L796 193L792 202L798 225Q783 288 757 275Q656 220 606 224Z",2.4,paper)
    fans=[]
    for j in range(86):
        t=j/85
        x=758+42*sin(pi*t)**.61-10*exp(-((t-.48)/.145)**2)
        y=101+t*172
        m=(628,154+69*t)
        d=curve(m,(701,184+(t-.5)*87),(x-r()*8-4,y))
        if j%5==0:path(d,1.8)
        else:fans.append(d)
        if j%6==0:
            fans.append(curve((x-1,y),(x-5,y+4),(x-6,y+8)))
    path(''.join(fans),.8)
    # ventral fins
    fin([(221+i*6.4,257+i*1.8,250+104*(i/12),315+36*sin(.22+i/12*pi)) for i in range(13)],-4)
    fin([(444+i*9,264-2*i,468+12*i,287+56*sin(.72+i/13*3.06)) for i in range(13)],-5)
    # body and clipped engraving
    body="M27 168Q58 155 88 127C125 108 148 107 183 94C257 63 337 59 399 76C487 94 534 125 587 143Q612 152 640 153Q654 189 642 221Q587 223 544 242C473 277 400 301 325 298C228 301 126 282 76 255L31 230L62 220L142 197Q108 209 92 199Q66 187 30 180Q16 176 27 168Z"
    path(body,2.8,paper)
    emit(f'<defs><clipPath id="bass"><path d="{body}"/></clipPath></defs><g clip-path="url(#bass)">')
    # Scale grain follows the curve of the flank.
    spine=lambda x: 152-13*math.cos(x/95-3.7)+.00027*(x-310)**2
    for j in range(-11,18):
        row=[];light=[]
        for i in range(43):
            x=202+i*11.5+(j%2)*5.75
            if x<242+16*math.cos(j*.3): continue
            y=spine(x)+j*(9-.000024*(x-320)**2)
            row.append(curve((x-2,y-8),(x+10,y+r()*1.1),(x-2,y+8)))
            if (j<6 and r()<.46) or r()<.17:
                light.append(curve((x-3,y-4),(x+4,y),(x-1,y+4)))
            if j<2:
                light.append(curve((x-3,y-2),(x+2,y),(x-2,y+4)))
        if row:path(''.join(row),1 if j<6 else .78,None,.84 if j<10 else .6)
        if light:path(''.join(light),.73)
    # thin lateral sensory line
    path("M235 134Q330 109 456 137C523 150 556 175 649 179",2.6)
    path("M235 139Q330 114 456 142C523 155 556 180 649 184",1.45)
    # irregular saddle patches drawn in broken lines
    def blot(x,y,w,h,tilt=0):
        marks=[]
        for j in range(1,max(3,int(w*1.35))):
            u=j/max(3,int(w*1.35));dy=h*sqrt(1-(u*2-1)**2)
            xx=x+w*(u*2-1);delta=tilt*dy
            marks.append(curve((xx-delta,y-dy*r()*.32-dy*.81),(xx,y),(xx+delta,y+dy*(.58+.58*r()))))
        path(''.join(marks),1.13)
    for x,y,w,h in [(273,81,17,25),(312,83,18,18),(380,91,10,21),(463,107,10,20),(521,132,14,24),(568,149,12,14),(350,106,9,14),(334,135,13,24),(316,158,10,21),(301,184,11,15),(411,153,11,14),(449,195,12,18),(532,188,11,9),(563,214,12,8),(605,183,8,11)]:
        blot(x,y,w,h,-.29)
    for i in range(90):
        x=247+r()*390;y=96+r()*141;w=1.2+4.4*r()
        blot(x,y,w,w*(.8+r()*.63),-.3)
    for j in range(165):
        x=154+j*3.1;d=68+.00118*(x-307)**2
        path(curve((x,d-20),(x+6,d+8),(x+10,d+8+r()*20)),1.05)
    for i in range(7):path(f"M161 {265+i*2}Q292 {314+i*2} 446 {270+i*2}",.77)
    emit("</g>")
    # operculum
    path("M150 108Q215 80 244 118C265 142 247 162 275 175L249 195L257 207L245 214L248 225Q217 274 157 274L104 262L67 232Q139 242 167 218L161 192Q142 168 159 133Z",2.15,paper)
    path("M163 121Q190 111 218 126Q245 140 238 175L253 179L238 186L242 196L230 194Q229 232 201 248L166 257L101 246M161 179Q184 160 210 170Q228 191 212 219L168 244L129 243M231 115Q220 109 207 110M242 154L254 174L257 171M239 198L243 213L238 208M192 118Q224 131 224 150L228 162L211 162 M181 169Q203 171 212 180 M204 215L177 235L142 241",1.6)
    for i in range(32):
        x=145+i*3;y=261-21*(i/32)**2
        path(curve((x,y),(x+6,y-4),(x+7,y-8-r()*7)),.9)
    for i in range(65):
        x=153+82*r();y=100+121*r()
        if x>214 and y>194:continue
        path(curve((x,y),(x+1,y+1),(x+1.8,y+2)),1.05)
    # maxilla, premaxilla and underjaw
    path("M26 172Q68 161 96 183L141 192L161 188L185 206Q191 219 174 226L122 213L84 191L25 178Z",2.1,paper)
    path("M35 174L80 179L143 202Q157 207 175 215M60 181Q109 198 125 204L153 216",1.35)
    path("M14 203Q16 198 30 205Q63 225 137 218Q157 213 170 228L147 241Q94 257 45 246L29 235L34 222Q16 216 14 203Z",2.4,paper)
    path("M15 207Q75 240 141 223M24 219Q70 244 153 229L122 241Q82 251 53 240M138 217L163 227M25 220Q30 226 48 234M50 213L51 220L54 214",1.65)
    for i in range(19):
        x=39+i*6;y=221+12*sin(pi*i/19)
        path(f"M{x} {y}l8 6",.9)
    for j in range(12):
        path(f"M{39+j*5} {184+j*1.5}l.4 {4+r()*4}l3 -5",1)
    # brow and eye
    path("M47 164Q61 153 76 156L83 161L92 155Q99 119 132 119Q158 120 163 150L165 157L194 153L216 168L177 164L151 170Q145 180 119 178L102 172L75 172Z",1.6,paper)
    ellipse(72,154,5,2.7,1.45,paper,-18)
    ellipse(130,149,25,24,2.3,paper)
    ellipse(130,149,21,19,1.1)
    for i in range(43):
        x,y=polar(i*360/43,15,14);linea=curve((130+x,149+y),(129+x*1.18,149+y*1.18),(130+1.34*x,149+1.34*y))
        path(linea,.9)
    ellipse(128,149,10,11,2,paper)
    for i in range(-9,10):
        d=sqrt(100-i*i);path("M"+pt((128+i,149-d))+"l0 "+f(2*d),1.45)
    ellipse(124,145,3.2,3.5,.7,paper)
    # pectoral fan
    path("M249 204Q262 180 311 181L374 187L360 200Q340 238 295 237Q279 235 249 204Z",2.4,paper)
    for i in range(27):
        t=i/27;x=370-72*t**1.6;y=188+47*(t**.72)
        path(curve((254+7*t,199+9*t),(290-t*6,172+60*t),(x,y)),1.37 if i%3==0 else .72)
    path("M257 192L267 197L262 214L271 211",2)
    finish('fish')
bass()

def lotus():
    start(0,0,640,520)
    stem("M223 502Q262 425 235 260",5)
    stem("M277 496Q353 363 429 351",4)
    stem("M253 498Q346 302 467 182",4)
    path("M225 502Q257 411 240 314M260 487Q330 331 375 309M309 438Q355 385 390 368",1)
    # oblique tilted lotus leaf, rolled at its far edge
    group(407,366,-10)
    def rim(t,k=1):
        theta=t*pi/180
        a=1+.08*sin(5*theta)+.058*cos(9*theta)+.031*sin(16*theta)
        b=.16*sin(5*theta)+.092*cos(8*theta)+.035*cos(18*theta)
        return k*197*a*cos(theta),k*(109*sin(theta)+94*b-26*cos(theta)**2)-34*k*k
    petal=seq([rim(t) for t in range(361)])+"Z"
    path(petal,2.4,paper)
    path(seq([rim(t,.97) for t in range(363)]),.9)
    for j in range(2,360,15):
        x,y=rim(j);a,b=rim(j+3,.6)
        path(curve((0,0),(a,b),(x,y)),1.55)
        path(curve(rim(j+7,.17),rim(j+3.8,.58),rim(j+1,.92)),.76)
        for k in range(6):
            u=.28+.11*k
            path(curve(rim(j,u),rim(j+3,u+.13),rim(j+11-k*.4,u+.16)),.82)
        for l in range(9):
            t=j+l*1.64;u=.72-.13*cos(t*.076)+r()*.15
            path(curve(rim(t,.99),rim(t+1,.93),rim(t+1,u)),.73)
    ellipse(0,0,12,5,1.4,paper)
    ellipse(0,0,6,2.3,.9,paper)
    close()
    # front-facing lotus seed head with pitted receptacle
    group(486,127,26)
    path("M-65 -8Q-60 23 -42 36L-5 67L2 69Q23 46 41 39Q64 16 65 -8Z",2.4,paper)
    for i in range(36):
        u=(i-18)/18
        path(curve((u*4,65),(u*51,34),(u*62,1)),1 if i%3 else 1.5)
    ellipse(0,-9,65.5,36.5,2.1,paper)
    ellipse(0,-9,63,34.1,.83)
    for i,j in [(0,1),(22,6),(46,11)]:
        for k in range(j):
            a,b=polar(360*k/j+i,i,i*.53)
            ellipse(a,b-9,8.2,5.2,1.4,paper)
            ellipse(a+1,b-8,5.3,3.1,1.2,paper)
            path(curve((a-6,b-9),(a,b-15),(a+5,b-11)),1.8)
    close()
    # flower, alternating tiers of veined, upward opening petals
    group(236,246,-8)
    def pet(a,x,y,W):
        group(0,0,a,x,y)
        path(f"M0 8 C{-W} -45 {-W*1.11} -108 0 -180 C{W} -101 {W*1.13} -38 0 8Z",2.1,paper)
        for j in range(19):
            u=(j-9)/10
            end=104+45*r()
            path(curve((u*5,-3),(u*W*1.23,-60),(u*W*.43,-end)),.7)
        for j in range(7):
            u=(j-3)*.18
            path(curve((0,-178),(u*W*.24,-159),(u*W*.6,-146+r()*16)),.78)
        close()
    for args in [(-55,1,1.04,76),(45,1,1.08,76),(-8,1.1,1.24,72),(17,1,1.13,65),(-35,1,1.13,54),(-78,1,1.17,57),(73,1,1.14,66),(-45,1,.88,71),(38,1,.84,69),(-1,1.12,.945,79),(105,.92,1,58),(-100,.95,1.08,66)]:
        pet(*args)
    for i in range(43):
        z=r()*2-1; x=z*87;y=-102+z*z*38+r()*17
        path(curve((z*20,0),(z*54,-58),(x,y)),1.4)
        ellipse(x,y,2.4,5,1.25,paper,z*48)
    path("M-37 -85Q-26 -59 -2 -43Q28 -60 37 -85Z",2.1,paper)
    ellipse(0,-87,38,13,1.8,paper)
    for i in range(9):ellipse(-28+i*7,-90+6*(i%2),2.7,1.9,1,paper)
    for args in [(72,1.05,.87,63),(-71,1,.87,67),(-100,.96,.88,53),(103,.92,.79,59),(-40,.78,.43,68),(35,.8,.41,48)]:
        pet(*args)
    close()
    finish('lotus')
lotus()
