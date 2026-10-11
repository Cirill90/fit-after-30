#!/usr/bin/env python3
"""Erzeugt die drei App-Icon-Entwürfe (hell/dunkel) als SVG und PNG.
Raster 108x108 dp wie ein Android-Adaptive-Icon; Motiv innerhalb der sicheren Zone (Kreis r=33 um 54,54)."""
import math, os, subprocess
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(OUT,'_quellen')
BLUE,INK,LIME='#2255F5','#16213D','#DCFB86'

def arc(cx,cy,r,a0,a1):
    # Bogen im Uhrzeigersinn (SVG-Koordinaten) von a0 nach a1 (Grad, 0 = rechts)
    p=lambda a:(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a)))
    (x0,y0),(x1,y1)=p(a0),p(a1);large=1 if (a1-a0)%360>180 else 0
    return f'M{x0:.2f},{y0:.2f} A{r},{r} 0 {large} 1 {x1:.2f},{y1:.2f}'

def grad(id,a,b):
    return f'<linearGradient id="{id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'

# ---------- Entwurf 1: „Aufwärts“ – die Marke „30“ mit Pfeil nach oben rechts (wie das Logo in der App)
# Ziffern etwas nach links unten, damit der Pfeil oben rechts in der sicheren Zone bleibt
THREE='M28.5,51.2 C30.3,47.8 33.2,46 36.3,46 C40.4,46 43.2,48.8 43.2,52.9 C43.2,57.3 40.1,60.2 35.4,60.5 M35.4,60.5 C40.7,60.5 44.1,63.6 44.1,68.1 C44.1,72.6 40.7,75.2 36.4,75.2 C33.1,75.2 30.2,73.6 28.3,70.8'
ZERO='M60.5,46 C65.5,46 69.5,50.5 69.5,55.5 V65.7 C69.5,70.7 65.5,75.2 60.5,75.2 C55.5,75.2 51.5,70.7 51.5,65.7 V55.5 C51.5,50.5 55.5,46 60.5,46 Z'
ARROW='M71.5,41 L79.5,33 M73.5,33 H79.5 V39'
def d1(mode,part):
    fg_digit,ring,arr=('#FFFFFF','#FFFFFF',LIME) if mode=='hell' else ('#F2F5FF','#F2F5FF',LIME)
    bg=grad('g',*(('#3A6CFF','#1A42D2') if mode=='hell' else ('#141D3D','#070B1C')))
    if part=='mono': fg_digit=ring=arr='#000000'
    b=f'<defs>{bg}</defs><rect width="108" height="108" fill="url(#g)"/>'
    f=(f'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'
       f'<path d="{THREE}" stroke="{fg_digit}" stroke-width="8"/>'
       f'<path d="{ZERO}" stroke="{ring}" stroke-width="8"/>'
       f'<path d="{ARROW}" stroke="{arr}" stroke-width="6.5"/></g>')
    return b,f

# ---------- Entwurf 2: „Kurzhantel“ – schräg nach oben zeigende Hantel mit Aufwärtsbewegung
# Gemeinsame Daten für SVG und Android-VectorDrawable (android_xml.py)
DB_GROUP=dict(pivot=(54,57),rotate=-32,scale=.9,translate=(0,1))  # = translate(54 58) scale(.9) rotate(-32) translate(-54 -57)
DB_RECTS=[('bar',36,54,36,6,3),('inner',30,42,8,30,3.5),('inner',70,42,8,30,3.5),('outer',23,47,6.5,20,3),('outer',78.5,47,6.5,20,3)]
DB_SPARKS=['M70,34 L73.5,30.5','M76,39.5 L80.5,38','M63.5,30.5 L64.5,25.5']
DB_COLORS={'kraeftig':(('#D8FF4F','#9FDC1E'),dict(outer=INK,inner=BLUE,bar=INK,spark=BLUE)),
           'hell':(('#E9FDA8','#BFEB55'),dict(outer=INK,inner=BLUE,bar=INK,spark=BLUE)),
           'dunkel':(('#141D3D','#070B1C'),dict(outer=LIME,inner='#7C9BFF',bar='#EEF2FF',spark=LIME))}
def d2(mode,part):
    (g0,g1),col=DB_COLORS[mode]
    if part=='mono': col={k:'#000000' for k in col}
    b=f'<defs>{grad("g",g0,g1)}</defs><rect width="108" height="108" fill="url(#g)"/>'
    G=DB_GROUP;(px,py),(tx,ty)=G['pivot'],G['translate']
    f=f'<g transform="translate({px+tx} {py+ty}) scale({G["scale"]}) rotate({G["rotate"]}) translate({-px} {-py})">'
    f+=''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{col[k]}"/>' for k,x,y,w,h,r in DB_RECTS)+'</g>'
    f+=f'<g fill="none" stroke="{col["spark"]}" stroke-width="4" stroke-linecap="round">'+''.join(f'<path d="{d}"/>' for d in DB_SPARKS)+'</g>'
    return b,f

# ---------- Entwurf 3: „Neuer Tag“ – Läufer vor aufgehender Sonne
# Läufer nach rechts: Kopf, Rumpf, angewinkelte Arme, Schrittstellung
FIG='M58,42 L51,59.5 M58,44.5 L66.5,51 L73.5,45 M56.5,45.5 L47.5,50 L42,43.5 M51,59.5 L62.5,63.5 L61,76.5 M51,59.5 L46,71 L35,72.5'
HEAD=(62.5,30.5)
SUN=(55,51,21)
FIGT='translate(54 54) scale(.9) translate(-54 -54)'
def d3(mode,part):
    if mode=='hell': bg=grad('g','#FFFFFF','#E4EAFB');sun,fig=LIME,BLUE
    else: bg=grad('g','#1B2754','#070B1C');sun,fig=BLUE,LIME
    if part=='mono': sun,fig='none','#000000'
    b=f'<defs>{bg}</defs><rect width="108" height="108" fill="url(#g)"/>'
    f=(f'<g transform="{FIGT}"><circle cx="{SUN[0]}" cy="{SUN[1]}" r="{SUN[2]}" fill="{sun}"/>'
       f'<path d="{FIG}" fill="none" stroke="{fig}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>'
       f'<circle cx="{HEAD[0]}" cy="{HEAD[1]}" r="7" fill="{fig}"/></g>')
    # Themed Icon (einfarbig): nur der Läufer, die Sonne würde als Fläche die Figur verdecken
    return b,f

DESIGNS={'1-Aufwaerts':d1,'2-Kurzhantel':d2,'3-Neuer-Tag':d3}
svg=lambda body,vb='0 0 108 108':f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>'

STORE_VB='18 18 72 72'  # Store-Icon: nur der auf dem Gerät sichtbare Bereich (72 dp), Google rundet selbst ab
def store(name,b,f,d):
    p=os.path.join(d,f'_store-{name}.svg');open(p,'w').write(svg(b+f,STORE_VB))
    for n in (512,1024):png(p,os.path.join(d,f'icon-{name}-{n}.png'),n)
    os.remove(p)
def png(svgfile,pngfile,size):
    subprocess.run(['rsvg-convert','-w',str(size),'-h',str(size),'-o',pngfile,svgfile],check=True)

def build():
    for name,fn in DESIGNS.items():
        d=os.path.join(OUT,name);os.makedirs(os.path.join(d,'android'),exist_ok=True)
        for mode in ('hell','dunkel'):
            b,f=fn(mode,'full')
            full=os.path.join(d,f'icon-{mode}.svg');open(full,'w').write(svg(b+f))
            store(mode,b,f,d)
            # Android-Adaptive-Icon: Ebenen 432 px (= 108 dp bei xxxhdpi)
            for layer,body in (('hintergrund',b),('vordergrund',f)):
                p=os.path.join(d,'android',f'{mode}-{layer}.svg');open(p,'w').write(svg(body));png(p,p[:-4]+'.png',432)
        _,m=fn('hell','mono')
        p=os.path.join(d,'android','monochrom.svg');open(p,'w').write(svg(m));png(p,p[:-4]+'.png',432)
def build_store():
    # Kräftigere Lime-Fassung von Entwurf 2 für den Play Store (hebt sich auch auf weissem Hintergrund ab)
    d=os.path.join(OUT,'2-Kurzhantel');b,f=d2('kraeftig','full')
    full=os.path.join(d,'icon-kraeftig.svg');open(full,'w').write(svg(b+f))
    store('kraeftig',b,f,d)
    for layer,body in (('hintergrund',b),('vordergrund',f)):
        p=os.path.join(d,'android',f'kraeftig-{layer}.svg');open(p,'w').write(svg(body));png(p,p[:-4]+'.png',432)
if __name__=='__main__': build();build_store()
