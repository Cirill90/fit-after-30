#!/usr/bin/env python3
"""Downloads selected Higgsfield clips and prepares local silent playback assets."""
from pathlib import Path
import json, subprocess, sys

root=Path(__file__).resolve().parent
manifest=json.loads((root/'Selected-Clips.json').read_text())['clips']
names=sys.argv[1:] or list(manifest)
if any(name not in manifest for name in names):
    raise ValueError('Unbekannte Bewegung')
raw=root.parent/'media'/'raw'
raw.mkdir(parents=True,exist_ok=True)
out=root/'web'/'assets'/'motion'
out.mkdir(parents=True,exist_ok=True)
for name in names:
    item=manifest[name]
    url=item['url']
    if not url.startswith('https://d8j0ntlcm91z4.cloudfront.net/') or not url.endswith('.mp4'):
        raise ValueError(f'Unbekannte Quelle für {name}')
    source=raw/f'{name}-selected.mp4'
    if not source.exists():
        subprocess.run(['curl','-L','--fail','--retry','3','--silent','--show-error','-o',str(source),url],check=True)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(source)]))
    if not any(s['codec_type']=='video' for s in info['streams']):
        raise RuntimeError(f'Kein Video: {name}')
    start=float(item.get('start',0)); end=float(item.get('end',5))
    if not (0<=start<end<=30):raise ValueError(f'Ungültiger Ausschnitt: {name}')
    pre=f'trim=start={start}:end={end},setpts=PTS-STARTPTS,fps=20,scale=720:-2:flags=lanczos'
    # Pingpong für Clips mit nur einer Teilbewegung; vollständige Wiederholungen laufen direkt.
    if item.get('pingpong', True):
        filt=f'[0:v]{pre},split[a][b];[b]reverse,setpts=PTS-STARTPTS[br];[a][br]concat=n=2:v=1:a=0,format=yuv420p[v]'
    else:
        filt=f'[0:v]{pre},format=yuv420p[v]'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(source),'-filter_complex',filt,'-map','[v]','-an','-c:v','libx264','-preset','medium','-crf','26','-movflags','+faststart',str(out/f'{name}.mp4')],check=True)
    poster_at=float(item.get('poster',(end-start)/2))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(poster_at),'-i',str(out/f'{name}.mp4'),'-frames:v','1','-q:v','5',str(out/f'{name}.jpg')],check=True)
    print(name, (out/f'{name}.mp4').stat().st_size)
