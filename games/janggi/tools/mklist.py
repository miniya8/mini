"""그림 목록 만들기: python3 mklist.py files.json(list_files 결과의 files) 출력.js  — 그림을 바꾸거나 추가·삭제할 때마다 다시 만들 것"""
import json,sys
F=json.load(open(sys.argv[1])); skip={'main_bg.webp','main_wide.webp','main_tall.webp','icon192.png','icon512.png','share.jpg'}
import re; plain=re.compile(r'/ui/(btn_|frame_|bg_)')
o={x['path']:'%d:%s'%(x['size'],x['sha256'][:10]) for x in F if x['path'].startswith('assets/images/') and x['path'].split('/')[-1] not in skip and not plain.search(x['path'])}
open(sys.argv[2],'w').write('/* v4.65 그림 목록 (자동 생성: tools/mklist.py) — 경로: 크기:내용표시. 그림을 바꾸면 꼭 다시 만들기 */\nwindow.MJ = window.MJ || {};\nMJ.FILELIST = '+json.dumps(o,separators=(',',':')).replace('",','",\n')+';\n')
print(len(o),sum(int(v.split(':')[0]) for v in o.values())/1e6)
