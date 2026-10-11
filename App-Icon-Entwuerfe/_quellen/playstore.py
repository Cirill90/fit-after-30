#!/usr/bin/env python3
"""Play-Store-Attrappe: Entwurf 2 zwischen Platzhalter-Icons in typischen Farben von Fitness-Apps (keine echten Marken)."""
import os, subprocess
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(OUT,'2-Kurzhantel')
# Platzhalter: Hintergrund, Motivfarbe, Motiv
GLYPH={'lauf':'<circle cx="60" cy="30" r="7"/><path d="M57,41 L50,59 M57,44 L66,51 M56,45 L46,50 M50,59 L61,64 L60,76 M50,59 L45,71 L35,72" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
 'flamme':'<path d="M54,24 C62,36 72,44 72,60 C72,72 64,82 54,82 C44,82 36,72 36,61 C36,50 44,46 46,36 C50,44 52,48 56,50 C58,42 56,32 54,24 Z"/>',
 'herz':'<path d="M54,78 C30,62 28,50 28,43 C28,34 35,28 43,28 C48,28 52,31 54,35 C56,31 60,28 65,28 C73,28 80,34 80,43 C80,50 78,62 54,78 Z"/>',
 'hantel':'<rect x="32" y="50" width="44" height="8" rx="4"/><rect x="24" y="38" width="10" height="32" rx="4"/><rect x="74" y="38" width="10" height="32" rx="4"/>',
 'blitz':'<path d="M60,22 L38,58 H53 L48,86 L72,48 H57 Z"/>'}
PLACE=[('#1F6BFF','#FFFFFF','lauf'),('#FF4B2B','#FFFFFF','flamme'),('#111111','#FFFFFF','blitz'),('#12306B','#FFFFFF','hantel'),
       ('#FFFFFF','#E53935','herz'),('#7B3FF2','#FFFFFF','lauf'),('#00A86B','#FFFFFF','hantel')]
def ph(x,y,s,c,i):
    bg,fg,g=c;cid=f'c{i}{x}{y}';g=GLYPH[g]
    if 'stroke-width' not in g:g=g.replace('<path','<path stroke="none"').replace('<rect','<rect stroke="none"').replace('<circle','<circle stroke="none"')
    return (f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s*.22}"/></clipPath>'
            f'<g clip-path="url(#{cid})"><rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{bg}"/>'
            f'<g transform="translate({x},{y}) scale({s/108})" fill="{fg}" stroke="{fg}">{g}</g></g>'
            + (f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s*.22}" fill="none" stroke="#DADCE0" stroke-width="1"/>' if bg=='#FFFFFF' else ''))
def ours(x,y,s,png,i):
    cid=f'o{i}{x}{y}'
    return f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s*.22}"/></clipPath><image xlink:href="{png}" x="{x}" y="{y}" width="{s}" height="{s}" clip-path="url(#{cid})"/>'
W,H=1500,760;S=92;GAP=112
s=[f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" font-family="Inter, sans-serif">',
   f'<rect width="{W/2}" height="{H}" fill="#FFFFFF"/><rect x="{W/2}" width="{W/2}" height="{H}" fill="#131314"/>']
rows=[('Jetzige Farbe (helles Lime)','icon-hell-512.png'),('Kräftiges Lime (Store-Fassung)','icon-kraeftig-512.png')]
for side in (0,1):
    x0=side*W/2+40;tc='#1F1F1F' if side==0 else '#E3E3E3';sub='#5F6368' if side==0 else '#A8ABB0'
    s.append(f'<text x="{x0}" y="56" font-size="28" font-weight="800" fill="{tc}">Play Store {"hell" if side==0 else "dunkel"}</text>')
    for r,(label,png) in enumerate(rows):
        y=110+r*320
        s.append(f'<text x="{x0}" y="{y}" font-size="19" font-weight="700" fill="{tc}">{label}</text>')
        for row in range(2):
            for col in range(6):
                i=row*6+col;x=x0+col*GAP;yy=y+25+row*135
                if (row,col)==(0,2): s.append(ours(x,yy,S,os.path.join(D,png),i));name='Fit After 30'
                else: s.append(ph(x,yy,S,PLACE[(i+r)%len(PLACE)],i));name=f'Fitness-App {chr(65+i)}'
                s.append(f'<text x="{x}" y="{yy+S+20}" font-size="13" fill="{tc}">{name}</text>')
s.append(f'<text x="40" y="{H-24}" font-size="13" fill="#5F6368">Andere Icons sind Platzhalter in typischen Farben von Fitness-Apps, keine echten Apps.</text></svg>')
p=os.path.join(OUT,'Playstore-Vergleich-Entwurf-2.svg');open(p,'w').write('\n'.join(s))
subprocess.run(['rsvg-convert','-o',p[:-4]+'.png',p],check=True)
