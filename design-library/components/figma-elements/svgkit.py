import math
from xml.sax.saxutils import escape

W='#FFFFFF'; O='#0B0E11'; OR='#F75440'; SL='#334155'; N1='#F6F6F7'; N2='#F8F9FA'
HL='#E5E7EB'; MUT='#64748B'; MUT2='#94A3B8'; CO='#1D4ED8'; GR='#25774F'; RD='#D0312D'
DHL='#23282E'  # hairline on obsidian (solid, ~ white 12%)
DM_ON_DARK='#A7AFB9'

IT='Inter Tight'; DM='DM Sans'; PM='IBM Plex Mono'; JM='JetBrains Mono'

LOGO='M-45.33 -146.16 L-44.22 -128.04 L-18.12 -105.21 L-0.05 -48.90 L46.61 -129.29 L46.57 -145.02ZM71.30 -135.40 L59.27 -121.80 L61.58 -87.20 L34.54 -34.61 L124.37 -58.46 L135.47 -69.61ZM146.16 -45.33 L128.04 -44.22 L105.21 -18.12 L48.90 -0.05 L129.29 46.61 L145.02 46.57ZM135.40 71.30 L121.80 59.27 L87.20 61.58 L34.61 34.54 L58.46 124.37 L69.61 135.47ZM45.33 146.16 L44.22 128.04 L18.12 105.21 L0.05 48.90 L-46.61 129.29 L-46.57 145.02ZM-71.30 135.40 L-59.27 121.80 L-61.58 87.20 L-34.54 34.61 L-124.37 58.46 L-135.47 69.61ZM-146.16 45.33 L-128.04 44.22 L-105.21 18.12 L-48.90 0.05 L-129.29 -46.61 L-145.02 -46.57ZM-135.40 -71.30 L-121.80 -59.27 L-87.20 -61.58 L-34.61 -34.54 L-58.46 -124.37 L-69.61 -135.47Z'
# verify full logo from source
import re
src=open('/workspace/design/stamped/brand-book/build_brand_book.mjs').read()
LOGO=re.search(r"const LOGO_PATH = '([^']+)'",src).group(1)

def f(v):
    if isinstance(v,float):
        s=('%.2f'%v).rstrip('0').rstrip('.')
        return s if s not in ('-0','') else '0'
    return str(v)

class SVG:
    def __init__(s,w,h,name,bg=W):
        s.w=w; s.h=h; s.name=name; s.parts=[]; s.stack=[]
        s.parts.append(f'<rect id="{name}-Background" x="0" y="0" width="{w}" height="{h}" fill="{bg}"/>')
    def add(s,x): s.parts.append(x)
    def g(s,id):
        s.parts.append(f'<g id="{id}">'); s.stack.append(id); return s
    def end(s,n=1):
        for _ in range(n):
            s.stack.pop(); s.parts.append('</g>')
    def rect(s,x,y,w,h,fill=None,stroke=None,sw=1,rx=0,id=None,dash=None):
        a=[f'<rect']
        if id: a.append(f' id="{id}"')
        a.append(f' x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}"')
        if rx: a.append(f' rx="{f(rx)}"')
        a.append(f' fill="{fill if fill else "none"}"')
        if stroke: a.append(f' stroke="{stroke}" stroke-width="{f(sw)}"')
        if dash: a.append(f' stroke-dasharray="{dash}"')
        a.append('/>'); s.add(''.join(a))
    def line(s,x1,y1,x2,y2,stroke=HL,sw=1,id=None,dash=None):
        a=['<line']
        if id: a.append(f' id="{id}"')
        a.append(f' x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{stroke}" stroke-width="{f(sw)}"')
        if dash: a.append(f' stroke-dasharray="{dash}"')
        a.append('/>'); s.add(''.join(a))
    def circle(s,cx,cy,r,fill=None,stroke=None,sw=1,id=None):
        a=['<circle']
        if id: a.append(f' id="{id}"')
        a.append(f' cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{fill if fill else "none"}"')
        if stroke: a.append(f' stroke="{stroke}" stroke-width="{f(sw)}"')
        a.append('/>'); s.add(''.join(a))
    def path(s,d,fill=None,stroke=None,sw=1,id=None,dash=None,cap=None,transform=None):
        a=['<path']
        if id: a.append(f' id="{id}"')
        a.append(f' d="{d}" fill="{fill if fill else "none"}"')
        if stroke: a.append(f' stroke="{stroke}" stroke-width="{f(sw)}"')
        if dash: a.append(f' stroke-dasharray="{dash}"')
        if cap: a.append(f' stroke-linecap="{cap}" stroke-linejoin="round"')
        if transform: a.append(f' transform="{transform}"')
        a.append('/>'); s.add(''.join(a))
    def poly(s,pts,fill=None,stroke=None,sw=1,id=None):
        d='M '+' L '.join(f'{f(x)} {f(y)}' for x,y in pts)+' Z'
        s.path(d,fill,stroke,sw,id)
    def text(s,x,y,t,size=14,font=DM,weight=400,fill=O,ls=None,anchor=None,id=None,upper=False):
        if upper: t=t.upper()
        a=['<text']
        if id: a.append(f' id="{id}"')
        a.append(f' x="{f(x)}" y="{f(y)}" font-family="{font}" font-weight="{weight}" font-size="{f(size)}" fill="{fill}"')
        if ls is not None: a.append(f' letter-spacing="{f(ls)}"')
        if anchor: a.append(f' text-anchor="{anchor}"')
        if '  ' in t: a.append(' xml:space="preserve"')
        a.append(f'>{escape(t)}</text>'); s.add(''.join(a))
    def tlines(s,x,y,lines,size=14,lh=1.5,font=DM,weight=400,fill=O,ls=None,id=None):
        for i,l in enumerate(lines):
            s.text(x,y+i*size*lh,l,size,font,weight,fill,ls,id=(f'{id}-{i+1}' if id else None))
    def out(s):
        assert not s.stack, s.stack
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}" id="{s.name}">\n'
                + '\n'.join(s.parts) + '\n</svg>\n')

def logo(s,x,y,size,fill=OR,id='Stamp-Mark'):
    k=size/320
    s.path(LOGO,fill=fill,id=id,transform=f'translate({f(x+size/2)} {f(y+size/2)}) scale({k:.5f})')

def lockup(s,x,y,size=26,mark=OR,word=O,id='Lockup-Stamped'):
    s.g(id); logo(s,x,y,size,mark,'Stamp-Mark')
    s.text(x+size+size*0.42, y+size*0.76, 'Stamped', size*0.86, IT, 600, word, ls=-size*0.02, id='Wordmark')
    s.end()

def kicker(s,x,y,t,fill=OR,size=12,id=None):
    s.text(x,y,t,size,PM,500,fill,ls=size*0.14,id=id,upper=True)

def mono(s,x,y,t,size=11,fill=MUT,ls=None,anchor=None,weight=400,id=None,font=PM):
    s.text(x,y,t,size,font,weight,fill,ls=size*0.1 if ls is None else ls,anchor=anchor,id=id,upper=True)

def cross(s,cx,cy,r=6,color=MUT2,sw=1,id=None):
    s.g(id or 'Registration-Crosshair')
    s.line(cx-r,cy,cx+r,cy,color,sw); s.line(cx,cy-r,cx,cy+r,color,sw)
    s.end()

def arcs(s,cx,cy,R,color,phase=0.0,spread=0.0,id='Swiss-Cadence-Arcs',scale=1.0,keep=None):
    """Concentric segmented arcs. phase rotates all rings; spread staggers per ring (motion frames)."""
    s.g(id)
    rings=[(0.30,0.030,[(0,70),(95,150),(170,250),(275,340)]),
           (0.42,0.055,[(10,120),(150,210),(240,330)]),
           (0.56,0.040,[(0,40),(60,170),(200,260),(285,350)]),
           (0.70,0.080,[(20,150),(175,240),(265,355)]),
           (0.86,0.050,[(0,90),(110,200),(225,300)]),
           (1.00,0.095,[(15,130),(160,250),(275,345)])]
    for i,(rr,sw,segs) in enumerate(rings):
        r=R*rr; w=max(1.5,R*sw)
        rot=phase + spread*(i-2.5)*(1 if i%2==0 else -1.3)
        s.g(f'Arc-Ring-{i+1}')
        for j,(a0,a1) in enumerate(segs):
            if keep:
                lo,hi=keep
                a0=max(a0,lo); a1=min(a1,hi)
                if a1-a0 < 8: continue
            A0=math.radians(a0+rot); A1=math.radians(a1+rot)
            x0=cx+r*math.cos(A0); y0=cy+r*math.sin(A0)
            x1=cx+r*math.cos(A1); y1=cy+r*math.sin(A1)
            large=1 if (a1-a0)>180 else 0
            s.path(f'M {f(x0)} {f(y0)} A {f(r)} {f(r)} 0 {large} 1 {f(x1)} {f(y1)}',stroke=color,sw=w,id=f'Segment-{j+1}')
        s.end()
    s.end()

def status_dot(s,cx,cy,color,id='Status-Dot',r=3):
    s.g(id)
    s.circle(cx,cy,r+2.5,fill=N1,stroke=HL,sw=1,id='Recess')
    s.circle(cx,cy,r,fill=color,id='Dot')
    s.end()

def pill(s,x,y,label,color,id='Pill',h=24,size=11,font=PM,dot=True,bg=W):
    pad=10
    cw=size*0.62*len(label)+size*0.1*len(label)
    w=pad*2+cw+(14 if dot else 0)
    s.g(id)
    s.rect(x,y,w,h,fill=bg,stroke=color,sw=1,rx=h/2,id='Pill-Outline')
    tx=x+pad
    if dot:
        s.circle(x+pad+3,y+h/2,3,fill=color,id='Pill-Dot'); tx+=14
    s.text(tx,y+h/2+size*0.36,label.upper(),size,font,500,color,ls=size*0.08,id='Pill-Label')
    s.end()
    return w

def button(s,x,y,label,kind='primary',id='Button',h=40,size=14,w=None):
    tw=len(label)*size*0.54
    w=w or tw+40
    s.g(id)
    if kind=='primary':
        s.rect(x,y,w,h,fill=OR,rx=3,id='Button-Fill'); col=W
    elif kind=='secondary':
        s.rect(x,y,w,h,fill=W,stroke=HL,sw=1,rx=3,id='Button-Outline'); col=O
    elif kind=='ghost':
        col=SL
    elif kind=='dark':
        s.rect(x,y,w,h,fill=O,rx=3,id='Button-Fill'); col=W
    elif kind=='danger':
        s.rect(x,y,w,h,fill=W,stroke=RD,sw=1,rx=3,id='Button-Outline'); col=RD
    elif kind=='white':
        s.rect(x,y,w,h,fill=W,rx=3,id='Button-Fill'); col=O
    s.text(x+w/2,y+h/2+size*0.36,label,size,DM,600 if kind in('primary','dark','white') else 500,col,anchor='middle',id='Button-Label')
    s.end()
    return w

C30 = math.cos(math.radians(30)); S30 = 0.5
def iso_line(s, ox, oy, k=1.0, id='Isometric-Line-Diagram', constraint_index=None):
    """Simple clay-grey isometric machine row on white floor, dashed zones, thin flow arrows."""
    def P(x, y, z=0):
        return (ox + (x - y) * C30 * k, oy + (x + y) * S30 * k - z * k)
    def box(x, y, w, d, h, name):
        top = [P(x, y, h), P(x+w, y, h), P(x+w, y+d, h), P(x, y+d, h)]
        left = [P(x, y+d, h), P(x+w, y+d, h), P(x+w, y+d, 0), P(x, y+d, 0)]
        right = [P(x+w, y, h), P(x+w, y+d, h), P(x+w, y+d, 0), P(x+w, y, 0)]
        s.g(name)
        s.poly(left, '#D5D7D8', '#B9BCBE', 0.8, 'Face-Front')
        s.poly(right, '#C3C5C6', '#B9BCBE', 0.8, 'Face-Side')
        s.poly(top, '#ECEDEE', '#B9BCBE', 0.8, 'Face-Top')
        s.end()
    s.g(id)
    L = 420
    floor = [P(-10, -30), P(L, -30), P(L, 70), P(-10, 70)]
    s.poly(floor, '#FBFBFB', '#D1D5DB', 1, 'Floor-Slab')
    # dashed process zones
    s.g('Dashed-Process-Zones')
    for i,(a,b) in enumerate([(0, 130), (150, 280), (300, 410)]):
        z = [P(a, -18), P(b, -18), P(b, 58), P(a, 58)]
        d = 'M ' + ' L '.join(f'{f(px)} {f(py)}' for px, py in z) + ' Z'
        s.path(d, stroke='#C4C8CC', sw=1, dash='4 4', id=f'Zone-{i+1}')
    s.end()
    machines = [(8, 44, 60), (70, 36, 40), (124, 40, 76), (184, 44, 50), (246, 36, 64), (304, 42, 46), (362, 40, 56)]
    for i,(mx, mw, mh) in enumerate(machines):
        box(mx, 0, mw, 36, mh, f'Machine-{i+1}')
    # flow arrows along front
    s.g('Flow-Arrows')
    for i in range(6):
        x0 = machines[i][0] + machines[i][1] + 4
        x1 = machines[i+1][0] - 4
        a = P(x0, 52); b = P(x1, 52)
        s.line(a[0], a[1], b[0], b[1], GR, 1.4, id=f'Flow-{i+1}')
        s.poly([(b[0], b[1]), (b[0]-6, b[1]-2), (b[0]-4, b[1]+4)], GR, None, 1, f'Flow-Head-{i+1}')
    s.end()
    if constraint_index is not None:
        mx, mw, mh = machines[constraint_index]
        c = P(mx + mw/2, 18, mh)
        s.g('Constraint-Marker')
        s.circle(c[0], c[1]-22, 5, fill=CO, id='Constraint-Dot')
        s.line(c[0], c[1]-17, c[0], c[1]-2, CO, 1, id='Constraint-Leader')
        s.end()
        s.end()
        return c
    s.end()
    return None

def photo_slot(s, x, y, w, h, label, file, dark=True, id='Photo-Slot', center=True, tag=True):
    s.g(id)
    bg = '#14181D' if dark else N1
    ln = '#2A3038' if dark else '#D1D5DB'
    ink = '#C3CAD3' if dark else SL
    sub = '#7C8694' if dark else MUT
    s.rect(x, y, w, h, fill=bg, stroke=ln, id='Slot-Surface')
    s.g('Slot-Corner-Marks')
    L = 10
    for (cx, cy, sx, sy) in [(x, y, 1, 1), (x+w, y, -1, 1), (x, y+h, 1, -1), (x+w, y+h, -1, -1)]:
        s.line(cx + sx*6, cy + sy*6, cx + sx*(6+L), cy + sy*6, sub, 1)
        s.line(cx + sx*6, cy + sy*6, cx + sx*6, cy + sy*(6+L), sub, 1)
    s.end()
    cx = x + w/2; cy = y + h/2
    if not center:
        if tag: mono(s, x+14, y+h-14, 'PHOTO  /  '+file, 9, sub, ls=0.6)
        s.end()
        return
    s.g('Slot-Image-Glyph')
    s.rect(cx-14, cy-34, 28, 22, stroke=sub, sw=1.2, rx=1, id='Glyph-Frame')
    s.path(f'M {f(cx-10)} {f(cy-16)} L {f(cx-3)} {f(cy-25)} L {f(cx+2)} {f(cy-20)} L {f(cx+6)} {f(cy-24)} L {f(cx+10)} {f(cy-16)}', stroke=sub, sw=1.2, id='Glyph-Ridge')
    s.circle(cx+6, cy-28, 2, fill=sub, id='Glyph-Sun')
    s.end()
    s.text(cx, cy+8, label, 13, DM, 500, ink, anchor='middle', id='Slot-Label')
    mono(s, cx, cy+28, file, 9.5, sub, anchor='middle', ls=0.6)
    s.end()
