from darkbg import *
import pickle
from PIL import Image, ImageDraw
IDS = {'chibi1': 'b794cd74', 'chibi5': 'c158a3d0', 'chibi2': '9f4a09af', 'chibi4': '59b62b4e', 'chibi3': '196fd84e'}
PH = [('transform', 5), ('move', 5), ('attack', 6), ('ranged', 5), ('hit', 5), ('death', 4), ('revert', 4)]
import darkbg
res = {}
for n, sid in IDS.items():
    darkbg.PH7 = [('attack', 5) if (p[0] == 'attack' and n == 'chibi4') else p for p in PH]
    r, rows = process_sheet(sid, x_min=242)
    res[n] = r
    print(n, len(rows), {k: len([f for f in v if f]) for k, v in r.items()})
pickle.dump(res, open('chibi_seg.pkl', 'wb'))
rowsimg = []
for name, d in res.items():
    fl = [(ph[:2] + str(k), f) for ph, frs in d.items() for k, f in enumerate(frs)]
    W = sum((f['img'].shape[1] if f else 20) + 4 for _, f in fl) + 30
    H = max(f['img'].shape[0] for _, f in fl if f) + 16
    im = Image.new('RGBA', (W, H), (90, 90, 110, 255)); dr = ImageDraw.Draw(im); x = 24
    for l, f in fl:
        if f: im.alpha_composite(Image.fromarray(f['img']), (x, 14))
        dr.text((x, 0), l, fill=(255, 255, 0), font=F); x += (f['img'].shape[1] if f else 20) + 4
    rowsimg.append(im)
W = max(i.width for i in rowsimg); H = sum(i.height + 3 for i in rowsimg)
S = Image.new('RGB', (W, H)); y = 0
for i in rowsimg: S.paste(i, (0, y)); y += i.height + 3
S = S.resize((1800, int(S.height * 1800 / S.width))); S.save('chibi.jpg', quality=85); print(S.size)
