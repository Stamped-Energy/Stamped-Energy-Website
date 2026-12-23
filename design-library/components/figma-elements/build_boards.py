import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from svgkit import *
OUT = os.path.dirname(os.path.abspath(__file__))
M = 72  # margin

def board_header(s, idx, title, right, y=64, dark=False):
    ink = W if dark else O
    rule = DHL if dark else HL
    s.g(f'Board-Header-{idx}')
    mono(s, M, y, idx, 12, OR, id='Board-Index')
    s.text(M+150, y+1, title, 22, IT, 600, ink, ls=-0.4, id='Board-Title')
    mono(s, s.w-M, y, right, 11, DM_ON_DARK if dark else MUT, anchor='end', id='Board-Meta')
    s.line(M, y+22, s.w-M, y+22, rule, 1, id='Header-Rule')
    s.end()

def footer(s, label, dark=False):
    y = s.h-34
    s.g('Board-Footer')
    s.line(M, y-20, s.w-M, y-20, DHL if dark else HL, 1)
    mono(s, M, y, 'STAMPED BRAND SYSTEM  /  EDITABLE FIGMA ELEMENT BOARD', 10, DM_ON_DARK if dark else MUT)
    mono(s, s.w-M, y, label, 10, DM_ON_DARK if dark else MUT, anchor='end')
    s.end()

def save(s, fn):
    open(os.path.join(OUT, fn), 'w').write(s.out())
    print('wrote', fn)

# ---------------------------------------------------------------- 01
def b01():
    s = SVG(1600, 1050, 'Board-01-Brand-Cover-and-POV')
    # cover
    s.g('Cover-Obsidian-Header')
    s.rect(0, 0, 1600, 470, fill=O, id='Cover-Background')
    s.g('Cover-Top-Bar')
    lockup(s, M, 40, 26, OR, W)
    mono(s, 1600-M, 58, 'OFFICIAL BRAND BOOK  /  DECEMBER 2026', 11, DM_ON_DARK, anchor='end')
    s.line(M, 86, 1600-M, 86, DHL)
    s.end()
    s.g('Cover-Title-Block')
    kicker(s, M, 160, 'STAMPED.WORK  /  BRAND AND VISUAL SYSTEM', OR, 12)
    s.text(M-4, 300, 'Stamped', 132, IT, 600, W, ls=-5.4, id='Cover-Wordmark-Display')
    s.text(M, 366, 'AI for plant operations.', 32, IT, 500, '#D6DBE1', ls=-0.6, id='Cover-Category-Line')
    s.end()
    s.g('Cover-Direction-Note')
    s.line(1080, 140, 1080, 356, DHL)
    mono(s, 1112, 160, 'FOUNDATION DIRECTION', 11, MUT2)
    s.tlines(1112, 194, ['Architectural industrial authority', 'paired with calm operational proof.', 'Built to anchor every Stamped web', 'page, product screen, launch film,', 'investor deck and print publication.'], 16, 1.55, DM, 400, '#D6DBE1')
    s.g('Cover-Palette-Chips')
    for i, c in enumerate([O, W, OR, SL]):
        s.rect(1112+i*44, 330, 34, 8, fill=c, stroke='#3A414A' if c == O else None, id=f'Chip-{i+1}')
    s.end(); s.end()
    s.g('Cover-Chapter-Index')
    s.line(M, 392, 1600-M, 392, DHL)
    ch = ['Point of View', 'Colour System', 'Typography', 'Visual Devices', 'Motif Restraint', 'Web and Hero', 'Product Bridge', 'Video and Motion', 'Applications']
    cw = (1600-2*M)/9
    for i, c in enumerate(ch):
        x = M+i*cw
        mono(s, x, 418, f'CH. {i+1:02d}', 10, OR)
        s.text(x, 440, c, 13, DM, 500, '#D6DBE1')
    s.end()
    s.end()

    # chapter 01
    s.g('Chapter-01-Brand-Point-of-View')
    s.g('Chapter-01-Header')
    kicker(s, M, 528, 'CHAPTER 01  /  BRAND POINT OF VIEW')
    s.text(M-1, 578, 'Calibrated plant physics. Calm industrial authority.', 38, IT, 600, O, ls=-1.2, id='Chapter-01-Title')
    s.tlines(1600-M, 550, ['Every design choice must earn trust on a real factory floor:', 'clear hierarchy, real physical material, zero decorative noise.'], 14, 1.5, DM, 400, SL, id='Chapter-01-Sub')
    # right align sub
    s.parts[-1] = s.parts[-1].replace('<text ', '<text text-anchor="end" ', 1)
    s.parts[-2] = s.parts[-2].replace('<text ', '<text text-anchor="end" ', 1)
    s.line(M, 604, 1600-M, 604, HL)
    s.end()

    s.g('Chapter-01-Public-Line')
    s.tlines(M, 652, ['Stamped finds what could run better in your plant, recommends', 'improvements and tests them before the line changes.'], 22, 1.4, IT, 500, O, ls=-0.3)
    s.end()

    s.g('Authoritative-Copy-Anchors')
    s.rect(880, 624, 648, 150, fill=N1, id='Anchors-Panel')
    mono(s, 904, 652, 'AUTHORITATIVE COPY ANCHORS', 10, MUT)
    rows = [('PRIMARY H1', 'Turn plant data into action.', IT, 17),
            ('CATEGORY', 'AI for plant operations.', IT, 17),
            ('PROOF LINE', "The AI proposes. Your plant's own physics decides.", DM, 14)]
    for i, (k, v, fnt, sz) in enumerate(rows):
        y = 682 + i*30
        mono(s, 904, y, k, 10, OR)
        s.text(1010, y+1, v, sz, fnt, 500, O, ls=-0.2)
    s.text(1010, 762, 'Your team approves each change.', 14, DM, 500, O)
    s.end()

    # is / is not table
    s.g('Chapter-01-Is-Is-Not-Table')
    top = 812
    cols = [M, 360, 944]
    mono(s, cols[0], top+18, 'PRINCIPLE', 10, MUT)
    mono(s, cols[1], top+18, 'STAMPED IS', 10, GR)
    mono(s, cols[2], top+18, 'STAMPED IS NOT', 10, RD)
    s.line(M, top+32, 1600-M, top+32, O, 1)
    data = [('Architectural documentary', 'Real clerestory halls, machined steel, daylight concrete, natural shadow pockets.', 'Generic SaaS gradients, purple glows, stock hard-hat portraits, glassmorphism.'),
            ('Calibrated physics', '1px hairlines, tabular mono telemetry, strict 7 Dec operational semantics.', 'Sci-fi neon HUDs, glowing holographic wireframes, arbitrary dashboard rainbows.'),
            ('Human-approved action', 'Spacious proof cards, explicit trial boundaries, calm mechanical motion.', 'Black-box autonomy hype, cluttered hero walls of text, bouncy spring toys.')]
    for i, (a, b, c) in enumerate(data):
        y = top+32 + i*62
        s.g(f'Row-{i+1}-{a.replace(" ", "-")}')
        s.text(cols[0], y+38, a, 16, IT, 600, O, ls=-0.2)
        s.text(cols[1], y+38, b, 14, DM, 400, SL)
        s.text(cols[2], y+38, c, 14, DM, 400, SL)
        s.line(M, y+62, 1600-M, y+62, HL)
        s.end()
    s.end()
    s.end()
    save(s, '01-brand-cover-and-pov.svg')

b01()

# ---------------------------------------------------------------- 02
def b02():
    s = SVG(1600, 950, 'Board-02-Colour-System-Swatches')
    board_header(s, '02  /  COLOUR', 'Colour system: pure white ground, obsidian depth, signal orange conviction', 'CHAPTER 02')
    s.g('Colour-Intro')
    s.text(M, 128, 'Light surfaces are pure white. Obsidian carries depth. Orange is rare and always carries pure white.', 16, DM, 400, SL)
    s.end()

    s.g('Swatch-Cards-Core')
    sw = [
        ('White', '#FFFFFF', 'Pure White', 'Primary light ground: pages, decks, product canvas', W, O, HL),
        ('Obsidian', '#0B0E11', 'Obsidian', 'Depth: covers, film frames, dark bands, monograph covers', O, W, None),
        ('Signal-Orange', '#F75440', 'Stamped Signal Orange', 'Conviction: primary CTA, Approve, rare poster bands', OR, W, None),
        ('Slate', '#334155', 'Brushed Slate', 'Secondary ink, modelled and simulated state', SL, W, None),
        ('Neutral-Card', '#F6F6F7', 'Cool Neutral', 'Only where a card needs separation from white', N1, O, HL),
        ('Hairline', '#E5E7EB', 'Hairline', '1px borders, rules, calibrated grid lines', HL, O, None),
    ]
    gap = 20; cwd = (1600-2*M-5*gap)/6
    for i,(k,hexv,name,role,bg,ink,stroke) in enumerate(sw):
        x = M + i*(cwd+gap); y = 156
        s.g(f'Swatch-{k}')
        s.rect(x, y, cwd, 150, fill=bg, stroke=stroke, id='Swatch-Colour')
        mono(s, x+14, y+28, f'{i+1:02d}', 10, ink)
        s.rect(x, y+150, cwd, 126, fill=W, stroke=HL, id='Swatch-Label-Plate')
        s.text(x+14, y+178, name, 15, IT, 600, O, ls=-0.2)
        s.text(x+14, y+200, hexv, 13, PM, 500, SL, id='Swatch-Hex')
        # wrap role
        words = role.split(' '); lines=[]; cur=''
        for wd in words:
            if len(cur)+len(wd)+1 > 26: lines.append(cur); cur=wd
            else: cur = (cur+' '+wd).strip()
        lines.append(cur)
        s.tlines(x+14, y+222, lines, 11.5, 1.38, DM, 400, MUT)
        s.end()
    s.end()

    # orange rule
    s.g('Orange-Contrast-Rule')
    y0 = 482
    kicker(s, M, y0, 'NON-NEGOTIABLE ORANGE CONTRAST RULE')
    s.text(M, y0+36, 'On Signal Orange, only pure white.', 28, IT, 600, O, ls=-0.7)
    s.tlines(M, y0+70, ['Type and graphics on #F75440 are always #FFFFFF.', 'Button labels 14px weight 600 or larger.', 'Full-bleed orange bands at most once per page.'], 14, 1.55, DM, 400, SL)
    # DO card
    dx = 640; dw = 430
    s.g('Rule-DO-White-On-Orange')
    s.rect(dx, y0-6, dw, 190, fill=OR, id='DO-Orange-Surface')
    mono(s, dx+24, y0+22, 'DO  /  PURE WHITE ONLY', 11, W)
    s.text(dx+24, y0+84, 'Turn plant data', 34, IT, 600, W, ls=-1.1)
    s.text(dx+24, y0+128, 'into action.', 34, IT, 600, W, ls=-1.1)
    mono(s, dx+24, y0+166, '#FFFFFF ON #F75440', 10, W)
    s.end()
    nx = dx+dw+20; nw = 1600-M-nx
    s.g('Rule-DONT-Dark-On-Orange')
    s.rect(nx, y0-6, nw, 190, fill=OR, id='DONT-Orange-Surface')
    mono(s, nx+24, y0+22, "DON'T  /  BANNED", 11, W)
    s.text(nx+24, y0+84, 'Black ink', 34, IT, 600, O, ls=-1.1)
    s.text(nx+24, y0+128, 'on orange.', 34, IT, 600, O, ls=-1.1)
    s.line(nx+22, y0+74, nx+250, y0+126, W, 3, id='Ban-Strike')
    mono(s, nx+24, y0+166, 'NEVER USE DARK INK', 10, W)
    s.end()
    s.end()

    # semantics
    s.g('Operational-Semantics-7-Dec')
    y1 = 716
    s.line(M, y1-24, 1600-M, y1-24, HL)
    kicker(s, M, y1, '7 DEC PRODUCT UI OPERATIONAL SEMANTICS')
    mono(s, 1600-M, y1, 'ZERO AMBER OR YELLOW', 11, RD, anchor='end')
    sem = [('Constraint', CO, 'Cobalt Constraint', '#1D4ED8', 'Active line bottleneck or constraint'),
           ('Improved', GR, 'Verified Improved', '#25774F', 'Proved outcome after plant check'),
           ('Fault', RD, 'Fault / Hard Stop', '#D0312D', 'Safety refusal, alarm or stop'),
           ('Modelled', SL, 'Modelled Slate', '#334155', 'Simulated state, #F1F5F9 tint'),
           ('Proposed', OR, 'Proposed / Waiting', '#F75440', 'Waiting on human approval')]
    gap=20; cwd=(1600-2*M-4*gap)/5
    for i,(k,c,name,hexv,role) in enumerate(sem):
        x=M+i*(cwd+gap); y=y1+20
        s.g(f'Semantic-{k}')
        s.rect(x, y, cwd, 128, fill=W, stroke=HL, id='Semantic-Card')
        s.rect(x, y, cwd, 6, fill=c, id='Semantic-Bar')
        status_dot(s, x+24, y+38, c, 'Status-Dot')
        s.text(x+40, y+43, name, 15, IT, 600, O, ls=-0.2)
        s.text(x+18, y+76, hexv, 13, PM, 500, SL)
        s.text(x+18, y+104, role, 12, DM, 400, MUT)
        s.end()
    s.end()
    footer(s, 'BOARD 02 / 07   PAGE 02 STYLE TILES AND FOUNDATIONS')
    save(s, '02-colour-system-swatches.svg')

b02()

# ---------------------------------------------------------------- 03
def b03():
    s = SVG(1600, 1050, 'Board-03-Typography-and-Mono-System')
    board_header(s, '03  /  TYPE', 'Typography: Inter Tight display, DM Sans text, IBM Plex Mono telemetry', 'CHAPTER 03')
    s.g('Type-System-Summary')
    summ = [('DISPLAY', 'Inter Tight', '500 Medium / 600 Semibold', 'Headlines, posters, covers'),
            ('BODY AND UI', 'DM Sans', '400 Regular / 500 Medium', 'Body copy and all product UI text'),
            ('TELEMETRY AND CODE', 'IBM Plex Mono', '400 Regular / 500 Medium', 'Readings, indices, timestamps, labels')]
    cw = (1600-2*M)/3
    for i,(k,fam,wt,role) in enumerate(summ):
        x = M+i*cw
        s.g(f'System-{fam.replace(" ","-")}')
        if i: s.line(x-24, 108, x-24, 176, HL)
        mono(s, x, 118, k, 10, OR)
        s.text(x, 150, fam, 26, IT, 600, O, ls=-0.5)
        s.text(x, 172, wt+'   /   '+role, 12.5, DM, 400, MUT)
        s.end()
    s.line(M, 196, 1600-M, 196, HL)
    s.end()

    # display comparison
    s.g('Display-Comparison')
    colw = (1600-2*M-32)/2
    specs = [('Display-Lead-Inter-Tight', M, IT, 'DISPLAY LEAD', 'Inter Tight', 'RECOMMENDED', GR,
              'Tight apertures and a narrow stance hold authority at hero scale.'),
             ('Display-Comparison-DM-Sans', M+colw+32, DM, 'BODY AND UI FAMILY AT DISPLAY SIZE', 'DM Sans', 'COMPARISON', MUT,
              'Wider and softer at display size. Kept for body copy and product UI.')]
    for gid,x,fnt,role,fam,tag,tagc,note in specs:
        y=220
        s.g(gid)
        s.rect(x, y, colw, 330, fill=W, stroke=HL, id='Specimen-Frame')
        mono(s, x+28, y+32, role, 10, MUT)
        s.text(x+colw-28, y+32, tag, 10, PM, 500, tagc, ls=1.0, anchor='end')
        s.text(x+28, y+70, fam+'  500 / 600', 18, fnt, 500, O, ls=-0.2)
        s.line(x+28, y+88, x+colw-28, y+88, HL)
        s.text(x+26, y+148, 'Turn plant data', 58, fnt, 600, O, ls=-2.1, id='Specimen-600-Line-1')
        s.text(x+26, y+224, 'into action.', 58, fnt, 600, O, ls=-2.1, id='Specimen-600-Line-2')
        s.text(x+28, y+270, 'Calibrated plant physics. Calm industrial authority.', 22, fnt, 500, SL, ls=-0.4, id='Specimen-500')
        s.text(x+28, y+304, note, 13, DM, 400, MUT)
        s.end()
    s.end()

    # body specimen
    s.g('Body-Specimen-DM-Sans')
    y=578
    s.rect(M, y, 560, 390, fill=N2, id='Body-Panel')
    mono(s, M+28, y+34, 'BODY AND PRODUCT UI  /  DM SANS 400 AND 500', 10, OR)
    s.text(M+28, y+76, 'Aa Bb Cc 0123456789', 34, DM, 500, O, ls=-0.4)
    s.tlines(M+28, y+118, ['Stamped finds what could run better in your plant,', 'recommends improvements and tests them before', 'the line changes.'], 17, 1.5, DM, 400, O)
    s.line(M+28, y+190, M+532, y+190, HL)
    s.tlines(M+28, y+220, ['Medium 500 carries labels, table headers, tabs and', 'secondary buttons. Regular 400 carries paragraphs.'], 14, 1.5, DM, 500, SL)
    s.line(M+28, y+272, M+532, y+272, HL)
    mono(s, M+28, y+300, 'SCALE RULES', 10, MUT)
    rules = [('HERO 600', '-0.036em  /  1.00 LH'), ('HEAD 500', '-0.025em  /  1.10 LH'), ('BODY 400', '-0.010em  /  1.50 LH'), ('LABEL MONO', '+0.120em  /  UPPERCASE')]
    for i,(a,b) in enumerate(rules):
        yy = y+326+i*17
        s.text(M+28, yy, a, 11, PM, 500, SL)
        s.text(M+140, yy, b, 11, PM, 400, MUT)
    s.end()

    # mono comparison
    s.g('Mono-Comparison')
    x=M+560+32; w=1600-M-x; y=578
    mono_specs = [('Mono-Primary-IBM-Plex-Mono', PM, 'PRIMARY TELEMETRY MONO', 'IBM Plex Mono', 'ADOPTED', GR, y, 186),
                  ('Mono-Secondary-JetBrains-Mono', JM, 'SECONDARY COMPARISON', 'JetBrains Mono', 'ALTERNATE', MUT, y+204, 186)]
    for gid,fnt,role,fam,tag,tagc,yy,hh in mono_specs:
        s.g(gid)
        dark = fnt == PM
        s.rect(x, yy, w, hh, fill=O if dark else W, stroke=None if dark else HL, id='Mono-Specimen-Surface')
        ink = W if dark else O; sub = DM_ON_DARK if dark else SL; lab = MUT2 if dark else MUT
        mono(s, x+28, yy+30, role, 10, OR if dark else MUT)
        s.text(x+w-28, yy+30, tag, 10, PM, 500, tagc if not dark else '#7FD1A6', ls=1.0, anchor='end')
        s.text(x+28, yy+60, fam, 18, fnt, 500, ink)
        rows = [('QT-1 OIL TEMP', '70.0 C  ->  67.0 C'), ('CYCLE FP-1', '38.3 s'), ('LINE 02  /  SHIFT B', '14:00  IST')]
        for i,(a,b) in enumerate(rows):
            ry = yy+96+i*28
            s.text(x+28, ry, a, 16, fnt, 400, sub, id=f'Reading-Label-{i+1}')
            s.text(x+300, ry, b, 16, fnt, 500, ink, id=f'Reading-Value-{i+1}')
        s.end()
    s.end()
    footer(s, 'BOARD 03 / 07   PAGE 02 STYLE TILES AND FOUNDATIONS')
    save(s, '03-typography-and-mono-system.svg')

b03()

# ---------------------------------------------------------------- 04
def grid_device(s, x, y, w, h, dark=False, id='Device-Calibrated-Grid', labels=True, step=40):
    s.g(id)
    ln = DHL if dark else HL
    cc = '#4B5563' if dark else MUT2
    s.rect(x, y, w, h, fill=O if dark else W, stroke=ln, id='Grid-Surface')
    s.g('Grid-Vertical-Lines')
    gx = x+step
    while gx < x+w-1:
        s.line(gx, y, gx, y+h, ln, 1); gx += step
    s.end()
    s.g('Grid-Horizontal-Lines')
    gy = y+step
    while gy < y+h-1:
        s.line(x, gy, x+w, gy, ln, 1); gy += step
    s.end()
    s.g('Device-Registration-Crosshairs')
    for (cx, cy) in [(x, y), (x+w, y), (x, y+h), (x+w, y+h), (x+w/2, y+h/2)]:
        cross(s, cx, cy, 7, cc if (cx, cy) != (x+w/2, y+h/2) else (DM_ON_DARK if dark else SL))
    s.end()
    if labels:
        s.g('Device-Index-Stamps')
        for i, t in enumerate(['01 / 04', '02 / 04', '03 / 04', '04 / 04']):
            pass
        mono(s, x+12, y+22, '01 / 04', 10, DM_ON_DARK if dark else MUT)
        mono(s, x+w-12, y+22, 'X 1600  Y 0900', 10, DM_ON_DARK if dark else MUT, anchor='end')
        mono(s, x+12, y+h-12, 'GRID 40 PX', 10, DM_ON_DARK if dark else MUT)
        mono(s, x+w-12, y+h-12, '04 / 04', 10, DM_ON_DARK if dark else MUT, anchor='end')
        s.end()
    s.end()

def b04():
    s = SVG(1600, 1100, 'Board-04-Agency-Visual-Devices')
    board_header(s, '04  /  DEVICES', 'Visual devices: a reusable kit, used one at a time and only where it earns its place', 'CHAPTER 04')
    # row 1
    y=112; h=430
    # device 1 arcs
    s.g('Device-01-Swiss-Cadence-Arcs')
    x=M; w=700
    s.rect(x, y, w, h, fill=W, stroke=HL, id='Device-01-Frame')
    mono(s, x+24, y+32, 'DEVICE 01', 10, OR)
    s.text(x+24, y+62, 'Swiss Cadence Arcs', 22, IT, 600, O, ls=-0.4)
    s.text(x+24, y+86, 'Rare brand moments only: exhibition poster, keynote cover, film ident.', 13, DM, 400, MUT)
    tiles = [('Arcs-On-White', W, O, HL, 'ON WHITE'), ('Arcs-On-Obsidian', O, W, None, 'ON OBSIDIAN'), ('Arcs-On-Orange', OR, W, None, 'ON ORANGE')]
    tw = (w-48-2*16)/3
    for i,(tid,bg,col,st,lab) in enumerate(tiles):
        tx = x+24+i*(tw+16); ty=y+110; th=250
        s.g(tid)
        s.rect(tx, ty, tw, th, fill=bg, stroke=st, id='Arc-Tile-Surface')
        s.g('Arc-Clip-Area')
        # draw arcs centred near top-right corner, cropped by tile via manual segment limits is hard; use arcs that stay inside
        arcs(s, tx+tw*0.50, ty+th*0.44, min(tw, th)*0.36, col, id='Swiss-Cadence-Arcs')
        s.end()
        mono(s, tx+14, ty+th-14, lab, 9.5, col if bg != W else MUT)
        s.end()
    s.text(x+24, y+398, 'White arcs on orange. Never behind text. Never repeated across a deck or site.', 13, DM, 400, SL)
    s.end()

    # device 2 grid
    s.g('Device-02-Calibrated-Grid-and-Crosshairs')
    x=M+700+24; w=1600-M-x
    s.rect(x, y, w, h, fill=W, stroke=HL, id='Device-02-Frame')
    mono(s, x+24, y+32, 'DEVICE 02', 10, OR)
    s.text(x+24, y+62, 'Calibrated grid, crosshairs, index stamps', 22, IT, 600, O, ls=-0.4)
    s.text(x+24, y+86, 'Precision-instrument structure for white and obsidian layouts.', 13, DM, 400, MUT)
    gw = (w-48-16)/2
    grid_device(s, x+24, y+110, gw, 250, dark=False, id='Grid-On-White')
    grid_device(s, x+24+gw+16, y+110, gw, 250, dark=True, id='Grid-On-Obsidian')
    s.text(x+24, y+398, '1px rules, + registration marks at corners and centre, mono coordinates.', 13, DM, 400, SL)
    s.end()

    # row 2
    y=566; h=440
    cw=(1600-2*M-2*24)/3
    # device 3 numerals
    s.g('Device-03-Split-Scale-Numerals')
    x=M
    s.rect(x, y, cw, h, fill=W, stroke=HL, id='Device-03-Frame')
    mono(s, x+24, y+32, 'DEVICE 03', 10, OR)
    s.text(x+24, y+62, 'Split-scale numerals', 22, IT, 600, O, ls=-0.4)
    s.text(x+24, y+86, 'One large index or reading, one compact spec strip.', 13, DM, 400, MUT)
    s.g('Editorial-Numeral')
    s.text(x+20, y+258, '08', 140, IT, 600, O, ls=-7, id='Numeral-Large')
    s.line(x+196, y+124, x+196, y+258, HL)
    mono(s, x+216, y+150, 'CHAPTER', 10, MUT)
    s.text(x+216, y+180, 'Video and', 22, IT, 500, O, ls=-0.4)
    s.text(x+216, y+206, 'motion', 22, IT, 500, O, ls=-0.4)
    mono(s, x+216, y+244, '1.3 S PHASE-LOCK', 10, OR)
    s.end()
    s.g('Device-Spec-Strip')
    sy=y+300
    s.line(x+24, sy, x+cw-24, sy, O, 1)
    specs=[('ASSET','QT-1'),('SIGNAL','OIL TEMP'),('FROM','70.0 C'),('TO','67.0 C')]
    sw=(cw-48)/4
    for i,(a,b) in enumerate(specs):
        sx=x+24+i*sw
        mono(s, sx, sy+24, a, 9.5, MUT)
        s.text(sx, sy+48, b, 15, PM, 500, O)
    s.line(x+24, sy+66, x+cw-24, sy+66, HL)
    s.end()
    s.text(x+24, y+412, 'Numerals in Inter Tight 600. Spec strips in IBM Plex Mono.', 13, DM, 400, SL)
    s.end()

    # device 4 braun
    s.g('Device-04-Braun-Status-Indicators')
    x=M+cw+24
    s.rect(x, y, cw, h, fill=W, stroke=HL, id='Device-04-Frame')
    mono(s, x+24, y+32, 'DEVICE 04', 10, OR)
    s.text(x+24, y+62, 'Recessed status indicators', 22, IT, 600, O, ls=-0.4)
    s.text(x+24, y+86, 'Machined 6px dots and 1px pills. Zero glow.', 13, DM, 400, MUT)
    s.g('Status-Dot-Anatomy')
    ax=x+70; ay=y+170
    s.circle(ax, ay, 34, fill=N1, stroke=HL, id='Anatomy-Recess')
    s.circle(ax, ay, 20, fill=GR, id='Anatomy-Dot')
    s.line(ax+34, ay, ax+80, ay, MUT2, 1)
    mono(s, ax+86, ay-6, 'RECESS 11 PX', 9.5, MUT)
    mono(s, ax+86, ay+10, 'DOT 6 PX', 9.5, MUT)
    s.end()
    s.g('Status-Dot-Row')
    states=[('CONSTRAINT',CO),('VERIFIED',GR),('FAULT',RD),('MODELLED',SL),('PROPOSED',OR)]
    for i,(lab,c) in enumerate(states):
        sx=x+34+i*((cw-68)/5)
        status_dot(s, sx+8, y+262, c, f'Status-Dot-{lab.title()}')
        mono(s, sx, y+290, lab, 8.5, MUT, ls=0.6)
    s.end()
    s.g('Operational-Pills')
    px=x+24; py=y+318
    for lab,c in [('Constraint',CO),('Verified',GR),('Awaiting approval',OR)]:
        pw=pill(s, px, py, lab, c, id=f'Pill-{lab.replace(" ","-")}')
        px+=pw+10
    px=x+24; py=y+352
    for lab,c in [('Fault',RD),('Modelled',SL),('Running',SL)]:
        pw=pill(s, px, py, lab, c, id=f'Pill-{lab}')
        px+=pw+10
    s.end()
    s.text(x+24, y+412, 'Same colours as the 7 Dec product semantics.', 13, DM, 400, SL)
    s.end()

    # device 5 lockups
    s.g('Device-05-Wordmark-and-Stamp-Mark')
    x=M+2*(cw+24)
    s.rect(x, y, cw, h, fill=W, stroke=HL, id='Device-05-Frame')
    mono(s, x+24, y+32, 'DEVICE 05', 10, OR)
    s.text(x+24, y+62, 'Wordmark and stamp mark', 22, IT, 600, O, ls=-0.4)
    s.text(x+24, y+86, 'Lockups for light, dark and orange surfaces.', 13, DM, 400, MUT)
    lw=cw-48; lh=88
    locks=[('Lockup-On-White', W, OR, O, HL), ('Lockup-On-Obsidian', O, OR, W, None), ('Lockup-On-Orange', OR, W, W, None)]
    for i,(lid,bg,mk,wd,st) in enumerate(locks):
        ly=y+108+i*(lh+12)
        s.g(lid)
        s.rect(x+24, ly, lw, lh, fill=bg, stroke=st, id='Lockup-Surface')
        lockup(s, x+48, ly+26, 36, mk, wd, 'Lockup')
        logo(s, x+24+lw-64, ly+26, 36, mk, 'Stamp-Mark-Only')
        s.end()
    s.text(x+24, y+412, 'On orange, mark and wordmark are pure white.', 13, DM, 400, SL)
    s.end()
    footer(s, 'BOARD 04 / 07   PAGE 02 STYLE TILES AND FOUNDATIONS')
    save(s, '04-agency-visual-devices.svg')

b04()

# ---------------------------------------------------------------- 05
def wrap(text, n):
    words=text.split(' '); lines=[]; cur=''
    for wd in words:
        if len(cur)+len(wd)+1 > n: lines.append(cur); cur=wd
        else: cur=(cur+' '+wd).strip()
    lines.append(cur); return lines

def b05():
    s = SVG(1600, 1000, 'Board-05-Visual-Restraint-and-Twin-Rules')
    board_header(s, '05  /  RESTRAINT', 'Visual restraint: choose the visual by what the page has to explain', 'CHAPTER 05')
    s.g('Chapter-05-Intro')
    s.text(M, 122, 'Restraint is what makes a motif iconic. Most layouts need only typography, space and, where it helps, one photograph.', 15, DM, 400, SL)
    s.end()

    # decision matrix
    s.g('Visual-Decision-Matrix')
    gap=20; cw=(1600-2*M-3*gap)/4
    y=146; ih=176
    cols=[
      ('01','Full-bleed photography','PLACE PLANT HALL PHOTO','hero-plant-hall.png','dark'),
      ('02','Hardware macro crop','PLACE STEEL MACRO','macro-machined-steel.png','dark'),
      ('03','Isometric digital twin',None,None,'twin'),
      ('04','Swiss cadence arcs',None,None,'arcs'),
    ]
    rules=[
      ('USE WHEN','The page needs real place and scale: website hero, poster, film frame.',
       'One object carries the point: monograph cover, detail spread, LinkedIn card.',
       'The whole plant line matters: Plant Twin workspace, line walkthroughs.',
       'A rare brand moment: exhibition poster, keynote cover, film ident.'),
    ]
    use=['The page needs real place and scale: website hero, film frame, poster.',
         'One physical object carries the point: monograph cover, detail spread, social card.',
         'The whole plant line is the point: Plant Twin workspace, technical walkthroughs.',
         'A rare brand moment: one exhibition poster, keynote cover, film ident.']
    avoid=['Stock hard hats, staged actors, neon overlays, heavy dark text boxes.',
           'Busy backgrounds. Keep the crop isolated on white or obsidian.',
           'Hero wallpaper, posters, social filler, decoration behind copy.',
           'Website hero, product UI, proof cards, repeated deck slides.']
    for i,(num,title,lab,file,kind) in enumerate(cols):
        x=M+i*(cw+gap)
        s.g(f'Matrix-Column-{num}-{title.replace(" ","-")}')
        if kind=='dark':
            photo_slot(s, x, y, cw, ih, lab.title().replace('Place ','Place '), file, True, 'Photo-Slot')
        elif kind=='twin':
            s.g('Twin-Diagram-Tile')
            s.rect(x, y, cw, ih, fill=W, stroke='#CBD5E1', id='Twin-Tile-Surface')
            iso_line(s, x+cw*0.30, y+58, 0.40, id='Isometric-Line-Diagram', constraint_index=2)
            s.end()
        else:
            s.g('Arcs-Tile')
            s.rect(x, y, cw, ih, fill=OR, id='Arcs-Tile-Surface')
            arcs(s, x+cw*0.70, y+ih*0.40, 62, W, id='Swiss-Cadence-Arcs')
            s.end()
        mono(s, x, y+ih+32, num+'  /  VISUAL', 10, OR)
        s.text(x, y+ih+60, title, 20, IT, 600, O, ls=-0.3)
        s.line(x, y+ih+76, x+cw, y+ih+76, HL)
        mono(s, x, y+ih+100, 'USE WHEN', 9.5, GR)
        s.tlines(x, y+ih+120, wrap(use[i], 40), 13, 1.45, DM, 400, SL)
        mono(s, x, y+ih+172, 'AVOID', 9.5, RD)
        s.tlines(x, y+ih+192, wrap(avoid[i], 40), 13, 1.45, DM, 400, SL)
        s.end()
    s.end()

    # Part B
    s.g('Part-B-Isometric-Twin-Rules-Reworked')
    yb=590
    s.line(M, yb, 1600-M, yb, O, 1)
    s.g('Part-B-Header')
    s.text(M, yb+38, 'Part B. Where the isometric digital twin belongs', 26, IT, 600, O, ls=-0.5)
    mono(s, 1600-M, yb+36, 'ONLY WHEN WHOLE-LINE TOPOLOGY IS THE POINT', 11, MUT, anchor='end')
    s.end()
    gap=20; pw=(1600-2*M-2*gap)/3
    yp=yb+60; ph=290
    # panel 1 use
    x=M
    s.g('Part-B-Use-Twin-In-Plant-Twin')
    s.rect(x, yp, pw, ph, fill=W, stroke=HL, id='Panel-Frame')
    s.rect(x, yp, pw, 36, fill=N1, id='Panel-Header-Bar')
    s.line(x, yp+36, x+pw, yp+36, HL)
    status_dot(s, x+20, yp+18, GR, 'Status-Dot')
    mono(s, x+34, yp+22, 'USE  /  PLANT TWIN WORKSPACE', 10.5, GR)
    mono(s, x+pw-14, yp+22, 'PRODUCT UI', 9.5, MUT, anchor='end')
    # mini app frame
    fx=x+20; fy=yp+56; fw=pw-40; fh=150
    s.g('Mini-Plant-Twin-Frame')
    s.rect(fx, fy, fw, fh, fill=W, stroke=HL, id='App-Frame')
    s.rect(fx, fy, 64, fh, fill=N1, id='App-Left-Nav')
    s.line(fx+64, fy, fx+64, fy+fh, HL)
    for j,t in enumerate(['Overview','Actions','Plant Twin','Changes']):
        s.text(fx+8, fy+22+j*18, t, 8.5, DM, 500 if t=='Plant Twin' else 400, O if t=='Plant Twin' else MUT)
    s.line(fx+64, fy+22, fx+fw, fy+22, HL)
    s.text(fx+74, fy+15, 'Plant Twin  /  Line A', 9, DM, 500, O)
    iso_line(s, fx+64+(fw-64)*0.27, fy+54, 0.36, id='Isometric-Line-Diagram', constraint_index=2)
    s.end()
    s.tlines(x+20, yp+234, wrap('Show the twin when a reader needs to see how one section affects the next, such as a constraint on the forge press slowing downstream stations.', 58), 13, 1.45, DM, 400, SL)
    s.end()
    # panel 2 photography instead
    x=M+pw+gap
    s.g('Part-B-Use-Photography-Instead')
    s.rect(x, yp, pw, ph, fill=W, stroke=HL, id='Panel-Frame')
    s.rect(x, yp, pw, 36, fill=N1, id='Panel-Header-Bar')
    s.line(x, yp+36, x+pw, yp+36, HL)
    status_dot(s, x+20, yp+18, SL, 'Status-Dot')
    mono(s, x+34, yp+22, 'INSTEAD  /  BRAND AND MARKETING PAGES', 10.5, SL)
    mono(s, x+pw-14, yp+22, 'WEBSITE, POSTERS', 9.5, MUT, anchor='end')
    fx=x+20; fy=yp+56; fw=pw-40; fh=150
    s.g('Mini-Photo-Hero')
    photo_slot(s, fx, fy, fw, fh, '', 'hero-plant-hall.png', True, 'Photo-Slot', center=False, tag=False)
    lockup(s, fx+14, fy+12, 14, OR, W, 'Lockup')
    s.text(fx+14, fy+fh-48, 'Turn plant data', 20, IT, 600, W, ls=-0.6)
    s.text(fx+14, fy+fh-22, 'into action.', 20, IT, 600, W, ls=-0.6)
    mono(s, fx+fw-12, fy+fh-12, 'PHOTO  /  HERO-PLANT-HALL.PNG', 8, MUT2, anchor='end')
    s.end()
    s.tlines(x+20, yp+234, wrap('On brand pages the story is place, material and one clear line. Photography and typography carry it without a diagram competing for attention.', 58), 13, 1.45, DM, 400, SL)
    s.end()
    # panel 3 rules
    x=M+2*(pw+gap)
    s.g('Part-B-Twin-Drawing-Rules')
    s.rect(x, yp, pw, ph, fill=W, stroke=HL, id='Panel-Frame')
    s.rect(x, yp, pw, 36, fill=N1, id='Panel-Header-Bar')
    s.line(x, yp+36, x+pw, yp+36, HL)
    mono(s, x+20, yp+22, 'HOW  /  TWIN DRAWING RULES', 10.5, O)
    mono(s, x+pw-14, yp+22, '30 DEGREE ISO', 9.5, MUT, anchor='end')
    rws=[('01','Clay-grey machines in true 30 degree isometric.'),
         ('02','Pure white floor. No tinted or beige ground.'),
         ('03','Dashed process zones and thin flow arrows only.'),
         ('04','Colour only for state: cobalt marks the constraint.'),
         ('05','Label machines with IBM Plex Mono. No decoration.')]
    for i,(n,t) in enumerate(rws):
        ry=yp+70+i*42
        s.g(f'Rule-{n}')
        mono(s, x+20, ry, n, 10.5, OR)
        s.tlines(x+52, ry, wrap(t, 46), 13.5, 1.4, DM, 400, O)
        if i < len(rws)-1: s.line(x+20, ry+26, x+pw-20, ry+26, HL)
        s.end()
    s.end()
    s.end()
    footer(s, 'BOARD 05 / 07   PAGE 02 STYLE TILES AND FOUNDATIONS')
    save(s, '05-visual-restraint-and-twin-rules.svg')

b05()

# ---------------------------------------------------------------- 06
def b06():
    s = SVG(1600, 1100, 'Board-06-Minimal-Hero-and-Motion')
    board_header(s, '06  /  HERO', 'Ultra-clean hero and the cadence arc spin-up ident', 'CHAPTERS 06 AND 08')
    # hero mock
    s.g('Minimal-Hero-Mockup')
    hx=M; hy=112; hw=960; hh=540
    photo_slot(s, hx, hy, hw, hh, '', 'hero-plant-hall.png', True, 'Photo-Slot-Hero', center=False, tag=False)
    mono(s, hx+hw-16, hy+hh-16, 'PHOTO SLOT  /  HERO-PLANT-HALL.PNG', 9, '#7C8694', anchor='end', ls=0.6)
    s.g('Hero-Navigation')
    lockup(s, hx+40, hy+30, 22, OR, W, 'Lockup')
    s.text(hx+hw-40, hy+46, 'Company', 13, DM, 500, '#E2E6EB', anchor='end')
    s.text(hx+hw-124, hy+46, 'How it works', 13, DM, 500, '#E2E6EB', anchor='end')
    s.text(hx+hw-232, hy+46, 'Product', 13, DM, 500, '#E2E6EB', anchor='end')
    s.end()
    s.g('Hero-Headline')
    s.text(hx+40, hy+354, 'Turn plant data', 64, IT, 600, W, ls=-2.3)
    s.text(hx+40, hy+432, 'into action.', 64, IT, 600, W, ls=-2.3)
    s.end()
    s.g('Hero-Primary-CTA')
    button(s, hx+40, hy+466, 'Request walkthrough', 'primary', 'Button-Primary-CTA', h=42, size=14, w=190)
    s.end()
    s.end()
    # hero rules
    s.g('Hero-Rules')
    rx=hx+hw+40
    kicker(s, rx, hy+14, 'HERO DISCIPLINE')
    rules=[('01','One headline','Semibold 600 Inter Tight. One solid point.'),
           ('02','One CTA','White label on Signal Orange. No second button.'),
           ('03','Three quiet links','Product, How it works, Company. Nothing else.'),
           ('04','No clutter','No eyebrow, no paragraph, no arcs, no pills.')]
    for i,(n,t,d) in enumerate(rules):
        ry=hy+44+i*122
        s.g(f'Hero-Rule-{n}')
        s.line(rx, ry, 1600-M, ry, HL)
        mono(s, rx, ry+30, n, 11, OR)
        s.text(rx+44, ry+32, t, 19, IT, 600, O, ls=-0.3)
        s.text(rx+44, ry+58, d, 13.5, DM, 400, SL)
        s.end()
    s.end()

    # motion storyboard
    s.g('Chapter-08-Motion-Storyboard')
    y=700
    s.line(M, y, 1600-M, y, O)
    s.g('Storyboard-Header')
    kicker(s, M, y+34, 'CHAPTER 08  /  VIDEO AND MOTION')
    s.text(M, y+68, 'Cadence arc spin-up and phase-lock', 26, IT, 600, O, ls=-0.5)
    mono(s, 1600-M, y+66, '24 FPS  /  LAUNCH FILM INTRO, CHAPTER BUMPER, END SLATE', 11, MUT, anchor='end')
    s.end()
    frames=[('0.0s','Dispersed','Arcs sit offset at staggered angles.',0,34),
            ('0.4s','Spin-up','Inner rings accelerate, outer rings lag.',70,22),
            ('0.9s','Deceleration','Rings brake on a mechanical ease. No bounce.',25,8),
            ('1.3s','Phase-lock','All rings align. The wordmark locks in.',0,0)]
    gap=20; fw=(1600-2*M-3*gap)/4; fy=y+92; fh=180
    for i,(t,name,desc,ph,sp) in enumerate(frames):
        x=M+i*(fw+gap)
        s.g(f'Motion-Frame-{i+1}-{t.replace(".","-")}')
        s.rect(x, fy, fw, fh, fill=O, id='Frame-Surface')
        arcs(s, x+fw*0.66, fy+fh*0.5, 70, W, phase=ph, spread=sp, id='Swiss-Cadence-Arcs')
        if i==3:
            lockup(s, x+24, fy+fh/2-12, 24, OR, W, 'Lockup')
        mono(s, x+16, fy+24, f'FRAME {i+1:02d}', 9.5, MUT2)
        s.line(x, fy+fh+18, x+fw, fy+fh+18, HL)
        s.line(x, fy+fh+14, x, fy+fh+22, O, 1, id='Timeline-Tick')
        s.text(x, fy+fh+46, t, 18, PM, 500, OR, id='Frame-Time')
        s.text(x+64, fy+fh+46, name, 17, IT, 600, O, ls=-0.2)
        s.text(x, fy+fh+68, desc, 13, DM, 400, SL)
        s.end()
    s.end()
    footer(s, 'BOARD 06 / 07   PAGE 02 STYLE TILES AND FOUNDATIONS')
    save(s, '06-minimal-hero-and-motion.svg')

b06()

# ---------------------------------------------------------------- 07
def b07():
    s = SVG(1600, 1000, 'Board-07-Applications-Kit')
    board_header(s, '07  /  APPS', 'Applications: distinct expressions, zero template repetition', 'CHAPTER 09')
    s.g('Chapter-09-Intro')
    s.text(M, 120, 'Each surface gets its own composition. Photography, typography and space do most of the work; arcs appear once.', 15, DM, 400, SL)
    s.end()
    gap=28

    # Row 1: deck slide + linkedin card
    top=150; H1=360
    li_w=H1*1200/630; deck_w=1600-2*M-gap-li_w
    x=M; y=top; h=H1
    s.g('Application-02-Deck-Slide')
    s.rect(x, y, deck_w, h, fill=W, stroke=HL, id='Slide-Surface')
    s.g('Slide-Header')
    lockup(s, x+36, y+26, 16, OR, O, 'Lockup')
    mono(s, x+deck_w-36, y+38, 'STAMPED  /  HOW IT WORKS', 9, MUT, anchor='end')
    s.line(x+36, y+58, x+deck_w-36, y+58, HL)
    s.end()
    s.text(x+36, y+116, "The AI proposes. Your plant's", 32, IT, 600, O, ls=-1.0)
    s.text(x+36, y+152, 'own physics decides.', 32, IT, 600, O, ls=-1.0)
    s.text(x+36, y+182, 'Every proposed change is tested against calibrated plant constraints before an operator sees it.', 13, DM, 400, SL)
    steps=[('01','Detect','Find bottlenecks and drift from live plant signals.'),
           ('02','Simulate','Test changes against signed safety and quality bounds.'),
           ('03','Approve','Plant head approves a reversible trial.')]
    sw=(deck_w-72)/3
    for i,(n,t,d) in enumerate(steps):
        sx=x+36+i*sw
        s.g(f'Slide-Step-{n}')
        s.line(sx, y+212, sx+sw-24, y+212, O, 1)
        mono(s, sx, y+234, 'STEP '+n, 9, OR)
        s.text(sx, y+258, t, 17, IT, 600, O, ls=-0.2)
        s.tlines(sx, y+280, wrap(d, 27), 12, 1.4, DM, 400, SL)
        s.end()
    mono(s, x+deck_w-36, y+h-20, '04 / 12', 9, MUT, anchor='end')
    s.end()

    x=M+deck_w+gap; lw=li_w; lh=lw*630/1200
    y=top+(H1-lh)/2
    s.g('Application-05-LinkedIn-Card')
    s.rect(x, y, lw, lh, fill=W, stroke=HL, id='Card-Surface')
    photo_slot(s, x+lw*0.56, y, lw*0.44, lh, '', 'hero-plant-hall.png', True, 'Photo-Slot-Plant-Hall', center=False, tag=False)
    lockup(s, x+32, y+28, 18, OR, O, 'Lockup')
    s.tlines(x+32, y+lh*0.44, ['Your team approves', 'each change.'], 34, 1.24, IT, 600, O, ls=-1.0)
    s.g('Pill-Category')
    s.rect(x+32, y+lh-64, 176, 28, fill=OR, rx=2, id='Pill-Fill')
    mono(s, x+46, y+lh-45, 'AI FOR PLANT OPERATIONS', 10, W, ls=0.8)
    s.end()
    s.end()

    cap1=top+H1+32
    s.g('Application-Captions-Row-1')
    mono(s, M, cap1, 'APP 02  /  EXECUTIVE DECK SLIDE  16 X 9', 10, OR)
    s.text(M, cap1+24, 'Pure white ground, hairlines, tabular mono indices. No arcs.', 12.5, DM, 400, SL)
    mono(s, M+deck_w+gap, cap1, 'APP 05  /  LINKEDIN CARD  1200 X 630', 10, OR)
    s.text(M+deck_w+gap, cap1+24, 'One photograph, one sentence, one small orange pill.', 12.5, DM, 400, SL)
    s.end()

    # Row 2: poster template, monograph, exhibition poster
    top2=cap1+52; H2=336
    s.g('Application-Captions-Row-2-Heading')
    s.end()
    pw=285
    x=M
    # photo poster
    s.g('Application-01-Photography-Poster')
    s.rect(x, top2, pw, H2, fill=O, id='Poster-Surface')
    photo_slot(s, x, top2, pw, H2, '', 'floor-warm-stone-light.png', True, 'Photo-Slot-Daylight-Floor', center=False, tag=False)
    lockup(s, x+22, top2+22, 15, OR, W, 'Lockup')
    s.text(x+22, top2+H2-78, 'Turn plant data', 26, IT, 600, W, ls=-0.8)
    s.text(x+22, top2+H2-48, 'into action.', 26, IT, 600, W, ls=-0.8)
    mono(s, x+22, top2+H2-22, 'AI FOR PLANT OPERATIONS', 8.5, '#E2E6EB')
    s.end()

    x=M+pw+gap
    s.g('Application-03-Monograph-Cover')
    s.rect(x, top2, pw, H2, fill=O, id='Cover-Surface')
    mono(s, x+22, top2+32, 'TECHNICAL MONOGRAPH  /  NO. 01', 8.5, MUT2)
    photo_slot(s, x+22, top2+46, pw-44, 128, '', 'macro-machined-steel.png', True, 'Photo-Slot-Steel-Macro', center=False, tag=False)
    s.text(x+22, top2+208, 'Plant Operations', 25, IT, 600, W, ls=-0.7)
    s.text(x+22, top2+238, 'Architecture', 25, IT, 600, W, ls=-0.7)
    s.tlines(x+22, top2+264, ['How calibrated plant physics tests changes', 'before the line moves.'], 11.5, 1.4, DM, 400, DM_ON_DARK)
    s.line(x+22, top2+H2-38, x+pw-22, top2+H2-38, DHL)
    mono(s, x+22, top2+H2-18, 'STAMPED  /  AI FOR PLANT OPERATIONS', 8.5, MUT2)
    s.end()

    x=M+2*(pw+gap)
    s.g('Application-04-Exhibition-Poster')
    s.rect(x, top2, pw, H2, fill=OR, id='Poster-Surface')
    s.g('Poster-Arcs')
    arcs(s, x+pw, top2, 150, W, id='Swiss-Cadence-Arcs', keep=(92,178))
    s.end()
    lockup(s, x+22, top2+22, 15, W, W, 'Lockup')
    s.text(x+22, top2+H2-136, 'PLANT', 40, IT, 600, W, ls=-1.4)
    s.text(x+22, top2+H2-86, 'PHYSICS', 40, IT, 600, W, ls=-1.4)
    s.text(x+22, top2+H2-36, 'FIRST.', 40, IT, 600, W, ls=-1.4)
    s.end()

    # right notes column
    x=M+3*(pw+gap); nw=1600-M-x
    s.g('Application-Notes')
    notes=[('APP 01','Photography poster','Daylight floor plus Swiss type. No arcs, no orange flood.'),]
    yy=top2
    items=[('APP 01  /  PHOTOGRAPHY POSTER','Daylight floor plus Swiss type. No arcs, no orange flood.'),]
    s.end()
    # captions under row 2
    cap2=top2+H2+30
    s.g('Application-Captions-Row-2')
    caps=[(M,'APP 01  /  PHOTOGRAPHY POSTER','Daylight floor and Swiss type.'),
          (M+pw+gap,'APP 03  /  MONOGRAPH COVER','Obsidian, framed steel macro.'),
          (M+2*(pw+gap),'APP 04  /  EXHIBITION POSTER','The one arc showcase.')]
    for cx,t,d in caps:
        mono(s, cx, cap2, t, 10, OR)
        s.text(cx, cap2+22, d, 12.5, DM, 400, SL)
    s.end()
    # notes at right of row 2
    s.g('Application-System-Notes')
    s.line(x, top2, x, top2+H2, HL)
    mono(s, x+24, top2+14, 'SYSTEM NOTES', 10, OR)
    nn=[('Ground','Pure white or obsidian. Never beige.'),
        ('Type','Inter Tight 600 headlines, DM Sans text, IBM Plex Mono indices.'), ('Orange','Pure white type and marks only.'), ('Arcs','One exhibition edition. Nowhere else in the kit.'), ('Photos','Placed as separate images in the marked slots.')]
    ry = top2 + 46
    for i,(k,v) in enumerate(nn):
        lines = wrap(v, 34)
        s.text(x+24, ry, k, 15, IT, 600, O, ls=-0.2)
        s.tlines(x+24, ry+20, lines, 12.5, 1.38, DM, 400, SL)
        ry += 20 + len(lines)*17.5 + 16
    s.end()
    save(s, '07-applications-kit.svg')

b07()

# ---------------------------------------------------------------- UI helpers
def ui_header(s, idx, title, right):
    s.g('Board-Header')
    mono(s, 64, 56, idx, 12, OR)
    s.text(64+170, 57, title, 22, IT, 600, O, ls=-0.4)
    mono(s, s.w-64, 56, right, 11, MUT, anchor='end')
    s.line(64, 78, s.w-64, 78, HL)
    s.end()

def label(s, x, y, t, fill=MUT, size=10.5):
    mono(s, x, y, t, size, fill)

def input_field(s, x, y, w, value, placeholder=False, state='default', id='Input'):
    s.g(id)
    stroke = CO if state=='focus' else (RD if state=='error' else '#CBD5E1')
    s.rect(x, y, w, 38, fill=W if state!='disabled' else N1, stroke=stroke, sw=1.5 if state=='focus' else 1, rx=3, id='Input-Field')
    s.text(x+12, y+24, value, 14, DM, 400, MUT2 if placeholder else (MUT2 if state=='disabled' else O))
    if state=='focus':
        s.line(x+12+len(value)*7.4+2, y+10, x+12+len(value)*7.4+2, y+28, O, 1, id='Caret')
    s.end()

# ---------------------------------------------------------------- UI 01
def u01():
    s = SVG(1440, 820, 'Board-UI-01-Primitives-and-States')
    ui_header(s, 'UI 01  /  PRIMITIVES', 'Buttons, inputs, tabs, status indicators and operational pills', 'PRODUCT UI COMPONENTS')
    L=64
    # buttons
    s.g('Section-Buttons')
    label(s, L, 116, 'BUTTONS  /  DM SANS 600, 3 PX RADIUS, 40 PX HEIGHT')
    cols=[('Primary', 'primary'), ('Secondary', 'secondary'), ('Ghost', 'ghost'), ('Destructive', 'danger'), ('Dark', 'dark')]
    states=['Default','Hover','Disabled']
    x0=L+140
    for j,st in enumerate(states):
        label(s, x0+j*190, 150, st.upper())
    for i,(name,kind) in enumerate(cols):
        y=166+i*56
        s.g(f'Button-Row-{name}')
        s.text(L, y+25, name, 14, DM, 500, O)
        for j,st in enumerate(states):
            x=x0+j*190
            s.g(f'Button-{name}-{st}')
            if st=='Disabled':
                s.rect(x, y, 160, 40, fill=N1, stroke=HL, rx=3, id='Button-Fill')
                s.text(x+80, y+25, 'Approve trial', 14, DM, 600, MUT2, anchor='middle', id='Button-Label')
            elif st=='Hover' and kind=='primary':
                s.rect(x, y, 160, 40, fill='#E0452F', rx=3, id='Button-Fill')
                s.text(x+80, y+25, 'Approve trial', 14, DM, 600, W, anchor='middle', id='Button-Label')
            elif st=='Hover' and kind in ('secondary','danger'):
                s.rect(x, y, 160, 40, fill=N1, stroke=HL if kind=='secondary' else RD, rx=3, id='Button-Fill')
                s.text(x+80, y+25, 'Approve trial', 14, DM, 500, RD if kind=='danger' else O, anchor='middle', id='Button-Label')
            elif st=='Hover' and kind=='ghost':
                s.rect(x, y, 160, 40, fill=N1, rx=3, id='Button-Fill')
                s.text(x+80, y+25, 'Approve trial', 14, DM, 500, O, anchor='middle', id='Button-Label')
            elif st=='Hover' and kind=='dark':
                s.rect(x, y, 160, 40, fill='#1F242B', rx=3, id='Button-Fill')
                s.text(x+80, y+25, 'Approve trial', 14, DM, 600, W, anchor='middle', id='Button-Label')
            else:
                button(s, x, y, 'Approve trial', kind, 'Button', h=40, w=160)
            s.end()
        s.end()
    s.text(L, 166+5*56+14, 'Primary action is always white on Signal Orange. Hover darkens to #E0452F. Disabled uses cool neutral with muted label.', 12.5, DM, 400, MUT)
    s.end()

    # right column: inputs, tabs
    RX=800
    s.g('Section-Inputs')
    label(s, RX, 116, 'INPUTS')
    fields=[('Default','Quench oil','default',False),('Focus','67.0','focus',False),('Placeholder','Search asset','default',True),('Error','82.0','error',False),('Disabled','70.0','disabled',False)]
    fw=(1440-64-RX-4*16)/5
    for i,(nm,val,st,ph) in enumerate(fields):
        x=RX+i*(fw+16)
        label(s, x, 146, nm.upper(), RD if st=='error' else MUT, 9.5)
        input_field(s, x, 156, fw, val, ph, st, f'Input-{nm}')
        if st=='error':
            s.text(x, 212, 'Outside 62 to 76 C', 11.5, DM, 400, RD)
    s.end()

    s.g('Section-Tabs')
    label(s, RX, 256, 'TABS')
    s.g('Tabs-Underline')
    tabs=[('Active (8)',True),('Needs a person (11)',False),('Verified (1)',False),('All findings (9)',False)]
    x=RX
    s.line(RX, 312, 1440-64, 312, HL)
    for t,act in tabs:
        w=len(t)*7.6+8
        s.g('Tab-'+t.split(' ')[0].replace('(',''))
        s.text(x, 300, t, 14, DM, 600 if act else 400, O if act else MUT)
        if act: s.line(x, 311, x+w-8, 311, O, 2, id='Tab-Indicator')
        s.end()
        x+=w+28
    s.end()
    s.g('Tabs-Segmented-Filter')
    x=RX; y=332
    for i,t in enumerate(['All agents','Throughput (2)','Quality (3)','Uptime (3)','Energy (1)']):
        w=len(t)*7+24
        s.g('Filter-'+t.split(' ')[0])
        s.rect(x, y, w, 30, fill=O if i==0 else W, stroke=None if i==0 else HL, rx=15, id='Filter-Surface')
        s.text(x+w/2, y+19.5, t, 12.5, DM, 500, W if i==0 else SL, anchor='middle')
        s.end()
        x+=w+8
    s.end()
    s.end()

    s.g('Section-Status-Indicators')
    label(s, RX, 406, 'BRAUN RECESSED 6 PX STATUS INDICATORS')
    st=[('Running', SL),('Constraint', CO),('Verified improved', GR),('Fault', RD),('Proposed', OR),('Modelled', SL)]
    for i,(t,c) in enumerate(st):
        x=RX+(i%3)*200; y=436+(i//3)*40
        s.g('Status-'+t.replace(' ','-'))
        status_dot(s, x+8, y, c, 'Status-Dot')
        s.text(x+24, y+5, t, 13.5, DM, 500, O)
        s.end()
    s.end()

    s.g('Section-Operational-Pills')
    label(s, RX, 520, '7 DEC OPERATIONAL PILLS  /  1 PX OUTLINE, ZERO GLOW')
    px=RX; py=536
    for t,c in [('Needs a decision',OR),('Constraint',CO),('Verified improved',GR)]:
        px+=pill(s, px, py, t, c, id='Pill-'+t.replace(' ','-'))+10
    px=RX; py=570
    for t,c in [('Fault',RD),('Modelled',SL),('Safety passed',GR),('Awaiting approval',OR)]:
        px+=pill(s, px, py, t, c, id='Pill-'+t.replace(' ','-'))+10
    s.end()

    # bottom row: lifecycle stepper
    s.g('Section-Lifecycle-Stepper')
    y=640
    s.line(L, y-24, 1440-64, y-24, HL)
    label(s, L, y, 'CHANGE LIFECYCLE  /  STEPPER')
    steps=['Proposed','Re-checked','Awaiting approval','Written and read back','Verifying','Verified']
    x=L
    yy=y+40
    for i,t in enumerate(steps):
        s.g('Step-'+t.replace(' ','-'))
        done = i<2; cur = i==2
        c = GR if done else (OR if cur else MUT2)
        s.circle(x+5, yy-4, 5, fill=c if (done or cur) else W, stroke=c, sw=1.5, id='Step-Dot')
        s.text(x+18, yy, t.upper(), 11, PM, 500, O if (done or cur) else MUT, ls=0.8)
        s.end()
        x += 18 + len(t)*7.6 + 22
        if i < len(steps)-1:
            s.line(x-16, yy-4, x-6, yy-4, HL, 1)
    s.end()
    s.g('Section-Tokens-Note')
    s.text(L, y+96, 'Tokens: white #FFFFFF surfaces, cool neutral #F6F6F7, hairline #E5E7EB, ink #0B0E11, slate #334155. No amber or yellow.', 12.5, DM, 400, MUT)
    s.end()
    save(s, 'ui-01-primitives-and-states.svg')

u01()

# ---------------------------------------------------------------- UI 02
def u02():
    s = SVG(1440, 760, 'Board-UI-02-Telemetry-and-KPI-Cards', bg=N2)
    ui_header(s, 'UI 02  /  TELEMETRY', 'Telemetry and KPI cards with IBM Plex Mono tabular numerals', 'PRODUCT UI COMPONENTS')
    L=64; gap=20; cw=(1440-2*L-3*gap)/4
    y=110; h=250
    cards=[
      ('Card-KPI-Oil-Temp','QT-1 OIL TEMP','67.0','C','Proposed','-3.0 C from 70.0',OR,'Signed band 62 to 76'),
      ('Card-KPI-Hardness','F-1182 HARDNESS','171','HB','Verified improved','+3 HB after trial',GR,'Target 170 to 200'),
      ('Card-KPI-Constraint','FP-1 FORGE PRESS','Constraint','','Line constraint','Bottleneck on Line A',CO,'Downstream stations waiting'),
      ('Card-KPI-Cycle','FP-1 CYCLE','38.3','s','Modelled','Simulated, not written',SL,'Baseline 38.1 s'),
    ]
    s.g('KPI-Cards')
    for i,(gid,name,val,unit,pillt,delta,c,foot) in enumerate(cards):
        x=L+i*(cw+gap)
        s.g(gid)
        s.rect(x, y, cw, h, fill=W, stroke=HL, rx=4, id='Card-Surface')
        mono(s, x+20, y+32, name, 10.5, MUT)
        status_dot(s, x+cw-28, y+28, c, 'Status-Dot')
        if unit or val[0].isdigit():
            s.text(x+18, y+112, val, 52, PM, 500, O, ls=-1, id='KPI-Value')
            vw=len(val)*31.5+6
            s.text(x+22+vw, y+112, unit, 20, PM, 400, MUT, id='KPI-Unit')
        else:
            s.text(x+18, y+108, val, 32, IT, 600, c, ls=-0.6, id='KPI-Value')
        s.g('Delta-Indicator')
        s.circle(x+25, y+146, 3, fill=c, id='Delta-Dot')
        s.text(x+36, y+151, delta, 13, DM, 500, SL)
        s.end()
        pill(s, x+20, y+170, pillt, c, id='Pill-State')
        s.line(x+20, y+210, x+cw-20, y+210, HL)
        s.text(x+20, y+232, foot, 12.5, DM, 400, MUT)
        s.end()
    s.end()

    # telemetry table
    s.g('Telemetry-Table')
    ty=392; tw=1440-2*L; th=300
    s.rect(L, ty, tw, th, fill=W, stroke=HL, rx=4, id='Table-Surface')
    s.text(L+20, ty+34, 'Live telemetry  /  Line A', 16, IT, 600, O, ls=-0.2)
    mono(s, L+tw-20, ty+33, 'UPDATED 14:02 IST', 10, MUT, anchor='end')
    hy=ty+58
    s.rect(L+1, hy, tw-2, 36, fill=N1, id='Table-Header-Row')
    cols=[('ASSET',20),('SIGNAL',170),('READING',470),('BAND',650),('DELTA',850),('STATE',1060)]
    for t,dx in cols:
        mono(s, L+dx, hy+23, t, 10, MUT)
    rows=[('QT-1','Quench oil temp','67.0 C','62 to 76 C','-3.0 C','Proposed',OR),
          ('F-1182','Hardness','171 HB','170 to 200 HB','+3 HB','Verified improved',GR),
          ('FP-1','Forge press load','92 %','Below 95 %','+4 %','Constraint',CO),
          ('HT-2','Furnace zone 2','884 C','870 to 900 C','0 C','Running',SL),
          ('SP-1','Shot blast pressure','5.1 bar','4.8 to 5.6 bar','-0.1 bar','Modelled',SL)]
    for i,r in enumerate(rows):
        ry=hy+36+i*40
        s.g(f'Table-Row-{r[0]}')
        s.line(L, ry+40, L+tw, ry+40, HL)
        s.text(L+20, ry+25, r[0], 13, PM, 500, O)
        s.text(L+170, ry+25, r[1], 13.5, DM, 400, SL)
        s.text(L+470, ry+25, r[2], 13.5, PM, 500, O)
        s.text(L+650, ry+25, r[3], 13, PM, 400, SL)
        s.text(L+850, ry+25, r[4], 13, PM, 400, SL)
        status_dot(s, L+1068, ry+20, r[6], 'Status-Dot')
        s.text(L+1084, ry+25, r[5], 13, DM, 500, O)
        s.end()
    s.end()
    save(s, 'ui-02-telemetry-and-kpi-cards.svg')

u02()

# ---------------------------------------------------------------- UI 03
def u03():
    s = SVG(1440, 780, 'Board-UI-03-AI-Proposal-Approval-Card', bg=N2)
    ui_header(s, 'UI 03  /  APPROVAL', 'Human-in-the-loop proposal and approval card', 'PRODUCT UI COMPONENTS')
    L=64
    s.g('Proof-Line')
    s.text(L, 128, "The AI proposes. Your plant's own physics decides. Your team approves each change.", 24, IT, 500, O, ls=-0.4)
    s.end()

    x=L; y=160; w=900; h=560
    s.g('Card-Approval-Action')
    s.rect(x, y, w, h, fill=W, stroke=HL, rx=4, id='Card-Surface')
    # header
    s.g('Card-Header')
    mono(s, x+28, y+36, 'CHANGE CP-22  /  QUENCH TANK QT-1', 10.5, MUT)
    pill(s, x+w-28-150, y+20, 'Awaiting approval', OR, id='Pill-Awaiting-Approval', w=None) if False else None
    pw=150
    s.rect(x+w-28-158, y+20, 158, 24, fill=W, stroke=OR, rx=12, id='Pill-Outline')
    s.circle(x+w-28-158+13, y+32, 3, fill=OR)
    mono(s, x+w-28-158+24, y+36, 'AWAITING APPROVAL', 10.5, OR, ls=0.8)
    s.text(x+28, y+78, 'Cool the quench oil to 67 C on QT-1', 26, IT, 600, O, ls=-0.5, id='Proposal-Title')
    s.line(x, y+100, x+w, y+100, HL)
    s.end()

    # lifecycle
    s.g('Lifecycle-Stepper')
    steps=['Proposed','Re-checked','Awaiting approval','Written and read back','Verifying','Verified']
    sx=x+28; sy=y+130
    for i,t in enumerate(steps):
        done=i<2; cur=i==2
        c=GR if done else (OR if cur else '#CBD5E1')
        s.circle(sx+5, sy-4, 5, fill=c if (done or cur) else W, stroke=c, sw=1.5)
        s.text(sx+17, sy, t.upper(), 10, PM, 500, O if (done or cur) else MUT, ls=0.6)
        sx += 17 + len(t)*6.9 + 26
    s.end()
    s.line(x, y+150, x+w, y+150, HL)

    # three columns
    s.g('Column-Proposal')
    cx=x+28; cy=y+180; cw=290
    mono(s, cx, cy, 'PROPOSED WRITE  /  1-SHIFT TRIAL', 10, MUT)
    s.text(cx, cy+34, 'Quench oil temperature', 14, DM, 500, SL)
    s.text(cx, cy+84, '70.0', 36, PM, 500, MUT, id='Value-Before')
    s.text(cx+92, cy+84, 'C', 16, PM, 400, MUT)
    s.line(cx+118, cy+74, cx+150, cy+74, SL, 1.5, id='Arrow-Shaft')
    s.poly([(cx+156, cy+74),(cx+148, cy+69),(cx+148, cy+79)], SL, None, 1, 'Arrow-Head')
    s.text(cx+168, cy+84, '67.0', 36, PM, 500, O, id='Value-After')
    s.text(cx+258, cy+84, 'C', 16, PM, 400, MUT)
    s.tlines(cx, cy+122, ['If nobody approves by 12:00 IST,', 'the quench oil stays at 70 C.'], 13, 1.45, DM, 400, SL)
    s.end()

    s.g('Column-Physics-Check')
    cx=x+350; cy=y+180
    s.line(cx-24, y+166, cx-24, y+440, HL)
    mono(s, cx, cy, 'PHYSICS CHECK  /  SIGNED LIMITS', 10, MUT)
    checks=[('Signed band 62 to 76 C','Inside band',GR),
            ('Quality head signed limits','Signed 12 Nov',GR),
            ('Hardness window 170 to 200 HB','Expected inside',GR),
            ('Reversible within one shift','Yes',GR)]
    for i,(a,b,c) in enumerate(checks):
        ry=cy+32+i*40
        s.g(f'Check-{i+1}')
        status_dot(s, cx+6, ry-4, c, 'Status-Dot')
        s.text(cx+22, ry, a, 13, DM, 500, O)
        s.text(cx+22, ry+17, b, 12, DM, 400, MUT)
        s.end()
    s.end()

    s.g('Column-Expected-Result')
    cx=x+640; cy=y+180
    s.line(cx-24, y+166, cx-24, y+440, HL)
    mono(s, cx, cy, 'EXPECTED RESULT  /  MODELLED', 10, MUT)
    s.text(cx, cy+34, 'Hardness', 13, DM, 500, SL)
    s.text(cx, cy+66, '170  ->  ~178 HB', 18, PM, 500, SL, id='Modelled-Value')
    pill(s, cx, cy+82, 'Modelled', SL, id='Pill-Modelled')
    s.text(cx, cy+140, 'Verification window', 13, DM, 500, SL)
    s.text(cx, cy+162, 'Next 14 matched lots', 13, DM, 400, O)
    s.text(cx, cy+196, 'Below-spec risk', 13, DM, 500, SL)
    s.text(cx, cy+218, 'High  ->  Low', 13, DM, 400, O)
    s.end()

    # actions
    s.g('Card-Actions')
    ay=y+h-76
    s.line(x, ay-16, x+w, ay-16, HL)
    bx=x+28
    bx += button(s, bx, ay, 'Approve trial', 'primary', 'Button-Approve', h=42, w=150) + 12
    bx += button(s, bx, ay, 'Inspect', 'secondary', 'Button-Inspect', h=42, w=110) + 12
    button(s, bx, ay, 'Reject', 'danger', 'Button-Reject', h=42, w=100)
    mono(s, x+w-28, ay+26, 'DUE 12:00 IST', 10.5, MUT, anchor='end')
    s.end()
    s.end()

    # side notes
    nx=x+w+32; nw=1440-64-nx
    s.g('Approval-Rules')
    s.rect(nx, y, nw, h, fill=W, stroke=HL, rx=4, id='Rules-Surface')
    mono(s, nx+24, y+36, 'COMPONENT RULES', 10.5, OR)
    notes=[('Human decides','Approve is the only orange action on the card.'),
           ('Physics first','Every proposal shows the signed limits it was checked against.'),
           ('Reversible','Each trial states its window and how to stop it.'),
           ('Honest state','Modelled results stay slate until the plant verifies them.'),
           ('Type','DM Sans for text, IBM Plex Mono for readings.')]
    for i,(k,v) in enumerate(notes):
        ry=y+72+i*96
        s.g(f'Rule-{i+1}')
        mono(s, nx+24, ry, f'{i+1:02d}', 10.5, MUT)
        s.text(nx+56, ry+1, k, 16, IT, 600, O, ls=-0.2)
        s.tlines(nx+56, ry+26, wrap(v, 34), 13, 1.45, DM, 400, SL)
        if i<len(notes)-1: s.line(nx+24, ry+70, nx+nw-24, ry+70, HL)
        s.end()
    s.end()
    save(s, 'ui-03-ai-proposal-approval-card.svg')

u03()

# ---------------------------------------------------------------- UI 04
def u04():
    s = SVG(1440, 900, 'Board-UI-04-Workbench-Screen-Frame')
    s.g('Workbench-Screen')
    # top bar
    s.g('Top-Bar')
    s.rect(0, 0, 1440, 56, fill=W, id='Top-Bar-Surface')
    s.line(0, 56, 1440, 56, HL)
    lockup(s, 20, 16, 24, OR, O, 'Lockup')
    s.g('Top-Bar-Search')
    s.rect(560, 12, 320, 32, fill=N1, stroke=HL, rx=3, id='Search-Field')
    s.circle(578, 28, 5, stroke=MUT, sw=1.3)
    s.line(582, 32, 586, 36, MUT, 1.3)
    s.text(594, 33, 'Search', 13, DM, 400, MUT)
    mono(s, 866, 33, 'CTRL K', 10, MUT2, anchor='end')
    s.end()
    s.g('Top-Bar-Site')
    mono(s, 1180, 33, 'SITE', 10, MUT, anchor='end')
    s.text(1190, 33, 'Northfield Works', 13, DM, 500, O)
    s.circle(1340, 28, 13, fill=N1, stroke=HL)
    s.text(1340, 32.5, 'VR', 10.5, DM, 600, SL, anchor='middle')
    button(s, 1364, 13, 'Ask Stamped', 'secondary', 'Button-Ask', h=30, size=12.5, w=0) if False else None
    s.end()
    s.end()

    # left nav
    s.g('Left-Nav')
    s.rect(0, 56, 220, 844, fill=N2, id='Left-Nav-Surface')
    s.line(220, 56, 220, 900, HL)
    nav=[('Overview',False),('Live Actions',True),('Plant Twin',False),('Ask',False),('Changes',False),('Activity',False),('Settings',False)]
    for i,(t,act) in enumerate(nav):
        y=76+i*42
        s.g('Nav-'+t.replace(' ','-'))
        if act:
            s.rect(12, y, 196, 34, fill=W, stroke=HL, rx=3, id='Nav-Active-Surface')
        s.rect(26, y+11, 12, 12, stroke=OR if act else MUT, sw=1.3, rx=2, id='Nav-Icon')
        s.text(50, y+22, t, 13.5, DM, 600 if act else 400, OR if act else SL)
        if t=='Live Actions':
            s.circle(190, y+17, 9, fill=OR, id='Nav-Count-Badge')
            s.text(190, y+20.5, '11', 9.5, DM, 600, W, anchor='middle')
        s.end()
    s.line(16, 820, 204, 820, HL)
    mono(s, 26, 846, 'SHIFT B  /  14:02 IST', 10, MUT)
    s.end()

    # main
    MX=252
    s.g('Page-Header')
    mono(s, MX, 92, 'CHANGES  /  QUENCH TANK QT-1', 10.5, MUT)
    s.text(MX, 128, 'Live Actions', 28, IT, 600, O, ls=-0.6)
    s.g('Page-Tabs')
    s.line(MX, 172, 1440-32, 172, HL)
    x=MX
    for t,act in [('Active (8)',True),('Needs a person (11)',False),('Verified (1)',False),('All findings (9)',False)]:
        w=len(t)*7.4+4
        s.text(x, 160, t, 14, DM, 600 if act else 400, O if act else MUT)
        if act: s.line(x, 171, x+w, 171, O, 2, id='Tab-Indicator')
        x+=w+28
    s.end()
    s.end()

    # action queue
    QW=640
    s.g('Live-Action-Queue')
    qy=196
    mono(s, MX, qy+14, 'ACTION QUEUE  /  SORTED BY URGENCY', 10, MUT)
    items=[('CP-22','Cool the quench oil to 67 C on QT-1','QT-1  /  Quality','Needs a decision',OR,True,'DUE 12:00 IST'),
           ('CP-23','Reduce furnace zone 2 drift on HT-2','HT-2  /  Uptime','Proposed',SL,False,'DUE THIS SHIFT'),
           ('CP-24','Rebalance press load on FP-1','FP-1  /  Throughput','Constraint',CO,False,'DUE TOMORROW'),
           ('CP-21','Hardness check after quench trial','F-1182  /  Quality','Verified improved',GR,False,'CLOSED')]
    for i,(cid,title,meta,st,c,sel,due) in enumerate(items):
        y=qy+30+i*112
        s.g(f'Queue-Item-{cid}')
        s.rect(MX, y, QW, 100, fill=W, stroke=O if sel else HL, sw=1.5 if sel else 1, rx=4, id='Queue-Item-Surface')
        status_dot(s, MX+22, y+26, c, 'Status-Dot')
        mono(s, MX+38, y+30, cid+'  /  '+meta.upper(), 10, MUT)
        mono(s, MX+QW-16, y+30, due, 10, MUT, anchor='end')
        s.text(MX+16, y+58, title, 16, IT, 600, O, ls=-0.2)
        pill(s, MX+16, y+68, st, c, id='Pill-State')
        s.end()
    s.end()

    # physics verification pane
    PX=MX+QW+24; PW=1440-32-PX
    s.g('Physics-Verification-Pane')
    py=226; ph=642
    s.rect(PX, py, PW, ph, fill=W, stroke=HL, rx=4, id='Pane-Surface')
    s.g('Pane-Header')
    mono(s, PX+24, py+32, 'CHANGE CP-22  /  PHYSICS VERIFICATION', 10, MUT)
    s.rect(PX+PW-24-150, py+18, 150, 24, fill=W, stroke=OR, rx=12, id='Pill-Outline')
    s.circle(PX+PW-24-150+13, py+30, 3, fill=OR)
    mono(s, PX+PW-24-150+24, py+34, 'AWAITING APPROVAL', 10, OR, ls=0.7)
    s.text(PX+24, py+68, 'Cool the quench oil to 67 C on QT-1', 22, IT, 600, O, ls=-0.4)
    s.line(PX, py+88, PX+PW, py+88, HL)
    s.end()
    s.g('Pane-Proposed-Write')
    mono(s, PX+24, py+118, 'PROPOSED WRITE  /  1-SHIFT TRIAL', 10, MUT)
    s.text(PX+24, py+164, '70.0 C', 30, PM, 500, MUT)
    s.line(PX+140, py+154, PX+172, py+154, SL, 1.5)
    s.poly([(PX+178, py+154),(PX+170, py+149),(PX+170, py+159)], SL)
    s.text(PX+192, py+164, '67.0 C', 30, PM, 500, O)
    s.end()
    s.g('Pane-Signed-Band')
    by=py+196
    bx=PX+24; bw=PW-48
    s.rect(bx, by, bw, 8, fill=N1, stroke=HL, rx=4, id='Band-Track')
    # band 62..76 mapped
    def bx_of(v):
        return bx + (v-60)/(78-60)*bw
    s.rect(bx_of(62), by, bx_of(76)-bx_of(62), 8, fill='#E8EDF3', id='Band-Signed-Range')
    s.line(bx_of(70), by-6, bx_of(70), by+14, MUT, 1.5, id='Marker-Current')
    s.line(bx_of(67), by-6, bx_of(67), by+14, OR, 2.5, id='Marker-Proposed')
    mono(s, bx, by+32, '60', 9.5, MUT)
    mono(s, bx_of(62), by+32, '62', 9.5, SL, anchor='middle')
    mono(s, bx_of(76), by+32, '76 C', 9.5, SL, anchor='middle')
    mono(s, bx+bw, by+32, '78', 9.5, MUT, anchor='end')
    s.text(PX+24, by+58, 'Grey marker: current 70.0 C.  Orange marker: proposed 67.0 C.', 12.5, DM, 400, SL)
    s.end()
    s.g('Pane-Physics-Checks')
    cy=py+296
    s.line(PX+24, cy-16, PX+PW-24, cy-16, HL)
    mono(s, PX+24, cy+4, 'PHYSICS CHECK  /  SIGNED LIMITS', 10, MUT)
    checks=[('Signed band 62 to 76 C','Inside band'),('Quality head signed limits','Signed 12 Nov'),('Hardness window 170 to 200 HB','Expected inside'),('Reversible within one shift','Yes')]
    for i,(a,b) in enumerate(checks):
        ry=cy+32+i*36
        s.g(f'Check-{i+1}')
        status_dot(s, PX+30, ry-4, GR, 'Status-Dot')
        s.text(PX+46, ry, a, 13.5, DM, 500, O)
        s.text(PX+PW-24, ry, b, 12.5, DM, 400, MUT, anchor='end')
        s.end()
    s.end()
    s.g('Pane-Expected-Result')
    ey=py+480
    s.line(PX+24, ey-14, PX+PW-24, ey-14, HL)
    mono(s, PX+24, ey+6, 'EXPECTED RESULT  /  MODELLED', 10, MUT)
    pill(s, PX+PW-24-92, ey-6, 'Modelled', SL, id='Pill-Modelled')
    s.text(PX+24, ey+36, 'Hardness', 13, DM, 500, SL)
    s.text(PX+150, ey+36, '170  ->  ~178 HB', 14, PM, 500, SL)
    s.text(PX+24, ey+62, 'Verification window', 13, DM, 500, SL)
    s.text(PX+190, ey+62, 'Next 14 matched lots', 13, DM, 400, O)
    s.end()
    s.g('Pane-Actions')
    ay=py+ph-66
    s.line(PX, ay-16, PX+PW, ay-16, HL)
    bx2=PX+24
    bx2 += button(s, bx2, ay, 'Approve trial', 'primary', 'Button-Approve', h=42, w=146)+12
    bx2 += button(s, bx2, ay, 'Inspect', 'secondary', 'Button-Inspect', h=42, w=100)+12
    button(s, bx2, ay, 'Reject', 'danger', 'Button-Reject', h=42, w=92)
    s.end()
    s.end()
    s.end()
    save(s, 'ui-04-workbench-screen-frame.svg')

u04()
