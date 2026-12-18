"""Map review events to audio seconds from a review ZIP or OBS seconds using visible markers. Standard Python 3."""
import argparse,json
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('review',type=Path)
p.add_argument('markers',type=float,nargs='*',help='OBS seconds for each SYNC flash in order')
args=p.parse_args()
import zipfile
voice=zipfile.is_zipfile(args.review)
if voice:
    if args.markers:p.error('Do not add OBS offsets to a voice session')
    with zipfile.ZipFile(args.review) as z:
        if z.getinfo('review.json').file_size>64000000:p.error('Oversized event log')
        log=json.loads(z.read('review.json'))
        audio=log['audio']
        if audio['filename'] not in ('voice.webm','voice.m4a','voice.ogg','voice.bin'):p.error('Unknown media filename')
        if not 0<z.getinfo(audio['filename']).file_size<512000000:p.error('Invalid media size')
        dest=args.review.with_suffix('.'+audio['filename'])
        with dest.open('xb') as stream:
            stream.write(z.read(audio['filename']))
        audio['local_file']=str(dest)
else:
    log=json.loads(args.review.read_text())
events=log['events']
times=[e['t'] for e in events if e['kind']=='sync']
if not voice and (not times or len(times)!=len(args.markers)): p.error('Supply one video time per sync marker')
if any(b<=a for xs in [times,args.markers] for a,b in zip(xs,xs[1:])):p.error('Check marker order')
def video(t):
    i=sum(x<=t for x in times)-1
    if i<0 or i==len(times)-1:
        i=max(0,i)
        return round(args.markers[i]+(t-times[i])/1000,3)
    return round(args.markers[i]+(t-times[i])*(args.markers[i+1]-args.markers[i])/(times[i+1]-times[i]),3)
for e in events:
    if voice:
        start,end=audio['startMs'],audio['endMs']
        e['audio_s']=round((e['t']-start)/1000,3) if start<=e['t']<=end else None
        e['audio_overlap']=e.get('end',e['t'])>=start and e['t']<=end
        if e['kind']=='stroke':
            e['audio_end_s']=round((e['end']-start)/1000,3) if start<=e['end']<=end else None
    else:
        e['video_s']=video(e['t'])
    if e['kind']!='stroke':continue
    if not voice:e['video_end_s']=video(e['end'])
    xs,ys=zip(*[pt[:2] for pt in e['points']])
    e['candidates']=[]
    for target in e['targets']:
        x,y,w,h=target['box']
        inside=lambda a,b:x<=a<=x+w and y<=b<=y+h
        flags=[name for name,hit in [('start',inside(xs[0],ys[0])),('end',inside(xs[-1],ys[-1])),('path',any(inside(a,b) for a,b in zip(xs,ys))),('center_in_bounds',min(xs)<=x+w/2<=max(xs) and min(ys)<=y+h/2<=max(ys))] if hit]
        if flags:e['candidates'].append([target['id'],flags])
print(json.dumps(log,ensure_ascii=False))
