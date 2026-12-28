"""The lake junk. One woodblock, three inks and a vermilion pennant."""
from pathlib import Path
from random import Random
from math import sin,cos,pi,hypot

R=Random(31)
r=R.uniform
ink='#102c39'
slate='#385162'
wash='#9fa8a2'
paper='#f6f1e6'
seal='#c44428'
xml=[]
emit=xml.append
def g(s=''): emit(f'<g {s}>')
def end(): emit('</g>')
def f(x): return str(round(x,1)).removesuffix('.0')
def pt(p): return ' '.join(map(f,p))
def pen(s,color=ink,size=1,fill=None):
    a=f' stroke="{color}" stroke-width="{f(size)}"' if color else ''
    b=f' fill="{fill}"' if fill else ''
    emit(f'<path d="{s}"{a}{b}/>')
def dye(s,c=ink): pen(s,None,0,c)
def dot(p,rx,ry=None,c=ink):
    emit(f'<ellipse cx="{f(p[0])}" cy="{f(p[1])}" rx="{f(rx)}" ry="{f(ry or rx)}" fill="{c}"/>')
def line(a,b,c=ink,w=1,sag=0):
    if sag:
        d=a[0]*.5+b[0]*.5,a[1]*.5+b[1]*.5+sag
        pen('M'+pt(a)+'Q'+pt(d)+' '+pt(b),c,w)
    else: pen('M'+pt(a)+'L'+pt(b),c,w)
def tie(x,y,w=8,h=10,t=0):
    g(f'transform="translate({f(x)} {f(y)}) rotate({f(t)})"')
    for j in range(0,int(h),3):
        line((-w/2,j),(w/2,j-1),ink,3.5)
        line((-w/2+1,j-.6),(w/2-2,j-1.6),wash,.8)
    end()
def cord(a,b,sag=3,w=1.4,groove=0):
    line(a,b,ink,w,sag)
    if groove:
        line((a[0]+groove,a[1]),(b[0]+groove,b[1]),slate,.9,sag)
def dish(s,col=paper,w=2):pen(s,ink,w,col)

emit('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 860" width="1040" height="860" stroke-linecap="round" stroke-linejoin="round" fill="none">')
emit('<defs><pattern id="sailgrain" x="0" y="0" width="73" height="77" patternUnits="userSpaceOnUse">')
for i in range(44):
    x,y=r(0,73),r(0,77)
    if i%3==0:line((x,y),(x+.4,y+r(2,10)),wash,r(.4,.9))
    else:dot((x,y),r(.3,1),.41,wash)
emit('</pattern></defs>')

# Lines to bow, shrouds, lifts and backstays visible in the negative space.
g('id="cordage"')
cord((325,51),(28,699),22,2.3)
cord((325,62),(76,695),39,1.7)
cord((325,62),(103,710),30,1.3)
cord((326,83),(293,726),16,1.2)
cord((337,67),(741,214),66,1.55)
cord((333,99),(773,696),110,1.7)
cord((325,65),(621,723),60,1.1)
cord((744,212),(568,717),30,2.5)
cord((744,212),(907,708),35,1.7)
cord((742,222),(953,653),26,1.2)
cord((740,200),(641,668),22,1.1)
cord((744,223),(381,603),57,1.4)
for x in (152,207,268,298):
    y=58+(325-x)*2.19
    tie(x,y,7,5,26)
# Masts are sparingly lit along the edge.
for x,y,x2,y2,w in [(322,22,390,764,13),(741,184,768,743,10)]:
    dye(f'M{x-3} {y}h6L{x2+w} {y2}h-{w*2}Z')
    line((x-1,y+4),(x2-w*.65,y2-20),wash,1.6)
    line((x+1,y+4),(x2-w*.31,y2-20),slate,1.9)
    for t in [.034,.074,.091,.18,.48,.79,.90,.94,.96]:
        tie(x+(x2-x)*t,y+(y2-y)*t,w*(.8+t),7)
    dot((x,y),4.8,5)
    line((x-12,y+30),(x+22,y+29),ink,4)
    dot((x-10,y+32),3,5)
end()

# Wind pennant.
g('id="pennant"')
dye('M320 25C292 32 277 0 246 12Q223 21 201 16Q219 22 246 18Q267 15 278 27C257 20 245 32 214 32C241 42 261 25 280 40Q300 58 321 46Z',seal)
pen('M315 27L316 46',paper,1.7)
pen('M316 31Q302 37 282 23',paper,1.2)
dye('M741 190Q712 176 703 188C689 192 680 184 664 188C692 189 696 202 713 195Q722 194 741 207Z',slate)
end()

# The batten stations define ruled cloth panels. Fine bowing on each seam
# marks the rolled edge, the pressure in the sail and its vertical stitching.
def mix(a,b,t):return (a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t)
def off(a,x,y):return a[0]+x,a[1]+y
def curve(a,b,c,t):
    return mix(mix(a,b,t),mix(b,c,t),t)
def sail(name,stations,s,foot,ax):
    g(f'id="{name}"')
    d='M'+pt(stations[0][0])+'L'+pt(stations[0][1])
    for i,(a,b) in enumerate(stations[1:]):
        d+='Q'+pt(off(mix(b,stations[i][1],.5),-5*s,0))+' '+pt(b)
    d+='L'+pt(stations[-1][0])
    for i in reversed(range(len(stations)-1)):
        d+='Q'+pt(off(mix(stations[i][0],stations[i+1][0],.45),-9*s,0))+' '+pt(stations[i][0])
    d+='Z'
    dish(d,paper,2.1*s)
    dye(d,'url(#sailgrain)')
    for i,((a,b),(c,e)) in enumerate(zip(stations,stations[1:])):
        mid1=off(mix(a,c,.5),-8*s,0)
        mid2=off(mix(b,e,.5),-4*s,0)
        pt1=lambda t:curve(a,mid1,c,t)
        pt2=lambda t:curve(b,mid2,e,t)
        # The narrow grey-blue counterprint lies to the lower side of each rib.
        p=off(mix(a,b,.79),0,6*s)
        dye(f'M{pt(a)}L{pt(b)}L{pt(pt2(.17))}Q{pt(p)} {pt(pt1(.065))}Z',wash)
        dye(f'M{pt(b)}Q{pt(mid2)} {pt(e)}L{pt(off(e,-13*s,2*s))}Q{pt(off(mid2,-5*s,0))} {pt(off(b,-2*s,3*s))}Z',wash)
        # Fine pencil-like stitching on the bias.
        n=10 if s>=.95 else 8
        for j in range(1,n):
            a1=mix(a,b,j/n)
            a2=mix(c,e,j/n)
            ctrl=off(mix(a1,a2,.5),-14*s,0)
            pen(f'M{pt(a1)}Q{pt(ctrl)} {pt(a2)}',wash,1.25*s)
            if j%2:pen(f'M{pt(off(a1,3,0))}Q{pt(off(ctrl,3,0))} {pt(off(a2,3,0))}',wash,.65*s)
        for j in range(18):
            t=(j+.25)/19
            start=pt2(t)
            k=r(.03,.067)+.105*(1-t)**3+.12*(t**3)
            to=mix(start,pt1(t),k)
            bend=off(mix(start,to,.5),-5,-4*t)
            pen(f'M{pt(start)}Q{pt(bend)} {pt(to)}',slate,r(.55,1.45)*s)
        for j in range(9):
            t=(j+.6)/11
            start=pt1(t)
            to=mix(start,pt2(t),r(.025,.063)+.068*(1-t))
            line(start,to,slate,r(.8,1.3)*s,-3*t)
        # Interrupted horizontal knife cuts catch the belly of the sail.
        for j in range(3):
            t=.92-.048*j
            line(mix(pt1(t),pt2(t),.12+j*.037),mix(pt1(t),pt2(t),.985),wash,r(.65,1.2)*s,-5*s)
        # Batten pocket.
        line(off(a,3*s,5*s),off(b,-3*s,5*s),slate,s,1.6)
    # Separate bamboo ribs with tapered tips and cord bindings.
    for i,(a,b) in enumerate(stations):
        A=mix(a,b,-.026);B=mix(a,b,1.035)
        thick=s*(6.8 if i in (0,len(stations)-1) else 3.6)
        line(A,B,ink,thick,1.8)
        line(off(A,0,-thick*.24),off(B,0,-thick*.24),wash,thick*.22,1.6)
        for t in (.01,.288,.771,.986):
            x,y=mix(a,b,t)
            line((x,y-3.7*s),(x+2*s,y+5*s),ink,1.9*s)
        if i%2==0:
            dot(off(b,3,-1),2.75*s,3*s)
            cord(off(b,0,3),off(b,8,16),6,1*s)
    # Mast line, lacing and running line crossing the battens.
    l0,l1=stations[0][0],stations[-1][0]
    lng=off(l0,ax*s,-ax*.38*s)
    base=off(l1,ax*s,0)
    line(lng,base,slate,3.2*s)
    line(off(lng,5,0),off(base,6,0),ink,1.15*s)
    for i,(l,rgt) in enumerate(stations):
        t=(l[1]-l0[1])/(l1[1]-l0[1])
        idx=mix(lng,base,t)
        ti=(idx[0]-l[0])/(rgt[0]-l[0])
        xy=mix(l,rgt,ti)
        line(off(xy,-6*s,-4*s),off(xy,7*s,6*s),ink,2.8*s)
        if i<len(stations)-1: pen('M'+pt(off(xy,-4,0))+'q-3 8 6 9',ink,s)
    # Sheet blocks are staggered along the leech.
    for i in range(3,len(stations)-1,2):
        v=(len(stations)-i)
        ptb=stations[i][1]
        ptc=stations[i+1][1]
        block=off(foot,v*9*s,-35*v*s)
        cord(ptb,block,8*s,1.65*s)
        cord(ptc,block,4*s,1.65*s)
        dot(block,3*s,6*s)
        cord(block,foot,12*s,2*s)
    cord(stations[-1][1],foot,11*s,2.2*s)
    end()
sail('mizzen',[((712,340),(842,222)),((714,378),(895,260)),((716,414),(930,314)),((718,452),(948,378)),((721,489),(954,443)),((723,527),(944,501)),((726,565),(917,555)),((727,606),(869,600))],.76,(958,639),43)
sail('main',[((265,231),(539,54)),((267,274),(612,106)),((270,322),(666,176)),((273,369),(696,255)),((278,414),(708,334)),((284,459),(704,408)),((291,505),(684,477)),((296,549),(652,543)),((302,594),(615,598)),((311,642),(563,646))],1,(734,695),82)
# Small jib.
dish('M55 640Q152 475 247 272Q211 494 236 666Q156 662 55 640',paper,2.3)
for i in range(1,12):
    fr=i/12
    x,y=curve((55,640),(152,475),(247,272),fr)
    ex,ey=curve((236,666),(211,494),(247,272),fr)
    line((x,y),(ex,ey),slate if i%3==0 else wash,2.5 if i%3==0 else 1,2.4)
for j in range(11):
    x1=curve((55,640),(156,655),(236,666),j/11)
    x2=curve((236,666),(211,494),(247,272),1-j/12)
    line(x1,x2,wash,.8,-11)
pen('M238 303Q205 529 228 666',ink,1.4)
cord((55,640),(30,686),2,2.4)
cord((236,666),(355,739),6,1.4)
cord((247,272),(320,55),5)
# Hoists and block on main yard.
cord((320,52),(266,235),-5,2.5)
cord((324,56),(451,107),7,2.5,4)
cord((323,72),(338,216),3,1.5)
cord((742,216),(835,230),4,1.6)
cord((744,214),(701,347),6,1.8)
cord((708,331),(860,693),4,1.2)
cord((655,540),(825,687),12,1.1)
cord((245,685),(311,642),9,1.3)
cord((328,15),(365,726),13,1.3)
cord((595,645),(490,715),13,1.8)
for x,y in [(356,165),(620,628),(553,640),(796,261)]:
    tie(x,y,14,10,-36 if y<400 else 0)
    dot((x+3,y+10),4,4)
# Forward gunwale and deck with baskets and a central cabin.
dye('M23 679L96 697Q472 759 888 663L964 631L915 701L773 749L241 772L96 725Z')
pen('M72 695Q470 777 907 660',wash,3)
for x,y,h in [(94,700,37),(144,713,19),(335,727,34),(357,735,31),(906,669,35),(931,660,62)]:
    line((x,y-h),(x+3,y+16),ink,9)
    tie(x,y-h+3,13,7)
for x,y in [(278,703),(316,714),(421,715)]:
    dish(f'M{x-23} {y}l4 27l39 4l4 -30Z',slate,4)
    for i in [5,11,19]:
        line((x-20,y+i),(x+21,y+i+3),wash,1.9)
    for i in range(5):line((x-17+8*i,y),(x-15+8*i,y+26),ink,2)
# Arched awning of reed matting with a strip of joined windows.
g('id="deckhouse"')
dye('M451 738L447 681Q448 642 492 633L694 619Q735 619 745 644L757 707Z')
dish('M441 685Q447 646 480 630L683 614Q728 614 744 640L746 659L489 678Z',wash,2.5)
for j in range(23):
    x=480+10*j;y=632-0.74*j
    pen(f'M{x} {f(y)} q-31 8 -34 49',slate,1.4)
    if j%4==0:pen(f'M{x} {f(y)} q-28 8 -31 49',ink,3.6)
for j in range(8):
    x=477-6*j+j*j*.32;y=638+5*j
    line((x,y),(724,y-19),paper if j%3==0 else ink,.9,-5)
dye('M437 679L723 656L747 660L751 666L437 687Z')
for j in range(7):
    x=486+j*34;y=688-j*2.7
    pen(f'M{x} {f(y)}v31',wash,4)
    for i in [5,13,21,28]:line((x+5,y+i),(x+31,y+i-2),wash,1.6)
    for i in [12,20,28]:line((x+i,y+3),(x+i,y+26),slate,2.4)
    line((x-2,y-4),(x+33,y-7),paper,1.1)
for j in [480,550,683,718]:
    line((j,661-(j-480)*.075),(j+6,725-(j-480)*.075),ink,6)
    line((j+2,680-(j-480)*.075),(j+6,725-(j-480)*.075),wash,1.5)
# Stern platform & shelter.
dye('M764 669Q798 610 877 630L908 660L825 685Z',slate)
for i in range(11):pen(f'M{772+i*10} 669q1 -27 18 -35',wash,1)
pen('M746 669L900 647M752 688L903 670',ink,5)
for i in range(7):
    x=758+i*23;line((x,665-i*3),(x+3,704-i*3),ink,6)
end()
# Standing boatman in a rain cape, wide rice-straw hat, setting a bamboo pole.
g('id="boatman" transform="translate(206 663) rotate(8)"')
dye('M-7 -38Q-3 -13 -26 -5L-31 30L-14 43L-13 56L-4 61L-8 25L7 26L17 58L32 58L25 50L19 17L28 15L10 -24L2 -33L5 -41Z')
dye('M-11 -49Q-7 -61 6 -52L6 -39L2 -32L-8 -31L-10 -38H-14Z')
dish('M-39 -45L-7 -62L30 -51Q0 -45 -39 -45',ink,2)
pen('M-29 -48L-6 -60L15 -53M-30 -46L10 -50',paper,1.2)
dye('M-9 -27L-23 -19L-33 -22L-36 -17L-24 -9L-4 -14Z')
dye('M-7 -26Q15 -29 19 -7L31 19L-19 19Z',slate)
for j in range(11):
    line((-6+j*2,-24),(-18+j*5,18+r(-3,3)),ink if j%2 else wash,r(1,2.5),3)
dye('M-8 -24L-23 0L-22 -4L-23 2L-18 8L-1 -12Z')
pen('M-19 0L-23 -2M-19 -17L-28 -19M-8 -33L-12 -26',wash,1.3)
end()
line((136,561),(235,752),ink,4.2)
line((138,562),(234,750),wash,1)
# A fishing pole at the stern.
line((821,690),(1021,474),ink,4)
line((828,680),(1021,474),wash,1.35)
for i in range(4):cord((998+i*4,501-i*4),(1002+i*4,527),3,1)
cord((1021,474),(952,650),7,1.2)
# Hull shell, rudder, rudder stock and carved wake-facing gunwales.
g('id="hull"')
dye('M947 648L995 634L963 782L958 837L913 836Z')
pen('M949 661L987 651L953 823L922 823',wash,2.5)
pen('M913 633L982 627L987 611L996 611L996 647L972 647',ink,7)
pen('M923 649L960 798M916 678L969 747',ink,6)
dye('M10 674C92 702 201 724 354 739C522 754 788 715 973 635Q947 747 837 828Q712 844 483 844L246 841C179 834 107 800 55 734Z')
pen('M13 672Q168 727 363 735C530 746 794 714 976 632L973 646C741 747 453 761 320 744Q130 723 18 686Z',ink,4,paper)
pen('M28 679Q168 728 356 739C510 752 795 713 972 639',ink,3)
pen('M40 700Q331 801 759 719L965 657',slate,4)
pen('M50 708Q420 834 964 661',wash,2.1)
pen('M57 715Q392 838 961 678M76 745Q331 865 939 709M100 765Q339 888 914 743M142 801Q331 891 885 779',slate,3.7)
for j in range(72):
    x=r(145,848);y=778+r(-8,54)-.000245*(x-410)**2
    if y<780-.000205*(x-490)**2:continue
    l=r(9,50);line((x,y),(x+l,y-(x-425)*.00052*l),slate,r(.8,1.7))
for x in range(145,931,43):
    cy=767-.00036*(x-394)**2
    line((x,cy-12),(x+3,cy),ink,6)
    dot((x+2,cy),1.9,1.7,wash)
for j in [117,176,270,336,515,728,880]:
    z=744-.00029*(j-392)**2
    cord((j,z-9),(j+4,z+24),0,4.3)
    cord((j,z-8),(j+3,z+24),0,1)
    line((j,z-3),(j+2,z+23),wash,1)
# Hand-painted oculus on the prow.
pen('M82 723Q107 717 135 745Q104 747 82 723Z',wash,1.4,paper)
dot((105,733),7,7)
dot((103,731),2,2,paper)
pen('M81 715Q103 713 125 726',wash,2.3)
pen('M8 668L31 696M944 639L979 630',ink,7)
end()
emit('</svg>')
(Path(__file__).resolve().parents[1]/'assets/junk.svg').write_text('\n'.join(xml))
