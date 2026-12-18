"""Render a Concepts review board from a flow manifest. Requires Pillow >=10.1."""
import argparse, json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

def render(path, columns):
    root = path.resolve().parent
    manifest = json.loads(path.read_text(encoding='utf-8'))
    version, rows = manifest['version'], manifest['screens']
    ids = {row['id'] for row in rows}
    if not rows or len(ids) != len(rows) or not re.fullmatch(r'v[0-9]+', version):
        raise ValueError('Expected vNN version and unique nonempty screen list')
    for row in rows:
        if set(row['next'].values()) - ids:
            raise ValueError('Unknown destination in ' + row['id'])
        if not (root / row['png']).resolve().is_relative_to(root):
            raise ValueError('Image outside project')
    width = 2100 if columns == 1 else 1120
    for offset in range(0, len(rows), columns):
        group = rows[offset:offset+columns]
        canvas = Image.new('RGB', (width*len(group)+120, 2440), '#f3f5f8')
        draw = ImageDraw.Draw(canvas)
        def label(x,y,s,size,color):
            font = ImageFont.load_default(size=size)
            try:
                font = ImageFont.truetype('DejaVuSans.ttf', size)
            except OSError:
                pass
            if draw.textlength(s,font=font)>width-96:
                raise ValueError('Shorten board label: '+s)
            draw.text((x,y),s,font=font,fill=color)
        for i,row in enumerate(group):
            x = 108+i*width
            label(x,66,version+'   /   '+row['id'],36,'#17635b')
            label(x,128,row['title'],46,'#152637')
            with Image.open(root/row['png']) as im:
                scale = min((width-96)/im.width,1820/im.height)
                pic = im.convert('RGBA').resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
                canvas.paste(pic,(x+(width-96-pic.width)//2,235),pic)
            draw.line((x,2140,x+width-96,2140),fill='#bac6ce',width=3)
            label(x,2170,'Next   /   '+(', '.join(dict.fromkeys(row['next'].values())) or 'End'),32,'#415669')
        dest = root/f'{version}-board-{offset//columns+1:02d}.png'
        canvas.save(dest)
        print(dest)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest',type=Path)
    parser.add_argument('--columns',type=int,choices=(1,2,3),default=3)
    args = parser.parse_args()
    render(args.manifest,args.columns)
