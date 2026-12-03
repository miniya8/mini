"""v4.0 정리: tools/삭제할_파일_목록.txt 에 적힌 옛 파일을 지움 (한 번만 돌리면 됨)
   python3 tools/cleanup_old_files.py        → 지울 목록만 보여 줌
   python3 tools/cleanup_old_files.py --yes  → 실제로 지움"""
import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); os.chdir(ROOT)
L = [l.strip() for l in open('tools/삭제할_파일_목록.txt', encoding='utf-8') if l.strip()]
have = [f for f in L if os.path.exists(f)]
print(f'지울 파일 {len(have)}개 (목록 {len(L)}개 중 지금 있는 것)')
if '--yes' not in sys.argv:
    for f in have[:20]: print('  ', f)
    print('지우려면: python3 tools/cleanup_old_files.py --yes'); sys.exit()
for f in have: os.remove(f)
for d in sorted({os.path.dirname(f) for f in have}, key=len, reverse=True):   # 비게 된 폴더도 정리
    try: os.rmdir(d)
    except OSError: pass
print('지웠어요 ✅')
