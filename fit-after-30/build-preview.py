#!/usr/bin/env python3
# Erstellt eine einzelne HTML-Datei mit eingebettetem CSS und JavaScript für die Browser-Vorschau.
import pathlib,re,base64,json
root=pathlib.Path(__file__).parent
web=root/'web'
html=(web/'index.html').read_text(encoding='utf-8')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(web/'style.css').read_text(encoding='utf-8')+'</style>')
html=re.sub(r'<script src="([\w.-]+)"></script>',lambda m:'<script>'+(web/m.group(1)).read_text(encoding='utf-8')+'</script>',html)
mime={'.mp4':'video/mp4','.jpg':'image/jpeg'}
motion={f.name:'data:'+mime[f.suffix]+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted((web/'assets'/'motion').iterdir()) if f.suffix in mime}
# Fotos für den Plus-Hinweis (0.95)
promo={f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted((web/'assets'/'promo').glob('*.webp'))}
html=html.replace('<script>','<script>window.MotionSrc='+json.dumps(motion)+';window.PromoSrc='+json.dumps(promo)+';</script><script>',1)
out=root.parent/'outputs'/'Fit-After-30-Vorschau.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html,encoding='utf-8')
print(out)
