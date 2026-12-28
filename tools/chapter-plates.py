"""Cut six new, deterministic line plates. Run python3 tools/chapter-plates.py.
All illustrated forms, including stipple and stroke groups, remain vector paths.
"""
from math import sin,cos,pi,sqrt,exp
import runpy
from pathlib import Path
ink=runpy.run_path(str(Path(__file__).with_name('afar-plates.py')))
for key in 'begin end path paths clip group close at pt bz line curve seq smooth polar leaf stem rand uni R INK PAPER n'.split():
    globals()[key]=ink[key]
turn=2*pi

def oval(x,y,rx,ry):
    return f'M{n(x-rx)} {n(y)}a{n(rx)} {n(ry)} 0 1 0 {n(2*rx)} 0a{n(rx)} {n(ry)} 0 1 0 -{n(2*rx)} 0Z'

def arc(x,y,rx,ry,a=0,b=pi):
    p=complex(x,y)
    return seq([p+complex(rx*cos(t),ry*sin(t)) for t in [a+(b-a)*i/30 for i in range(31)]])

def surface(x,y,rx,ry,rr,hh,lower,style=0):
    """Front half of a vessel of revolution. Darkest contour to the right."""
    def spot(angle,t):
        radius,height=at(rx,rr,t)+lower*sin(pi*t),at(y,hh,t)
        return complex(x+cos(angle)*radius,height+sin(angle)*at(ry,ry*rr/rx,t))
    outline=[spot(i*pi/36,0) for i in range(37)]+[spot(pi,i/14) for i in range(1,15)]
    outline+=[spot(pi-i*pi/36,1) for i in range(1,37)]+[spot(0,1-i/14) for i in range(1,14)]
    path(seq(outline)+'Z',2.2,PAPER)
    for k in (.037,.938,.972):
        path(seq([spot(pi*i/60,k) for i in range(61)]),.8)
    for heavy in (False,True):
        pen=[]
        for i in range(int(rx*1.4)):
            u=(i+uni(.27,.7))*pi/int(rx*1.4)
            shadow=(.62+.28*cos(u))*(.72+.28*cos(2*u))*(.3+.7*abs(cos(u*1.1)))+.15
            if heavy and cos(u)<.55:continue
            start=uni(.01,.13)
            end=uni(.6,1)*shadow
            if end>start:pen.append(curve(spot(u,start),spot(u+.018,(start+end)/2),spot(u,end)))
            if not heavy:
                tail=max(start+.03,min(.97,1-shadow*uni(.35,.79)))
                pen.append(curve(spot(u,tail),spot(u-.015,(tail+1)/2),spot(u,.99)))
        path(''.join(pen),1.1 if heavy else .72)
    if style==1:
        for i in range(22):
            u=i*pi/22
            path(seq([spot(u+j*pi/264,.51-.22*sin(pi*j/12)) for j in range(13)]),1.38)
            path(seq([spot(u+j*pi/264,.52+.21*sin(pi*j/12)) for j in range(13)]),1)
            path(line(spot(u+pi/44,.44),spot(u+pi/44,.58)),1.8)

def bowl(x,y,k,r=0):
    group(x,y,r,k)
    path(oval(0,89,51,13),2.1,PAPER)
    surface(0,73,47,13,46,88,0)
    surface(0,0,111,28,44,76,10)
    path(oval(0,0,111,28),2.4,PAPER)
    path(oval(0,0,105,25),1.2)
    path(oval(0,5,97,18),1.15)
    pen=[]
    for i in range(126):
        u=uni(-.97,.98)
        z=u*96+5j+uni(-14,14)*sqrt(1-u*u)*1j
        pen.append(line(z,z+R.uniform(.7,1.05)*min(7,96-z.real)))
    path(''.join(pen),.72)
    close()

def cup():
    begin('盖碗、茶托与一叶新茶',530,354,240)
    # Tea on an upturned stand, with a narrow decorated foot.
    leaf(188+258j,46+328j,26,-10,-.31,6)
    leaf(183+258j,10+241j,34,4,.08,-11)
    path(oval(284,265,112,33),2.3,PAPER)
    surface(284,240,106,34,102,262,1.8)
    surface(284,212,226,69,126,31+213,-14)
    path(oval(284,212,226,69),2.4,PAPER)
    path(oval(284,210,220,65),1.25)
    path(oval(284,212,201,57),1.6)
    path(oval(284,210,196,54),.76)
    path(oval(284,220,134,36),1.45)
    for i in range(235):
        a=turn*(i+rand()*.4)/235
        pt0=284+212j+complex(219*cos(a),64*sin(a))
        k=uni(.82,.99) if i<112 else uni(.93,1)
        path(line(pt0,284+210j+(pt0-284-212j)*k),.8)
    surface(284,209,81,21,83,226,0)
    surface(284,86,173,46,83,209,22,1)
    path(oval(284,86,173,46),2.45,PAPER)
    path(oval(284,86,167,42),1.4)
    path(oval(284,89,158,37),1.45)
    # The lid is tipped open slightly; preserve the shadow inside the lip.
    group(282,80,-6,1)
    surface(0,-3,149,37,156,4,0)
    path(oval(0,-4,151,39),2.2,PAPER)
    surface(0,-37,51,14,148,-5,10)
    path(oval(0,-38,55,15),2.25,PAPER)
    surface(0,-57,48,13,31,-36,-3)
    path(oval(0,-57,49,13),2.4,PAPER)
    path(oval(0,-57,42,9.6),1.34)
    path(arc(0,-55,36,6,pi,2*pi),1.3)
    close()
    end('cup')

def wine():
    begin('酒注与两盏',530,430,635)
    # Raised handle with two engraved edges. The shoulder overlaps the root.
    d='M228 93C93 -12 44 171 124 224Q162 250 185 262L203 236C168 209 106 202 115 143C122 100 168 75 218 117Z'
    path(d,2.3,PAPER);clip('handle',d)
    for k in range(50,276,3):
        path(line(65+1j*k,205+1j*(k-54)),.84)
    close()
    path('M213 96C92 11 54 168 132 220L181 249',2)
    # Ewer and narrow rising spout.
    path('M304 176C379 166 398 171 421 106Q433 72 482 66L491 79Q457 94 449 135C441 198 394 236 320 241Z',2.7,PAPER)
    for j in range(19):
        t=j/18
        a=complex(324,178+60*t)
        b=complex(458+26*t,180+67*t)
        c=complex(378+45*t,89+28*t)
        e=complex(477+10*t,68+10*t)
        path(seq([bz(a,b,c,e,i/25) for i in range((13 if j in [6,7,8,9] else 26))]),.6 if j<11 else 1.22)
    group(481,72,-30)
    path(oval(0,0,17,7),2,PAPER);path(oval(0,0,12,4),1.5,INK);close()
    path(oval(266,347,94,24),2,PAPER)
    surface(266,323,76,20,94,347,-4)
    surface(266,125,74,20,80,327,44,1)
    path(oval(266,125,74,20),2.5,PAPER)
    surface(266,110,59,16,75,126,-4)
    surface(266,55,70,17,58,111,-14)
    surface(266,51,81,19,74,58,0)
    path(oval(266,51,81,19),2.1,PAPER)
    surface(266,27,19,5,74,51,12)
    path(oval(266,20,15,14),2.3,PAPER)
    for i in range(7):
        path(arc(266,20,3+2*i,14,-1.35,1.46),.8)
    bowl(99,305,.78,-6);bowl(383,350,.66,3)
    end('wine')

def citrus():
    begin('柑橘全果、剖面与枝叶',570,399,1502)
    stem(62+21j,180+74j,267+30j,389+181j,9,4.9)
    stem(201+63j,165+80j,147+97j,138+146j,6,3)
    leaf(156+51j,34+134j,32,23,.22,-6)
    leaf(232+79j,451+24j,39,-17,.07,3)
    leaf(292+102j,556+178j,47,-39,-.27,5)
    leaf(218+71j,234+198j,31,33,.17,-5)
    group(162,228,-11)
    def point(a,r):
        f=1+.024*cos(a*4)+.005*sin(14*a)+.003*cos(37*a)
        return complex(135*cos(a),123*sin(a))*r*f
    path(smooth([point(k*turn/140,1) for k in range(140)]),2.8,PAPER)
    pen=[[],[],[]]
    for _ in range(4300):
        a,r=uni(0,turn),sqrt(rand())*.994
        u=point(a,r)
        shade=.34+.22*cos(a-.83)*r+.37*r**4+.28*exp(-abs(u+84j)/25)
        if rand()>shade:continue
        k=R.randrange(3)
        pen[k].append(curve(u,u+polar(a+1.7),u+polar(a+1.32)*uni(1.3,3.7)))
    for i in range(3):path(''.join(pen[i]),.77+i*.45)
    for i in range(210):
        a=turn*(i+rand()*.42)/210
        r=uni(.924,.998)-.062*(1+cos(a-.84))
        path(curve(point(a,r),point(a+.014,(1+r)/2),point(a+.016,.997)),.82)
    def star(k):
        a=k*pi/7
        return -88j+polar(a)*((28 if k%2 else 10)*uni(.77,1.15))
    path(smooth([star(i) for i in range(14)]),2.2,PAPER)
    path('M-6 -91L-1 -121L5 -119L6 -91Q0 -87 -6 -91',1.8,PAPER)
    close()
    group(362,258,-18)
    path(oval(49,4,143,126),2.6,PAPER)
    for i in range(65):
        a=i*pi/65-pi/2
        path(curve(complex(64+97*cos(a),121*sin(a)),complex(83+100*cos(a),132*sin(a)),complex(49+143*cos(a),126*sin(a))),1.15)
    path(oval(0,0,133,132),2.5,PAPER);path(oval(0,0,128,127),.97)
    for i in range(235):
        a=turn*i/235
        path(line(polar(a)*uni(118,128),polar(a+.01)*130),.91)
    for j in range(11):
        a=.04+turn*j/11;d=turn/11;u=polar(a);v=polar(a+d-.04)
        P=[u*16,u*96,u*114,polar(a+d/2)*120,v*116,v*88,v*16,polar(a+d/2)*7]
        path(smooth(P),1.9,PAPER)
        pen=[]
        for i in range(40):
            t=uni(.024,.93);z=polar(a+t*(d-.04));r=uni(14,95)
            b=z*r;e=z*min(uni(16,59)+r,111);c=(b+e)/2
            v0=1j*z*uni(1,3)
            pen.append('M'+pt(b)+'Q'+pt(c+v0)+' '+pt(e)+'Q'+pt(c-v0)+' '+pt(b))
        path(''.join(pen),.82)
        if j in (1,5,9):
            z=polar(a+d*.52)
            path(smooth([z*27,z*(45-8j),z*58,z*(42+7j)]),1.55,PAPER)
    close()
    end('citrus')


def oyster():
    begin('带壳牡蛎与剖开的蚝',532,386,492)
    def shell(x,y,rot,k,open_):
        group(x,y,rot,k)
        def xy(a,r=1):
            f=(1+.038*sin(10*a)+.045*sin(6*a-.9)+.024*cos(16*a)+.019*cos(27*a)+.013*sin(39*a))*.96
            return complex(108*cos(a)*(1-.4*sin(a)),161*sin(a))*f*r + 95j*(1-r)
        def shape(r):return smooth([xy(i*turn/142,r) for i in range(142)])
        path(shape(1),2.58,PAPER)
        for r in (.4,.66,.83,.89,.938,.973):
            path(shape(r),1.23)
        strokes=[]
        for i in range(184):
            a=turn*i/184
            r=uni(.05,.41)
            while r<.95:
                e=min(.997,r+uni(.14,.47))
                control=(xy(a,r)+xy(a,e))*.5
                strokes.append(curve(xy(a,r),control+polar(a+1.77)*uni(-4,4),xy(a+.03,e)))
                r=e+.018
        path(''.join(strokes),.94)
        for i in range(410):
            a=uni(0,turn)
            r=uni(.13,.98)
            path(curve(xy(a,r),xy(a+.038,r-.008),xy(a+.07,r)),R.choice([1.44,.92]))
        if open_:
            path(shape(.83),2.34,PAPER)
            path(shape(.8),1.49)
            path(shape(.748),.9)
            # Wavy mantle over a rounded muscle, and a fan of fine gills.
            body='M-21 86Q-34 50 -59 30C-112 -9 -89 -93 -33 -93C-4 -130 54 -110 68 -71C103 -70 105 -18 75 2Q40 38 39 75Q14 116 -21 86Z'
            path(body,1.9,PAPER)
            for i in range(61):
                a=i/60
                b=complex(28-61*a,79-54*a)
                c=complex(23-127*a,32-73*a)
                d=complex(70-129*a,-36-59*a)
                path(curve(b,c,d),1 if i%4 else 1.53)
            path('M-17 36Q-8 5 -39 -16C-72 -57 -45 -98 -20 -88Q9 -105 22 -76Q80 -56 33 -23Q10 8 18 30Q3 67 -17 36Z',2,PAPER)
            for i in range(32):
                u=i/32
                path(curve(-28-83j+u*33,complex(66+32*u,-63+25*u),complex(-8+21*u,7+29*u)),.77)
            for i in range(220):
                z=-11-41j+complex(21*uni(-1,1),42*uni(-1,1))
                path(line(z,z+1+1j),.91)
            path(oval(27,18,19,23),1.5,PAPER)
            for r in range(4,18,3):path(arc(27,18,r,r+4,-2.4,1.71),.75)
        close()
    shell(161,186,-31,.99,False)
    shell(369,192,28,1.04,True)
    end('oyster')

def bun(x,y,k,r):
    group(x,y,r,k)
    base=[-65+18j,-63-13j,-43-39j,-12-55j,0-51j,22-52j,55-27j,68+14j,49+38j,21+49j,-42+44j]
    path(smooth(base),2.4,PAPER)
    clip('b'+str(x),smooth(base))
    # Each pleat is held between the crown and the swollen flank.
    for i in range(12):
        a=(i+uni(-.12,.12))*pi/11
        t=cos(a);u=sin(a)
        def fold(d):
            return [complex(t*14,-46+u*5),complex(28*t+13+d,-47+4*u),complex(t*68+10+d,-15+23*u),complex(68*t+d,18+33*u)]
        for j in range(4):
            p=fold(-j*(.65+u*.95))
            k=R.uniform(.21,.61) if j else R.uniform(.54,.8)
            path(seq([bz(*p,k*x/10) for x in range(11)]),.74 if j else 1.57)
            if j==3:path(seq([bz(*p,k+(1-k)*x/8) for x in range(6,9)]),.64)
    for i in range(31):
        u=pi*i/30
        z=complex(57*cos(u),9+27*sin(u))
        path(line(z,z+complex(uni(-2,1),uni(-2,-.1))),.7)
    for i in range(59):
        a=pi*(i+rand()*.6)/59
        z=complex(66*cos(a),20+24*sin(a))
        path(curve(z+4j,z-4j,z+complex(uni(-4,2),uni(-6,-17))),.91)
    close()
    path(smooth([complex((13+2*sin(a*9))*cos(a),-46+(7+sin(9*a))*sin(a)) for a in [turn*k/36 for k in range(36)]]),1.96,PAPER)
    for i in range(9):
        path(line(complex(11*cos(i*turn/9),-46+5*sin(i*turn/9)),1-46j),1.35)
    path(oval(2,-46,4,2.7),1.4,INK)
    close()

def steamer():
    begin('竹蒸笼与包子',520,394,207)
    def rim(y,w,l):
        path(arc(260,y,228,94),w)
        path(arc(260,y+l,228,94),w/2)
    surface(260,134,223,94,224,276,3)
    path(oval(260,134,224,96),2.6,PAPER)
    path(oval(260,134,219,90),1.35)
    path(oval(260,134,209,84),1.95)
    for i in range(31):
        a=pi*(1+i/31)
        path(line(complex(260+209*cos(a),134+83*sin(a)),complex(260+209*cos(a),191+83*sin(a))),.84)
    for i in range(14):
        path(arc(260,139+i*3,209,84,pi+.22,turn-.22),.87)
    for x,y,k,r in [(148,106,.91,-9),(261,86,1.0,-3),(376,111,.95,12),(106,165,.91,-12),(242,158,1.09,5),(389,170,1.06,9),(178,202,1.08,2),(306,208,1.11,-3)]:
        bun(x,y,k,r)
    def wall(u,t):
        return complex(260+(223+2.3*sin(pi*t))*cos(u),134+141*t+96*sin(u))
    outline=[wall(pi*i/50,0) for i in range(51)]+[wall(pi*i/50,1) for i in range(50,-1,-1)]
    path(seq(outline)+'Z',2.8,PAPER)
    for y in [.02,.04,.09,.14,.54,.56,.62,.71,.76,.945,.96]:
        path(seq([wall(pi*i/50,y) for i in range(51)]),1.45 if y in (.14,.54,.71) else .82)
    for i in range(276):
        a=uni(0,3.09);b=min(pi,a+uni(.034,.82))
        y=uni(.036,.97)
        path(seq([wall(at(a,b,i/12),y+sin(i*.6)*.007) for i in range(13)]),uni(.46,1))
    for i in range(125):
        a=R.choice([uni(0,.46),uni(pi-.46,pi),uni(0,pi)])
        u,v=uni(.02,.16),uni(.48,.98)
        path(curve(wall(a,u),wall(a+.014,(u+v)/2),wall(a,v)),.87)
    for i in [2,8,15,19]:
        a=i*pi/21
        for j in range(3):
            b=a+j*.026
            for u,v in [(.08,.18),(.57,.77)]:
                path(line(wall(b,u),wall(b-.032,v)),5.1)
                path(line(wall(b,u),wall(b-.032,v)),2.5,PAPER)
    end('steamer')



def shad():
    """Lateral view of an adult shad. Do not repeat the perch on the delta."""
    begin('鲥，侧面与腹棱',730,317,155)
    def fin(points,base1,base2,border,num):
        path(points,2.7,PAPER)
        for j in range(num):
            t=j/(num-1)
            src=at(base1,base2,t);dst=border(t)
            ctrl=at(src,dst,.55)+7j
            path(curve(src,ctrl,dst),1.45)
            path(curve(src+2,ctrl+1.8,dst+1.2),.84)
            for i in range(2):
                path(line(at(src,dst,.8+.05*i)+3,dst+3),1.08)
    fin('M264 84Q289 37 330 7Q355 40 416 59Q374 51 365 86Z',
        265+78j,366+75j,lambda t:bz(326+10j,341+35j,382+46j,410+57j,t),18)
    fin('M398 231Q456 267 561 237L533 201Z',
        392+228j,532+200j,lambda t:bz(420+240j,451+254j,501+253j,559+236j,t),20)
    tail='M557 150C598 137 670 80 713 60Q690 119 635 165Q674 186 712 267Q647 237 576 177Z'
    path(tail,2.7,PAPER);clip('fork',tail)
    for side in (-1,1):
        for i in range(36):
            t=i/35
            start=complex(553,165+14*t*side)
            finish=complex(630+94*t,165+119*side*t)
            path(curve(start,at(start,finish,.48)-9j*side,finish),R.choice([1,.7,1.5]))
            path(line(finish,at(start,finish,.79)+.9j),1.6)
    close()
    # Back, peduncle and belly follow different cubic arcs.
    upper=[14+145j,156+16j,311+20j,489+107j]
    lower=[14+158j,153+298j,323+290j,490+222j]
    body='M14 145C156 16 311 20 489 107Q549 139 594 137L605 151Q596 167 605 181L587 194Q544 194 490 222C323 290 153 298 14 158Z'
    path(body,2.7,PAPER);clip('torso',body)
    for i in range(52):
        h=i/51
        x=[at(a,b,h) for a,b in zip(upper,lower)]
        pen=[]
        for j in range(16):
            u=(j+rand()*.63)/16
            if rand()>.85-h*.71:continue
            pen.append(curve(bz(*x,u),bz(*x,u+.012),bz(*x,u+uni(.025,.061))))
        path(''.join(pen),.95 if i<20 else .72)
    for i in range(19):
        h=i/18
        linework=[]
        for j in range(32):
            t=.248+(.5*(i%2)+j+uni(-.073,.073))*.029
            if t<1:
                q=at(bz(*upper,t),bz(*lower,t),h)
                height=.99-.32*t
            else:
                q=complex(490+(t-1)*495,165+(h-.5)*max(68,116-(t-1)*380))
                height=.65
            e=q+complex(7,(uni(-2,2)))
            linework.append(curve(q-8j*height,e+4,q+8j*height))
            if i<9 or rand()<.37:linework.append(curve(q-7j*height-2,e+2,q+7j*height-2))
            if i<6:
                linework.append(curve(q-4j*height-4,e-3,q+6j*height-4))
                linework.append(line(q-3,q-3j))
        path(''.join(linework),1.18 if i<6 else .89)
    for i in range(25):
        k=i*.005
        y=[at(a,b,k) for a,b in zip(upper,lower)]
        path(seq([bz(*y,.22+j*.0195) for j in range(41)]),.73 if i>6 else 1.35)
    close()
    # Scute edges are present on the ventral keel, not on the cheek.
    for i in range(31):
        t=.302+i*.022
        p=bz(*lower,t)
        path(seq([p-7-5j,p+2j,p+7-3j]),1.74)
    head='M14 145Q63 99 126 77C164 112 163 195 132 235Q64 206 14 158Z'
    path(head,2,PAPER)
    path('M14 145Q33 160 81 164L87 159Q49 157 22 136M14 158Q15 154 31 153M129 84Q80 125 98 189Q109 218 132 235',2.2)
    path('M134 98Q161 184 126 218M92 167Q75 190 43 180M37 176Q65 199 92 177',1.45)
    for i in range(31):
        a=i/30
        start=complex(124+13*a,84+18*a)
        path(curve(start,complex(86+67*a,158),complex(125+9*a,218+13*a)),.79)
    for i in range(27):
        t=i/27
        path(curve(26+complex(89*t,135-56*t),complex(64+42*t,123-13*t),complex(76+20*t,115+8*t)),.83)
    for i in range(21):
        t=i/21
        path(curve(36+complex(60*t,167+32*t),complex(95,185+28*t),108+complex(14*t,173+47*t)),.85)
    path(oval(72,136,25,22),2.4,PAPER)
    for i in [17,19]:path(oval(73,136,i,i),1.45)
    for i in range(49):
        z=polar(turn*i/49)
        path(line(73+136j+z*12,73+136j+z*17),1.1)
    path(oval(71,136,11,11),1.2,INK)
    path(oval(67,132,3.5,3.5),0,PAPER)
    fin('M139 181Q190 175 265 231Q199 218 152 205Z',
        141+181j,153+205j,lambda t:bz(170+184j,190+190j,225+201j,262+230j,1-t),14)
    fin('M284 248Q310 254 356 298Q333 296 283 264Z',
        284+249j,286+264j,lambda t:at(352+296j,318+284j,t),8)
    end('shad')
if __name__=='__main__':
    for draw in (cup,wine,steamer,oyster,citrus,shad):draw()
