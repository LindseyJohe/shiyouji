from pathlib import Path
from random import Random
import re
a=Path("assets")
s=(a/"etched.svg").read_text()
# Paper masks at limb overlaps, the rest of the shell is modelled in engraved arcs.
s=s.replace('#102c39','#32352f').replace('#f6f1e6','#fff')
s=s.replace('fill="#c44428"', 'fill="#fff"')
s=s.replace('fill="#862c20"', 'fill="#636660"')
s=s.replace('stroke-width="1.8"','stroke-width="3.2"')
s=s.replace('<svg ', '<svg ').replace('<g id="shield">','<g id="shield">')
r=Random(16)
pen=[]
for side in [1,-1]:
 pen.append(f'<g transform="scale({side},1)" fill="none" stroke="#383b34" stroke-width="1.65">')
 for k in range(31):
  x=5+k*4
  pen.append(f'<path d="M{x} {137-k*.85-k*k*.023}q25 -7 {33-k*.16} -45"/>')
 for k in range(24):
  pen.append(f'<path d="M{5+k*1.6} {-122+3.4*k}q9 2 11 14"/>')
 pen.append('</g>')
 for k in range(410):
  u,v=r.uniform(0,1),r.uniform(-1,1)
  if u*u+v*v<.90:
   pen.append(f'<path d="M{u*side*199:.1f} {v*143:.1f}l{1.2*side} 1.3" stroke="#3c3b33" stroke-width="1.4"/>')
s=s.replace('</svg>',''.join(pen)+'</svg>')
(a/'crab-line.svg').write_text(s)
s=(a/"junk.svg").read_text()
for old,new in [('#102c39','#3a3935'),('#385162','#62635c'),('#9fa8a2','#bab9b0'),('#f6f1e6','#fff'),('#c44428','#5a5245')]:
 s=s.replace(old,new)
(a/'junk-line.svg').write_text(s)
