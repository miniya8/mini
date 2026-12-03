@echo off
chcp 65001 > nul
cd /d "%~dp0"
if not exist index.html (
  echo [!] 이 파일을 index.html 이 있는 장기 폴더 안에 넣고 다시 실행하세요.
  pause
  exit /b
)
echo 옛날 파일 157개를 지웁니다...
if exist "assets\audio\sfx\capture_bleach.mp3" del /q "assets\audio\sfx\capture_bleach.mp3"
if exist "assets\audio\sfx\capture_bleach_C.mp3" del /q "assets\audio\sfx\capture_bleach_C.mp3"
if exist "assets\audio\sfx\capture_bleach_E.mp3" del /q "assets\audio\sfx\capture_bleach_E.mp3"
if exist "assets\audio\sfx\capture_bleach_H.mp3" del /q "assets\audio\sfx\capture_bleach_H.mp3"
if exist "assets\audio\sfx\capture_fantasy.mp3" del /q "assets\audio\sfx\capture_fantasy.mp3"
if exist "assets\audio\sfx\capture_fantasy_C.mp3" del /q "assets\audio\sfx\capture_fantasy_C.mp3"
if exist "assets\audio\sfx\capture_gundam.mp3" del /q "assets\audio\sfx\capture_gundam.mp3"
if exist "assets\audio\sfx\capture_gundam_C.mp3" del /q "assets\audio\sfx\capture_gundam_C.mp3"
if exist "assets\audio\sfx\capture_gundam_E.mp3" del /q "assets\audio\sfx\capture_gundam_E.mp3"
if exist "assets\audio\sfx\capture_gundam_H.mp3" del /q "assets\audio\sfx\capture_gundam_H.mp3"
if exist "assets\audio\sfx\capture_idol.mp3" del /q "assets\audio\sfx\capture_idol.mp3"
if exist "assets\audio\sfx\capture_idolstar.mp3" del /q "assets\audio\sfx\capture_idolstar.mp3"
if exist "assets\audio\sfx\capture_idolstar_C.mp3" del /q "assets\audio\sfx\capture_idolstar_C.mp3"
if exist "assets\audio\sfx\capture_idolstar_E.mp3" del /q "assets\audio\sfx\capture_idolstar_E.mp3"
if exist "assets\audio\sfx\capture_idolstar_H.mp3" del /q "assets\audio\sfx\capture_idolstar_H.mp3"
if exist "assets\audio\sfx\capture_joseon.mp3" del /q "assets\audio\sfx\capture_joseon.mp3"
if exist "assets\audio\sfx\capture_joseon_C.mp3" del /q "assets\audio\sfx\capture_joseon_C.mp3"
if exist "assets\audio\sfx\capture_joseon_E.mp3" del /q "assets\audio\sfx\capture_joseon_E.mp3"
if exist "assets\audio\sfx\capture_joseon_H.mp3" del /q "assets\audio\sfx\capture_joseon_H.mp3"
if exist "assets\audio\sfx\capture_kiwarriors.mp3" del /q "assets\audio\sfx\capture_kiwarriors.mp3"
if exist "assets\audio\sfx\capture_kiwarriors_C.mp3" del /q "assets\audio\sfx\capture_kiwarriors_C.mp3"
if exist "assets\audio\sfx\capture_kiwarriors_E.mp3" del /q "assets\audio\sfx\capture_kiwarriors_E.mp3"
if exist "assets\audio\sfx\capture_kiwarriors_H.mp3" del /q "assets\audio\sfx\capture_kiwarriors_H.mp3"
if exist "assets\audio\sfx\capture_kof.mp3" del /q "assets\audio\sfx\capture_kof.mp3"
if exist "assets\audio\sfx\capture_kof_C.mp3" del /q "assets\audio\sfx\capture_kof_C.mp3"
if exist "assets\audio\sfx\capture_kof_E.mp3" del /q "assets\audio\sfx\capture_kof_E.mp3"
if exist "assets\audio\sfx\capture_kof_H.mp3" del /q "assets\audio\sfx\capture_kof_H.mp3"
if exist "assets\audio\sfx\capture_mecha-desert.mp3" del /q "assets\audio\sfx\capture_mecha-desert.mp3"
if exist "assets\audio\sfx\capture_medieval.mp3" del /q "assets\audio\sfx\capture_medieval.mp3"
if exist "assets\audio\sfx\capture_medieval_C.mp3" del /q "assets\audio\sfx\capture_medieval_C.mp3"
if exist "assets\audio\sfx\capture_medieval_H.mp3" del /q "assets\audio\sfx\capture_medieval_H.mp3"
if exist "assets\audio\sfx\capture_modern.mp3" del /q "assets\audio\sfx\capture_modern.mp3"
if exist "assets\audio\sfx\capture_modern_C.mp3" del /q "assets\audio\sfx\capture_modern_C.mp3"
if exist "assets\audio\sfx\capture_modern_E.mp3" del /q "assets\audio\sfx\capture_modern_E.mp3"
if exist "assets\audio\sfx\capture_modern_H.mp3" del /q "assets\audio\sfx\capture_modern_H.mp3"
if exist "assets\audio\sfx\capture_pirates.mp3" del /q "assets\audio\sfx\capture_pirates.mp3"
if exist "assets\audio\sfx\capture_pirates_C.mp3" del /q "assets\audio\sfx\capture_pirates_C.mp3"
if exist "assets\audio\sfx\capture_pirates_R.mp3" del /q "assets\audio\sfx\capture_pirates_R.mp3"
if exist "assets\audio\sfx\capture_soccer.mp3" del /q "assets\audio\sfx\capture_soccer.mp3"
if exist "assets\audio\sfx\capture_soccer_C.mp3" del /q "assets\audio\sfx\capture_soccer_C.mp3"
if exist "assets\audio\sfx\capture_soccer_E.mp3" del /q "assets\audio\sfx\capture_soccer_E.mp3"
if exist "assets\audio\sfx\capture_soccer_H.mp3" del /q "assets\audio\sfx\capture_soccer_H.mp3"
if exist "assets\audio\sfx\capture_soccer_R.mp3" del /q "assets\audio\sfx\capture_soccer_R.mp3"
if exist "assets\audio\sfx\capture_stock.mp3" del /q "assets\audio\sfx\capture_stock.mp3"
if exist "assets\audio\sfx\capture_stock_C.mp3" del /q "assets\audio\sfx\capture_stock_C.mp3"
if exist "assets\audio\sfx\capture_wizard.mp3" del /q "assets\audio\sfx\capture_wizard.mp3"
if exist "assets\audio\sfx\capture_wizard_C.mp3" del /q "assets\audio\sfx\capture_wizard_C.mp3"
if exist "assets\audio\sfx\capture_wizard_E.mp3" del /q "assets\audio\sfx\capture_wizard_E.mp3"
if exist "assets\audio\sfx\capture_wizard_H.mp3" del /q "assets\audio\sfx\capture_wizard_H.mp3"
if exist "assets\audio\sfx\capture_wuxia.mp3" del /q "assets\audio\sfx\capture_wuxia.mp3"
if exist "assets\audio\sfx\capture_wuxia_C.mp3" del /q "assets\audio\sfx\capture_wuxia_C.mp3"
if exist "assets\audio\sfx\capture_wuxia_E.mp3" del /q "assets\audio\sfx\capture_wuxia_E.mp3"
if exist "assets\audio\sfx\capture_wuxia_H.mp3" del /q "assets\audio\sfx\capture_wuxia_H.mp3"
if exist "assets\audio\sfx\capture_yokai.mp3" del /q "assets\audio\sfx\capture_yokai.mp3"
if exist "assets\audio\sfx\capture_yokai_C.mp3" del /q "assets\audio\sfx\capture_yokai_C.mp3"
if exist "assets\audio\sfx\capture_yokai_E.mp3" del /q "assets\audio\sfx\capture_yokai_E.mp3"
if exist "assets\audio\sfx\capture_yokai_H.mp3" del /q "assets\audio\sfx\capture_yokai_H.mp3"
if exist "assets\audio\sfx\dance_bleach.mp3" del /q "assets\audio\sfx\dance_bleach.mp3"
if exist "assets\audio\sfx\dance_gundam.mp3" del /q "assets\audio\sfx\dance_gundam.mp3"
if exist "assets\audio\sfx\dance_idol.mp3" del /q "assets\audio\sfx\dance_idol.mp3"
if exist "assets\audio\sfx\dance_idolstar.mp3" del /q "assets\audio\sfx\dance_idolstar.mp3"
if exist "assets\audio\sfx\dance_kiwarriors.mp3" del /q "assets\audio\sfx\dance_kiwarriors.mp3"
if exist "assets\audio\sfx\dance_soccer.mp3" del /q "assets\audio\sfx\dance_soccer.mp3"
if exist "assets\audio\sfx\dance_wizard.mp3" del /q "assets\audio\sfx\dance_wizard.mp3"
if exist "assets\audio\sfx\dance_wuxia.mp3" del /q "assets\audio\sfx\dance_wuxia.mp3"
if exist "assets\audio\sfx\dance_yokai.mp3" del /q "assets\audio\sfx\dance_yokai.mp3"
if exist "assets\audio\sfx\move_bleach.mp3" del /q "assets\audio\sfx\move_bleach.mp3"
if exist "assets\audio\sfx\move_fantasy.mp3" del /q "assets\audio\sfx\move_fantasy.mp3"
if exist "assets\audio\sfx\move_gundam.mp3" del /q "assets\audio\sfx\move_gundam.mp3"
if exist "assets\audio\sfx\move_idol.mp3" del /q "assets\audio\sfx\move_idol.mp3"
if exist "assets\audio\sfx\move_idolstar.mp3" del /q "assets\audio\sfx\move_idolstar.mp3"
if exist "assets\audio\sfx\move_joseon.mp3" del /q "assets\audio\sfx\move_joseon.mp3"
if exist "assets\audio\sfx\move_joseon_H.mp3" del /q "assets\audio\sfx\move_joseon_H.mp3"
if exist "assets\audio\sfx\move_kiwarriors.mp3" del /q "assets\audio\sfx\move_kiwarriors.mp3"
if exist "assets\audio\sfx\move_kof.mp3" del /q "assets\audio\sfx\move_kof.mp3"
if exist "assets\audio\sfx\move_mecha-desert.mp3" del /q "assets\audio\sfx\move_mecha-desert.mp3"
if exist "assets\audio\sfx\move_medieval.mp3" del /q "assets\audio\sfx\move_medieval.mp3"
if exist "assets\audio\sfx\move_modern.mp3" del /q "assets\audio\sfx\move_modern.mp3"
if exist "assets\audio\sfx\move_modern_H.mp3" del /q "assets\audio\sfx\move_modern_H.mp3"
if exist "assets\audio\sfx\move_pirates.mp3" del /q "assets\audio\sfx\move_pirates.mp3"
if exist "assets\audio\sfx\move_soccer.mp3" del /q "assets\audio\sfx\move_soccer.mp3"
if exist "assets\audio\sfx\move_stock.mp3" del /q "assets\audio\sfx\move_stock.mp3"
if exist "assets\audio\sfx\move_wizard.mp3" del /q "assets\audio\sfx\move_wizard.mp3"
if exist "assets\audio\sfx\move_wuxia.mp3" del /q "assets\audio\sfx\move_wuxia.mp3"
if exist "assets\audio\sfx\move_yokai.mp3" del /q "assets\audio\sfx\move_yokai.mp3"
if exist "assets\audio\sfx\transform_bleach.mp3" del /q "assets\audio\sfx\transform_bleach.mp3"
if exist "assets\audio\sfx\transform_fantasy.mp3" del /q "assets\audio\sfx\transform_fantasy.mp3"
if exist "assets\audio\sfx\transform_gundam.mp3" del /q "assets\audio\sfx\transform_gundam.mp3"
if exist "assets\audio\sfx\transform_idol.mp3" del /q "assets\audio\sfx\transform_idol.mp3"
if exist "assets\audio\sfx\transform_idolstar.mp3" del /q "assets\audio\sfx\transform_idolstar.mp3"
if exist "assets\audio\sfx\transform_joseon.mp3" del /q "assets\audio\sfx\transform_joseon.mp3"
if exist "assets\audio\sfx\transform_kiwarriors.mp3" del /q "assets\audio\sfx\transform_kiwarriors.mp3"
if exist "assets\audio\sfx\transform_kof.mp3" del /q "assets\audio\sfx\transform_kof.mp3"
if exist "assets\audio\sfx\transform_mecha-desert.mp3" del /q "assets\audio\sfx\transform_mecha-desert.mp3"
if exist "assets\audio\sfx\transform_mecha.mp3" del /q "assets\audio\sfx\transform_mecha.mp3"
if exist "assets\audio\sfx\transform_medieval.mp3" del /q "assets\audio\sfx\transform_medieval.mp3"
if exist "assets\audio\sfx\transform_modern.mp3" del /q "assets\audio\sfx\transform_modern.mp3"
if exist "assets\audio\sfx\transform_pirates.mp3" del /q "assets\audio\sfx\transform_pirates.mp3"
if exist "assets\audio\sfx\transform_soccer.mp3" del /q "assets\audio\sfx\transform_soccer.mp3"
if exist "assets\audio\sfx\transform_stock.mp3" del /q "assets\audio\sfx\transform_stock.mp3"
if exist "assets\audio\sfx\transform_warlord.mp3" del /q "assets\audio\sfx\transform_warlord.mp3"
if exist "assets\audio\sfx\transform_wizard.mp3" del /q "assets\audio\sfx\transform_wizard.mp3"
if exist "assets\audio\sfx\transform_wuxia.mp3" del /q "assets\audio\sfx\transform_wuxia.mp3"
if exist "assets\audio\sfx\transform_yokai.mp3" del /q "assets\audio\sfx\transform_yokai.mp3"
if exist "assets\images\boards\dark-fortress.webp" del /q "assets\images\boards\dark-fortress.webp"
if exist "assets\images\pieces\chibi\chibi1_cho.webp" del /q "assets\images\pieces\chibi\chibi1_cho.webp"
if exist "assets\images\pieces\chibi\chibi1_cho_s.webp" del /q "assets\images\pieces\chibi\chibi1_cho_s.webp"
if exist "assets\images\pieces\chibi\chibi1_han.webp" del /q "assets\images\pieces\chibi\chibi1_han.webp"
if exist "assets\images\pieces\chibi\chibi1_han_s.webp" del /q "assets\images\pieces\chibi\chibi1_han_s.webp"
if exist "assets\images\pieces\classic\README.txt" del /q "assets\images\pieces\classic\README.txt"
if exist "assets\images\pieces\idol\cho_A.webp" del /q "assets\images\pieces\idol\cho_A.webp"
if exist "assets\images\pieces\idol\cho_C.webp" del /q "assets\images\pieces\idol\cho_C.webp"
if exist "assets\images\pieces\idol\cho_E.webp" del /q "assets\images\pieces\idol\cho_E.webp"
if exist "assets\images\pieces\idol\cho_H.webp" del /q "assets\images\pieces\idol\cho_H.webp"
if exist "assets\images\pieces\idol\cho_K.webp" del /q "assets\images\pieces\idol\cho_K.webp"
if exist "assets\images\pieces\idol\cho_P.webp" del /q "assets\images\pieces\idol\cho_P.webp"
if exist "assets\images\pieces\idol\cho_R.webp" del /q "assets\images\pieces\idol\cho_R.webp"
if exist "assets\images\pieces\idol\han_K.webp" del /q "assets\images\pieces\idol\han_K.webp"
if exist "assets\images\pieces\kingpack\luffy.webp" del /q "assets\images\pieces\kingpack\luffy.webp"
if exist "assets\images\pieces\kingpack\luffy_han.webp" del /q "assets\images\pieces\kingpack\luffy_han.webp"
if exist "assets\images\pieces\kingpack\mario.webp" del /q "assets\images\pieces\kingpack\mario.webp"
if exist "assets\images\pieces\kingpack\mario_han.webp" del /q "assets\images\pieces\kingpack\mario_han.webp"
if exist "assets\images\pieces\kingpack\naruto.webp" del /q "assets\images\pieces\kingpack\naruto.webp"
if exist "assets\images\pieces\kingpack\naruto_han.webp" del /q "assets\images\pieces\kingpack\naruto_han.webp"
if exist "assets\images\pieces\kingpack\ryu.webp" del /q "assets\images\pieces\kingpack\ryu.webp"
if exist "assets\images\pieces\kingpack\ryu_han.webp" del /q "assets\images\pieces\kingpack\ryu_han.webp"
if exist "assets\images\pieces\kingpack\saber.webp" del /q "assets\images\pieces\kingpack\saber.webp"
if exist "assets\images\pieces\kingpack\saber_han.webp" del /q "assets\images\pieces\kingpack\saber_han.webp"
if exist "assets\images\pieces\kingpack\sephiroth.webp" del /q "assets\images\pieces\kingpack\sephiroth.webp"
if exist "assets\images\pieces\kingpack\sephiroth_han.webp" del /q "assets\images\pieces\kingpack\sephiroth_han.webp"
if exist "assets\images\pieces\mecha-desert\cho_A.webp" del /q "assets\images\pieces\mecha-desert\cho_A.webp"
if exist "assets\images\pieces\mecha-desert\cho_C.webp" del /q "assets\images\pieces\mecha-desert\cho_C.webp"
if exist "assets\images\pieces\mecha-desert\cho_E.webp" del /q "assets\images\pieces\mecha-desert\cho_E.webp"
if exist "assets\images\pieces\mecha-desert\cho_H.webp" del /q "assets\images\pieces\mecha-desert\cho_H.webp"
if exist "assets\images\pieces\mecha-desert\cho_P.webp" del /q "assets\images\pieces\mecha-desert\cho_P.webp"
if exist "assets\images\pieces\mecha-desert\cho_R.webp" del /q "assets\images\pieces\mecha-desert\cho_R.webp"
if exist "assets\images\pieces\mecha-desert\han_A.webp" del /q "assets\images\pieces\mecha-desert\han_A.webp"
if exist "assets\images\pieces\mecha-desert\han_C.webp" del /q "assets\images\pieces\mecha-desert\han_C.webp"
if exist "assets\images\pieces\mecha-desert\han_E.webp" del /q "assets\images\pieces\mecha-desert\han_E.webp"
if exist "assets\images\pieces\mecha-desert\han_H.webp" del /q "assets\images\pieces\mecha-desert\han_H.webp"
if exist "assets\images\pieces\mecha-desert\han_P.webp" del /q "assets\images\pieces\mecha-desert\han_P.webp"
if exist "assets\images\pieces\mecha-desert\han_R.webp" del /q "assets\images\pieces\mecha-desert\han_R.webp"
if exist "assets\images\pieces\pirates\cho_A.webp" del /q "assets\images\pieces\pirates\cho_A.webp"
if exist "assets\images\pieces\pirates\cho_C.webp" del /q "assets\images\pieces\pirates\cho_C.webp"
if exist "assets\images\pieces\pirates\cho_E.webp" del /q "assets\images\pieces\pirates\cho_E.webp"
if exist "assets\images\pieces\pirates\cho_H.webp" del /q "assets\images\pieces\pirates\cho_H.webp"
if exist "assets\images\pieces\pirates\cho_K.webp" del /q "assets\images\pieces\pirates\cho_K.webp"
if exist "assets\images\pieces\pirates\cho_P.webp" del /q "assets\images\pieces\pirates\cho_P.webp"
if exist "assets\images\pieces\pirates\cho_R.webp" del /q "assets\images\pieces\pirates\cho_R.webp"
if exist "assets\images\pieces\pirates\han_A.webp" del /q "assets\images\pieces\pirates\han_A.webp"
if exist "assets\images\pieces\pirates\han_H.webp" del /q "assets\images\pieces\pirates\han_H.webp"
if exist "assets\images\pieces\pirates\han_K.webp" del /q "assets\images\pieces\pirates\han_K.webp"
if exist "assets\images\pieces\pirates\han_R.webp" del /q "assets\images\pieces\pirates\han_R.webp"
if exist "tools\sheet_extract\build_idol.py" del /q "tools\sheet_extract\build_idol.py"
if exist "tools\sheet_extract\idol_manifest.json" del /q "tools\sheet_extract\idol_manifest.json"
if exist "tools\sheet_extract\luffy_seg.py" del /q "tools\sheet_extract\luffy_seg.py"
if exist "tools\sheet_extract\op_seg.py" del /q "tools\sheet_extract\op_seg.py"
if exist "assets\images\pieces\idol" rmdir /q "assets\images\pieces\idol" 2>nul
if exist "assets\images\pieces\mecha-desert" rmdir /q "assets\images\pieces\mecha-desert" 2>nul
if exist "assets\images\pieces\pirates" rmdir /q "assets\images\pieces\pirates" 2>nul
if exist "assets\images\pieces\idol" rmdir /s /q "assets\images\pieces\idol"
if exist "assets\images\pieces\pirates" rmdir /s /q "assets\images\pieces\pirates"
if exist "assets\images\pieces\mecha-desert" rmdir /s /q "assets\images\pieces\mecha-desert"
echo.
echo 정리 끝! 이 창은 닫아도 돼요.
pause
