"""Four-ink relief print of a cooked mitten crab. Pure stdlib, deterministic."""
from pathlib import Path
from random import Random
from math import sin, cos, pi, atan2, degrees, hypot
rng = Random(318)
r = rng.uniform
red, dark, ink, paper = '#c44428', '#862c20', '#102c39', '#f6f1e6'
svg = []
push=svg.append
def g(t, ident=''):
    push(f'<g transform="{t}"' + (f' id="{ident}"' if ident else '')+'>')
def end():
    push('</g>')
def p(d,fill,stroke=None,w=1):
    if not d: return
    edge=f' stroke="{stroke}" stroke-width="{w}"' if stroke else ''
    push(f'<path d="{d}" fill="{fill}"{edge}/>')
def oval(x,y,w,h,fill):
    push(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{w:.1f}" ry="{h:.1f}" fill="{fill}"/>')
def cut(x,y,u,v,w=2,c=0):
    """A tapered gouge, optionally curved with c."""
    z=hypot(u,v) or 1
    a=v/z
    b=-u/z
    x1=u/2+a*c
    y1=v/2+b*c
    return f'M{x:.1f} {y:.1f}q{x1+a*w:.1f} {y1+b*w:.1f} {u:.1f} {v:.1f}Q{x+x1-a*w:.1f} {y+y1-b*w:.1f} {x:.1f} {y:.1f}Z'
def fleck(x,y,q):
    return f'M{x:.1f} {y:.1f}l{q:.1f} {-q*.65:.1f}l{q*.88:.1f} {q*.67:.1f}l{-q*1.28:.1f} {q*.61:.1f}Z'
push('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="840" viewBox="-600 -410 1200 840" stroke-linejoin="round" stroke-linecap="round">')
def limb(a,b,w,ordinal):
    dx=b[0]-a[0]
    dy=b[1]-a[1]
    g(f'translate({a[0]} {a[1]}) rotate({degrees(atan2(dy,dx)):.2f}) scale({hypot(dx,dy)/100:.4f} {w/40:.3f})')
    oval(0,0,10.5,20,ink)
    oval(1,0,9,17,red)
    p('M-7 -5Q-3 -16 6 -16L10 -6Q4 -19 -7 -5',paper)
    if ordinal==3:
        p('M0 -15Q51 -25 99 14Q73 11 50 10Q21 9 3 17L-4 13Z',red,ink,1.8)
        p('M3 17Q50 -3 99 14Q62 -5 41 0L34 5Q25 5 0 11',dark)
        p('M73 6L99 14Q85 6 58 -4L68 4Q19 -2 4 12Q51 2 73 6Z',ink)
        p('M2 -6Q36 -21 81 6Q41 -13 12 -6L6 -4Z',paper)
        p(''.join(cut(i,10-i*.11,r(5,13),r(5,19),r(.9,2),-3) for i in range(6,55,4)),ink)
        end()
        return
    if ordinal==0:
        d='M-3 -9L3 -17L20 -21Q53 -26 94 -14L100 -19L99 -9L104 -5L96 14Q49 23 17 20L2 16Z'
    elif ordinal==1:
        d='M-4 -8L3 -15Q23 -20 46 -22L68 -19L85 -16L100 -21L98 -12L102 6L95 13L96 19Q57 13 13 19L0 15Z'
    else:
        d='M-4 -13Q43 -22 98 -16L101 -8L100 13Q66 10 5 18L-2 11Z'
    p(d,red,ink,1.8)
    p('M3 7Q42 -2 89 1L96 11L96 15Q71 14 10 18Z',dark)
    # Lines track the ridges of each segment.
    p('M1 -10Q5 10 7 12Q36 7 81 8Q54 10 19 15Q58 11 96 12Q59 15 25 18L3 16L-2 8Z',ink)
    p('M84 -12Q90 -7 89 12L100 16L96 1L98 -10Q92 -4 84 -12',dark)
    p('M89 -11L95 -10L100 -16L99 1L96 13L94 8L95 1Z',ink)
    p('M8 -14L13 -12Q45 -19 81 -12Q52 -16 16 -9L18 -6L10 -9L10 5L6 -5Z',paper)
    p('M89 -9Q90 4 96 10L91 9Q87 1 89 -9M17 7Q45 2 76 5Q33 5 17 9Z',paper)
    p(''.join(cut(i,r(1,7),r(-.5,3),r(-12,-6),r(.6,1.25),-1) for i in range(14,86,4)),dark)
    p(''.join(fleck(r(18,85),r(-11,3),r(.63,1.3)) for i in range(13)),paper)
    p(''.join(cut(i,15-(i-10)*.047,r(2,6),r(3,12),r(.4,.94),r(-4,-1)) for i in range(12,93,2)),ink)
    p(''.join(cut(i,-15,r(2,7),r(-8,-1),r(.4,.86),1) for i in range(12,90,5)),ink)
    end()
# The eight walking limbs retain the 4-joint construction of draw-crab.py.
legs=[
 [[(173,-41),(348,-104),(424,-167),(519,-207),(585,-203)],[(166,13),(368,-19),(470,-32),(552,22),(582,101)],[(144,61),(352,95),(467,154),(510,230),(506,314)],[(104,102),(274,205),(338,291),(333,353),(267,400)]],
 [[(172,-36),(339,-73),(432,-110),(516,-99),(579,-64)],[(167,13),(360,16),(469,34),(543,86),(577,156)],[(148,68),(363,123),(459,191),(493,267),(467,338)],[(107,102),(259,211),(297,291),(271,357),(211,397)]]
]
for side,j in [(1,0),(-1,1)]:
    g(f'scale({side} 1)','foot-'+str(j))
    for k in reversed(range(4)):
        leg=legs[j][k]
        for idx in range(4):limb(leg[idx],leg[idx+1],(55,41,32,22)[idx]*(.90 if k==3 else 1),idx)
    end()
# The chelipeds. Two opposable, dark-tipped fingers emerge from a felted palm.
for side,j in [(1,0),(-1,1)]:
    g(f'scale({side} 1)','pincer-'+str(j))
    limb((130,-51),(315,-157),78,0)
    limb((302,-151),(285,-235),75,1)
    g('rotate(10 281 -221)' if side==1 else 'rotate(-26 281 -221)')
    d='M303 -212Q338 -257 297 -307Q278 -345 242 -348L211 -344Q147 -356 106 -305Q155 -329 199 -302L207 -269Q222 -231 269 -211Z'
    p(d,red,ink,3.4)
    p('M211 -342Q157 -358 106 -305Q134 -319 147 -304L154 -312L169 -301L177 -308L186 -297L193 -303L206 -299L196 -322Z',ink)
    p('M220 -310Q193 -288 180 -274Q160 -252 121 -277Q146 -232 185 -236Q218 -233 248 -257Z',red,ink,3)
    p('M206 -288L195 -291L192 -285L184 -287L179 -278L174 -281L166 -269Q147 -264 122 -277Q145 -246 190 -251L216 -268Z',ink)
    p('M125 -319Q158 -344 198 -327Q165 -349 125 -319M133 -268Q167 -243 190 -276Q165 -251 133 -268M139 -256Q172 -227 220 -261Q177 -234 139 -256M192 -325Q235 -371 291 -313Q247 -360 192 -325',paper)
    p('M301 -215Q349 -269 290 -321Q250 -355 214 -329Q185 -302 212 -247Q235 -203 301 -215Z',ink)
    for offset,col in [(0,ink),(1,paper),(2,red)]:
        shapes=''
        for i in range(185 if offset else 244):
            angle=r(0,2*pi)
            rr=r(.0,1)**.52 if offset else r(.9,1.04)
            x=261+53*rr*cos(angle)
            y=-273+57*rr*sin(angle)
            if not offset:
                shapes+=cut(x,y,14*cos(angle)-4,16*sin(angle)-6,r(.62,2.5),3)
            else:
                shapes+=cut(x,y,-12+4*cos(angle),-15+7*sin(angle),r(.52,1.38),3.8)
        p(shapes,col)
    for k in range(3):
        p(''.join(cut(r(245,286),r(-290,-240),-10+r(-3,3),-11+r(-5,3),r(.6,1.65),3.4) for _ in range(40)),(ink,dark,paper)[k])
    end();end()
# Eyes and antennae tucked behind the serrated forehead.
for side in [1,-1]:
    g(f'scale({side} 1)')
    p('M0 -129L62 -171L114 -166Q108 -126 89 -124Z',red,ink,3)
    p('M48 -153L9 -181L49 -158L26 -179L64 -160L83 -182L72 -155Z',ink)
    p('M55 -164Q71 -174 99 -162L96 -154L79 -162L65 -158Z',dark)
    oval(103,-154,14,11,ink)
    p('M92 -154L98 -161L105 -162L99 -158Z',paper)
    end()
# Carapace. Nested arcs and broken ridges like shallow gouge cuts.
outline='M0 -150L14 -163L25 -149L46 -161Q80 -123 132 -148L156 -169L178 -122L195 -132L196 -94L210 -99L207 -61L222 -64L217 -24Q206 57 173 101Q142 145 89 162L77 170L0 172'
g('','shield')
for side in [1,-1]:
    g(f'scale({side} 1)')
    p(outline+'Z',red)
    p(outline,'none',ink,3.8)
    p('M0 -145L14 -156L25 -144L45 -155Q93 -111 142 -145L156 -158L166 -115L187 -125L186 -83L205 -91L196 -47L214 -59Q196 94 114 127Q45 163 0 158L0 170L81 167L94 157Q197 126 216 -19L218 -59L204 -56L208 -94L192 -89L192 -125L176 -119L156 -165L132 -146Q81 -117 46 -159L26 -146L13 -160Z',dark)
    p('M2 -149L12 -157L24 -142L45 -151Q93 -108 137 -140L154 -156L157 -129L151 -148L134 -136Q92 -105 44 -149L23 -138L12 -151Z',paper)
    p('M152 -104L188 -124Q180 -99 155 -78L202 -90Q195 -61 175 -43L214 -57L195 -22L208 -31L198 -5L206 -15Q175 88 140 103Q186 55 182 -24L161 -15L182 -42L149 -36L173 -61L132 -54L164 -88Z',dark)
    p('M3 152Q78 149 125 120Q170 84 197 11Q168 113 129 132Q89 162 0 162Z',ink)
    p('M0 168L66 165L134 136L88 160L79 167L0 172ZM150 -146L159 -121L174 -112L162 -116ZM166 -79L193 -90L177 -61L182 -80ZM180 -45L208 -56L197 -26L200 -47Z',ink)
    p('M0 165L77 161L96 153L84 160L78 164L0 167M173 -109L185 -119L175 -93L179 -111ZM189 -76L199 -87L187 -61L194 -78ZM200 -45L210 -53L199 -19L205 -45Z',paper)
    p('M2 -124L39 -134L65 -117L35 -114Z',dark)
    p('M5 -116Q37 -119 58 -80Q36 -111 5 -105Z',ink)
    p('M5 -102Q45 -106 51 -47L48 -57Q35 -98 5 -100Z',paper)
    p('M109 -107Q57 -86 63 -29Q64 -3 42 7Q86 5 89 -35Q70 -71 109 -107Z',dark)
    p('M118 -108Q61 -89 66 -34Q57 -86 118 -108M67 -49Q72 -16 47 4Q79 -8 67 -49Z',ink)
    p('M116 -110Q60 -94 56 -48Q56 -99 116 -110M85 -81Q54 -45 86 -19Q65 -46 85 -81Z',paper)
    p('M5 -45L18 -41L39 -55L50 -47L45 -39Q29 -43 0 -39Z',ink)
    p('M6 10L28 4Q48 26 80 28L65 32L109 44L85 53L94 69Q64 132 0 146L0 134Q48 119 52 82Q66 29 6 10Z',dark)
    p('M62 34Q123 60 133 10Q107 50 62 34M55 24Q91 30 116 7Q92 37 55 24M87 56Q83 130 0 141Q85 116 87 56',ink)
    p('M20 12Q69 33 58 81Q60 40 20 12M61 107Q84 85 79 55Q89 92 61 107M84 41Q102 46 123 30Q102 51 84 41',paper)
    for i in range(23):
        x=106-i*1.15
        y=-69+i*4
        p(f'M{x:.1f} {y}q42 -31 73 -2q-33 -23 -73 2',paper if i%7==0 else dark)
    for i in range(17):
        x=90+i*3.85
        y=48-i*2.4
        p(f'M{x:.1f} {y:.1f}q3 43 -38 75q35 -31 38 -75',dark if i%3 else ink)
    for i in range(15):
        x=20+i*-.8;y=26+3.1*i
        p(f'M{x:.1f} {y:.1f}q35 18 15 46q14 -25 -15 -46',paper if i%5==0 else dark)
    p(''.join(cut(197-28*(i/35)**2, -28+2.75*i,-r(7,19),r(9,14),r(.9,2.7),-1) for i in range(35)),ink)
    p(''.join(cut(189-40*(i/43)**2, -20+2.55*i,-r(7,14),r(8,14),r(.6,1.9),-3) for i in range(43)),paper)
    p(''.join(cut(7+i*2.67, -96+i*1.67,-5,r(9,17),r(.9,1.58),-2) for i in range(15)),dark)
    for x,y,u,v,n in [(28,-131,94,-105,12),(93,-85,144,-108,8),(86,-16,144,-57,10),(90,23,155,-9,9),(30,142,74,116,8),(70,149,129,119,10),(27,41,41,73,5)]:
        for i in range(n):
            xx=x+(u-x)*i/n+r(-1,1)
            yy=y+(v-y)*i/n+r(-1,1)
            p(fleck(xx,yy,r(2.4,3.5)),ink)
            p(fleck(xx-1,yy-1.9,r(1.1,2.35)),paper)
    for col in (paper,dark):
        dots=''
        for i in range(240):
            a=r(0,2*pi);z=r(.06,1)**.5
            x=abs(z*185*cos(a))
            y=z*141*sin(a)
            dots+=fleck(x,y,r(.6,1.6))
        p(dots,col)
    end()
p('M-49 -132Q-18 -123 0 -144Q18 -123 49 -132Q22 -118 0 -130Q-19 -118 -49 -132M-23 -17L-10 -7L-35 9L-12 1L-6 8L7 9L15 3L38 7L18 -4L17 -16L9 -6L2 -2L-12 -7Z',ink)
p('M-42 133Q0 146 42 133Q0 155 -42 133M-31 -111Q-12 -119 0 -100Q15 -117 31 -110Q12 -113 0 -95Q-13 -111 -31 -111',paper)
for side in (1,-1):
    g(f'scale({side} 1)')
    p(''.join(cut(6+i*2.6, 19+i*2.1, -r(4,10), r(3,6), r(.6,1.5), 1) for i in range(12)), dark)
    p(''.join(cut(2+i*2.1,-82+i*1.62, -r(5,10), r(16,33), r(.75,1.6), 3) for i in range(9)), dark)
    p(''.join(cut(3+i*3,-25+i*.5, r(2,6), r(8,15), r(.65,1.45), 1) for i in range(10)), dark)
    p(''.join(cut(5+i*4, 119-i*1.2, r(-6,1), r(7,12), r(.65,1.45), 1) for i in range(10)), dark)
    p(''.join(cut(28+i*8, -92-i*2, r(2,7), r(-3,-9), r(.65,1.6), 1) for i in range(14)), dark)
    end()
p('M-18 -96Q0 -87 19 -92Q-1 -76 -18 -96M-9 159L0 144L10 158L0 171Z',dark)
end()
push('</svg>')
(Path(__file__).resolve().parents[1]/'assets/etched.svg').write_text('\n'.join(svg))
