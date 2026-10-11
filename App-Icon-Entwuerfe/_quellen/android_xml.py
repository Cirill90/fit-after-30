#!/usr/bin/env python3
"""Schreibt Entwurf 2 („Kurzhantel“) als Android-Adaptive-Icon in das App-Projekt.
Hell = kräftiges Lime (drawable/), Dunkel = Nachtblau (drawable-night/), dazu die monochrome Ebene für Themed Icons."""
import os, sys
sys.path.insert(0,os.path.dirname(__file__))
from icons import DB_GROUP,DB_RECTS,DB_SPARKS,DB_COLORS
RES=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'../../fit-after-30/android/app/src/main/res')
NS='xmlns:android="http://schemas.android.com/apk/res/android"'
HEAD='<?xml version="1.0" encoding="utf-8"?>\n<!-- Erzeugt von App-Icon-Entwuerfe/_quellen/android_xml.py, nicht von Hand ändern -->\n'
def vec(body,extra=''):
    return HEAD+f'<vector {NS}{extra} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n{body}</vector>\n'
def rrect(x,y,w,h,r):
    return (f'M{x+r},{y}h{w-2*r:g}a{r},{r} 0 0,1 {r},{r}v{h-2*r:g}a{r},{r} 0 0,1 -{r},{r}'
            f'h-{w-2*r:g}a{r},{r} 0 0,1 -{r},-{r}v-{h-2*r:g}a{r},{r} 0 0,1 {r},-{r}z')
def background(mode):
    (g0,g1),_=DB_COLORS[mode]
    body=(' <path android:pathData="M0,0h108v108h-108z">\n  <aapt:attr name="android:fillColor">\n'
          f'   <gradient android:type="linear" android:startX="0" android:startY="0" android:endX="108" android:endY="108" android:startColor="{g0}" android:endColor="{g1}"/>\n'
          '  </aapt:attr>\n </path>\n')
    return vec(body,' xmlns:aapt="http://schemas.android.com/aapt"')
def foreground(mode,mono=False):
    _,col=DB_COLORS[mode]
    if mono: col={k:'#FF000000' for k in col}
    G=DB_GROUP;(px,py),(tx,ty)=G['pivot'],G['translate']
    body=(f' <group android:pivotX="{px}" android:pivotY="{py}" android:rotation="{G["rotate"]}" android:scaleX="{G["scale"]}" android:scaleY="{G["scale"]}"'
          f' android:translateX="{tx}" android:translateY="{ty}">\n')
    body+=''.join(f'  <path android:fillColor="{col[k]}" android:pathData="{rrect(x,y,w,h,r)}"/>\n' for k,x,y,w,h,r in DB_RECTS)
    body+=' </group>\n'
    body+=''.join(f' <path android:strokeColor="{col["spark"]}" android:strokeWidth="4" android:strokeLineCap="round" android:pathData="{d}"/>\n' for d in DB_SPARKS)
    return vec(body)
ADAPTIVE=HEAD+f'''<adaptive-icon {NS}>
 <background android:drawable="@drawable/ic_launcher_background"/>
 <foreground android:drawable="@drawable/ic_launcher_foreground"/>
 <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>
</adaptive-icon>
'''
def write(rel,text):
    p=os.path.join(RES,rel);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w').write(text);print(rel)
if __name__=='__main__':
    write('drawable/ic_launcher_background.xml',background('kraeftig'))
    write('drawable/ic_launcher_foreground.xml',foreground('kraeftig'))
    write('drawable-night/ic_launcher_background.xml',background('dunkel'))
    write('drawable-night/ic_launcher_foreground.xml',foreground('dunkel'))
    write('drawable/ic_launcher_monochrome.xml',foreground('kraeftig',mono=True))
    write('mipmap-anydpi-v26/ic_launcher.xml',ADAPTIVE)
