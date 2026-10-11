#!/usr/bin/env python3
"""Vorschaublatt: jeder Entwurf auf hellem und dunklem Startbildschirm, runde und Squircle-Maske, themed Icon, Kleingrösse."""
import os, subprocess
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES=[('1-Aufwaerts','Aufwärts'),('2-Kurzhantel','Kurzhantel'),('3-Neuer-Tag','Neuer Tag')]
SQ='M54,0 C92,0 108,16 108,54 C108,92 92,108 54,108 C16,108 0,92 0,54 C0,16 16,0 54,0 Z'  # Squircle
W,H=1500,1120
s=[f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" font-family="Inter, sans-serif">',
   '<defs><clipPath id="circ" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".3333"/></clipPath>'
   '<clipPath id="sq" clipPathUnits="objectBoundingBox"><path transform="translate(.16667 .16667) scale(0.0061728)" d="'+SQ+'"/></clipPath></defs>',
   f'<rect width="{W/2}" height="{H}" fill="#EEF1F8"/><rect x="{W/2}" width="{W/2}" height="{H}" fill="#0B0F1E"/>',
   '<text x="40" y="58" font-size="30" font-weight="800" fill="#16213D">Heller Modus</text>',
   f'<text x="{W/2+40}" y="58" font-size="30" font-weight="800" fill="#FFFFFF">Dunkler Modus</text>']
def img(path,x,y,size,clip):
    # Adaptive Icons: 108 dp, sichtbar sind 72 dp → Bild um 1.5 vergrössern, dann maskieren
    if clip=='circ':
        big=size*1.5;return f'<image xlink:href="{path}" x="{x-size*.25}" y="{y-size*.25}" width="{big}" height="{big}" clip-path="url(#circ)"/>'
    big=size*1.5;return f'<image xlink:href="{path}" x="{x-size*.25}" y="{y-size*.25}" width="{big}" height="{big}" clip-path="url(#sq)"/>'
def mono(path,x,y,size,dark):
    # Android-13-Themed-Icon: Hintergrund und Motivfarbe aus dem Hintergrundbild abgeleitet
    bg,fg=('#2E3550','#C9D3FF') if dark else ('#DCE3FF','#1F3A93')
    fid=f'f{x}{y}'
    return (f'<filter id="{fid}"><feFlood flood-color="{fg}"/><feComposite in2="SourceAlpha" operator="in"/></filter>'
            f'<circle cx="{x+size/2}" cy="{y+size/2}" r="{size/2}" fill="{bg}"/>'
            f'<image xlink:href="{path}" x="{x-size*.25}" y="{y-size*.25}" width="{size*1.5}" height="{size*1.5}" filter="url(#{fid})"/>')
for i,(d,label) in enumerate(NAMES):
    y=110+i*330
    for side,mode in ((0,'hell'),(1,'dunkel')):
        x0=side*W/2+40;tc='#16213D' if side==0 else '#FFFFFF';sub='#7D8598' if side==0 else '#8A93AD'
        full=os.path.join(OUT,d,f'icon-{mode}.svg')
        s.append(f'<text x="{x0}" y="{y+20}" font-size="22" font-weight="800" fill="{tc}">{i+1} · {label}</text>')
        s.append(img(full,x0,y+45,170,'circ'));s.append(img(full,x0+200,y+45,170,'sq'))
        s.append(mono(os.path.join(OUT,d,'android','monochrom.png'),x0+400,y+75,110,side==1))
        s.append(img(full,x0+550,y+95,72,'circ'));s.append(img(full,x0+640,y+107,48,'circ'))
        for tx,t in ((x0+85,'rund'),(x0+285,'Squircle'),(x0+455,'Themed Icon'),(x0+620,'72 / 48 px')):
            s.append(f'<text x="{tx}" y="{y+250}" font-size="15" text-anchor="middle" fill="{sub}">{t}</text>')
s.append('</svg>')
p=os.path.join(OUT,'Vorschau-alle-Entwuerfe.svg');open(p,'w').write('\n'.join(s))
subprocess.run(['rsvg-convert','-o',p[:-4]+'.png',p],check=True)
