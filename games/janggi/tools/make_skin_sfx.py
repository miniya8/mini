"""스킨별 효과음 (Mixkit 무료 효과음, https://mixkit.co/free-sound-effects/)
원본: tools/sfx_sources/<번호>.mp3 → 앞쪽 무음 자르고, 길이 맞추고, 끝을 부드럽게, 크기 맞춰 저장
결과: assets/audio/sfx/{종류}_{스킨}[_{기물}].mp3   (종류: transform 변신 · move 이동 · capture 명중 · dance 대기 댄스)
python3 tools/make_skin_sfx.py
"""
import numpy as np, subprocess, os
SR = 44100
D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, 'sfx_sources'); OUT = os.path.join(D, '..', 'assets', 'audio', 'sfx')
# 이름: (Mixkit 번호, 최대 길이 초, 크기 dB)
LIST = {
  # 케이팝 아이돌
  'transform_idol': (2633, 1.3, -3), 'move_idol': (3083, 0.7, -6), 'capture_idol': (2353, 1.0, -3), 'dance_idol': (2986, 2.2, -8),
  # KOF
  'transform_kof': (2596, 1.1, -3), 'move_kof': (2142, 0.5, -4), 'capture_kof': (2155, 0.8, -1),
  'capture_kof_C': (1704, 1.2, -2), 'capture_kof_H': (2589, 1.1, -3), 'capture_kof_E': (2589, 1.1, -3),
  # 스트리트파이터
  'transform_fighters': (2596, 1.0, -4), 'move_fighters': (2141, 0.5, -4), 'capture_fighters': (2047, 0.8, -1), 'capture_fighters_C': (2589, 1.1, -2),
  # 드래곤볼
  'transform_saiyans': (2343, 1.3, -3), 'move_saiyans': (1492, 0.7, -4), 'capture_saiyans': (1287, 1.2, -2),
  # 원피스
  'transform_pirates': (2066, 1.0, -5), 'move_pirates': (2894, 0.6, -5), 'capture_pirates': (2198, 0.9, -1),
  'capture_pirates_C': (1694, 1.1, -2), 'capture_pirates_R': (2789, 1.0, -2),
  # 중세 기사단
  'transform_medieval': (226, 1.4, -4), 'move_medieval': (1506, 0.6, -4), 'capture_medieval': (2765, 0.9, -2),
  'capture_medieval_C': (2809, 1.3, -2), 'capture_medieval_H': (1491, 0.8, -3),
  # 주식 트레이더
  'transform_stock': (1999, 1.1, -4), 'move_stock': (3183, 0.7, -5), 'capture_stock': (1989, 0.9, -2), 'capture_stock_C': (1714, 1.2, -3),
  # 판타지 기사단
  'transform_fantasy': (873, 1.2, -4), 'move_fantasy': (1463, 0.7, -5), 'capture_fantasy': (2793, 0.9, -2), 'capture_fantasy_C': (1338, 1.3, -2),
  # 메카닉 · 삼국 무장 (합성음 대신)
  'move_mecha': (2650, 0.7, -4), 'capture_mecha': (1681, 0.9, -3),
  'move_warlord': (1476, 0.6, -4), 'capture_warlord': (2762, 0.9, -2),
  # 현대군인
  'transform_modern': (2780, 1.3, -3), 'move_modern': (1668, 0.6, -5), 'capture_modern': (1662, 0.8, -1),
  'capture_modern_C': (2800, 1.3, -2), 'capture_modern_E': (1702, 1.3, -2), 'capture_modern_H': (1700, 1.0, -2), 'move_modern_H': (2650, 0.8, -4),
  # 조선병사
  'transform_joseon': (2785, 1.4, -4), 'move_joseon': (461, 0.8, -5), 'capture_joseon': (2765, 0.9, -2),
  'capture_joseon_C': (2809, 1.3, -2), 'capture_joseon_H': (2771, 0.9, -3), 'capture_joseon_E': (2769, 0.8, -3), 'move_joseon_H': (77, 0.9, -4),
  # 변신 소리가 없던 스킨
  'transform_warlord': (2785, 1.3, -4), 'transform_mecha': (2596, 1.1, -3),
  # 축구대표
  'transform_soccer': (615, 0.9, -5), 'move_soccer': (2083, 0.6, -4), 'capture_soccer': (2099, 0.8, -1),
  'capture_soccer_R': (2108, 0.8, -1), 'capture_soccer_C': (2108, 0.8, -1), 'capture_soccer_E': (2108, 0.8, -1), 'capture_soccer_H': (2108, 0.8, -1),
  'dance_soccer': (2089, 1.2, -8),
  # 아이돌 스타
  'transform_idolstar': (2633, 1.3, -3), 'move_idolstar': (3083, 0.7, -6), 'capture_idolstar': (2353, 1.0, -3), 'dance_idolstar': (2986, 2.2, -9),
  'capture_idolstar_C': (2986, 1.2, -4), 'capture_idolstar_E': (2353, 1.0, -3), 'capture_idolstar_H': (2633, 1.0, -4),
  # 무협 전설
  'transform_wuxia': (2785, 1.4, -4), 'move_wuxia': (2142, 0.5, -5), 'capture_wuxia': (2155, 0.8, -1),
  'capture_wuxia_C': (2765, 0.9, -2), 'capture_wuxia_E': (1704, 1.2, -2), 'capture_wuxia_H': (2589, 1.1, -3), 'dance_wuxia': (461, 0.9, -10),
  # 건담
  'transform_gundam': (2596, 1.2, -2), 'move_gundam': (2650, 0.7, -4), 'capture_gundam': (1681, 0.9, -2),
  'capture_gundam_C': (1338, 1.2, -2), 'capture_gundam_E': (1338, 1.1, -3), 'capture_gundam_H': (1287, 1.0, -3), 'dance_gundam': (2650, 0.8, -10),
  # 마법사
  'transform_wizard': (873, 1.3, -3), 'move_wizard': (1463, 0.7, -5), 'capture_wizard': (2793, 0.9, -2),
  'capture_wizard_C': (1338, 1.3, -2), 'capture_wizard_H': (1287, 1.1, -3), 'capture_wizard_E': (2589, 1.1, -3), 'dance_wizard': (2633, 1.2, -9),
  # 블리치
  'transform_bleach': (2785, 1.3, -3), 'move_bleach': (2142, 0.5, -5), 'capture_bleach': (2155, 0.8, -1),
  'capture_bleach_C': (2765, 1.0, -2), 'capture_bleach_E': (1704, 1.1, -3), 'capture_bleach_H': (2589, 1.0, -3), 'dance_bleach': (461, 0.9, -10),
  # 한국 요괴
  'transform_yokai': (873, 1.4, -3), 'move_yokai': (1463, 0.7, -5), 'capture_yokai': (2793, 0.9, -2),
  'capture_yokai_C': (1338, 1.2, -3), 'capture_yokai_E': (2589, 1.1, -3), 'capture_yokai_H': (1287, 1.0, -3), 'dance_yokai': (2633, 1.2, -10),
  # 기 워리어즈 Z
  'transform_kiwarriors': (2596, 1.4, -2), 'move_kiwarriors': (2142, 0.5, -5), 'capture_kiwarriors': (2099, 0.8, -1),
  'capture_kiwarriors_C': (2765, 1.2, -2), 'capture_kiwarriors_E': (1338, 1.1, -3), 'capture_kiwarriors_H': (1287, 1.0, -3), 'dance_kiwarriors': (2650, 0.9, -10),
  # 대기 댄스 기본
  'dance': (3083, 1.0, -8),
}
def load(i):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(SRC, f'{i}.mp3'), '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return (np.frombuffer(raw, '<i2').reshape(-1, 2).T / 32768).astype(np.float32)
for name, (i, dur, db) in LIST.items():
    x = load(i)
    env = np.abs(x).max(0); on = np.where(env > env.max() * 0.06)[0]
    s0 = max(0, (on[0] if len(on) else 0) - int(SR * 0.01))
    x = x[:, s0:s0 + int(SR * dur)]
    f = min(x.shape[1] // 3, int(SR * 0.18)); x[:, -f:] *= np.linspace(1, 0, f) ** 2
    x = x / (np.abs(x).max() or 1) * 10 ** (db / 20)
    pcm = (x.T * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ac', '2', '-ar', str(SR), '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '128k',
                    os.path.join(OUT, name + '.mp3')], input=pcm, check=True)
print(len(LIST), 'saved')
