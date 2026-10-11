#!/usr/bin/env python3
# Überträgt die gerenderten Atlanten aus out/atlas in die App:
#   web/figures/<übung>.webp        Bildraster für die Animation
#   web/figures/<übung>-still.webp  kleines Standbild für Listen
#   web/figure-data.js              Bildanzahl, Raster, Dauer und Standbild-Phase
import json, pathlib, subprocess, sys
studio = pathlib.Path(__file__).resolve().parent
web = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else studio.parent / 'fit-after-30' / 'web')
atlas, dest = studio / 'out' / 'atlas', web / 'figures'
dest.mkdir(parents=True, exist_ok=True)
data = {}
for meta_file in sorted(atlas.glob('*.json')):
    ex = meta_file.stem
    meta = json.loads(meta_file.read_text())
    n, cols, size = meta['n'], meta['cols'], meta['size']
    png = atlas / f'{ex}-{n}-{cols}-{size}.png'
    subprocess.run(['magick', png, '-quality', '78', '-define', 'webp:alpha-quality=85', '-define', 'webp:method=6', dest / f'{ex}.webp'], check=True)
    i = round(meta['still'] * n) % n
    subprocess.run(['magick', png, '-crop', f'{size}x{size}+{(i % cols) * size}+{(i // cols) * size}', '+repage',
                    '-resize', '220x220', '-quality', '82', dest / f'{ex}-still.webp'], check=True)
    data[ex] = {'n': n, 'cols': cols, 'size': size, 'dur': meta['dur'], 'still': meta['still']}
    print(f'{ex}: {n} Bilder, {(dest / f"{ex}.webp").stat().st_size // 1024} KB')
(web / 'figure-data.js').write_text('// Automatisch erzeugt von 3D-Studio/export-app.py – nicht von Hand bearbeiten.\nwindow.FigureData=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='utf-8')
