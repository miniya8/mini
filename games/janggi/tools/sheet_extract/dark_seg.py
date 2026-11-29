from darkbg import *
import pickle
from PIL import Image, ImageDraw
SHEETS = {
 'medieval': {'P':'486bf1ca','K':'91016ae8','A':'00af8a46','C':'98213d7e','H':'c19f9966','E':'27d6a681','R':'e5f4411e'},
 'stock':    {'P':'1162f94e','R':'4d163894','H':'57c417a8','E':'4f43f6bd','C':'9b2375ec','K':'217e38d8','A':'0a2cb0bd'},
}
allres = {}
for pack, m in SHEETS.items():
    for t, sid in m.items():
        res, rows = process_sheet(sid)
        allres[(pack, t)] = res
        print(pack, t, len(rows), {k: len([f for f in v if f]) for k, v in res.items()})
pickle.dump(allres, open('dark_seg.pkl', 'wb'))
# 확인용 컨택트 시트
for pack in SHEETS:
    rowsimg = []
    for t in 'KRCEHAP':
        d = allres[(pack, t)]
        fl = [(ph[:2] + str(k), f) for ph, frs in d.items() for k, f in enumerate(frs)]
        W = sum((f['img'].shape[1] if f else 20) + 4 for _, f in fl) + 30
        H = max(f['img'].shape[0] for _, f in fl if f) + 16
        im = Image.new('RGBA', (W, H), (90, 90, 110, 255)); dr = ImageDraw.Draw(im); x = 24; dr.text((2, 2), t, fill=(200, 255, 200), font=F)
        for l, f in fl:
            if f: im.alpha_composite(Image.fromarray(f['img']), (x, 14))
            dr.text((x, 0), l, fill=(255, 255, 0), font=F); x += (f['img'].shape[1] if f else 20) + 4
        rowsimg.append(im)
    W = max(i.width for i in rowsimg); H = sum(i.height + 3 for i in rowsimg)
    S = Image.new('RGB', (W, H)); y = 0
    for i in rowsimg: S.paste(i, (0, y)); y += i.height + 3
    if S.width > 1800: S = S.resize((1800, int(S.height * 1800 / S.width)))
    S.save(f'dark_{pack}.jpg', quality=85); print(pack, S.size)
