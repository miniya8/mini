@echo off
chcp 949 >nul
cd /d "%~dp0"
set "T=..\정리한파일"
if not exist "games\janggi\assets\audio\bgm\bgm10.mp3" (echo 커스텀 장기 음악이 없어 중단합니다. & pause & exit /b)
findstr /c:"BGMDIR" "games\삼국장기\js\chat.js" >nul || (echo 새 chat.js 가 없어 중단합니다. & pause & exit /b)
md "%T%\삼국장기" 2>nul
md "%T%\점수" 2>nul
md "%T%\미니디펜스" 2>nul
if exist "games\삼국장기\bgm1.mp3" move /y "games\삼국장기\bgm1.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm2.mp3" move /y "games\삼국장기\bgm2.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm3.mp3" move /y "games\삼국장기\bgm3.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm4.mp3" move /y "games\삼국장기\bgm4.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm5.mp3" move /y "games\삼국장기\bgm5.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm6.mp3" move /y "games\삼국장기\bgm6.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm7.mp3" move /y "games\삼국장기\bgm7.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm8.mp3" move /y "games\삼국장기\bgm8.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm9.mp3" move /y "games\삼국장기\bgm9.mp3" "%T%\삼국장기\" >nul
if exist "games\삼국장기\bgm10.mp3" move /y "games\삼국장기\bgm10.mp3" "%T%\삼국장기\" >nul
if exist "games\점수\fanfare1.mp3" move /y "games\점수\fanfare1.mp3" "%T%\점수\" >nul
if exist "games\점수\fanfare2.mp3" move /y "games\점수\fanfare2.mp3" "%T%\점수\" >nul
if exist "games\점수\fanfare3.mp3" move /y "games\점수\fanfare3.mp3" "%T%\점수\" >nul
if exist "games\점수\index_v6_backup.html" move /y "games\점수\index_v6_backup.html" "%T%\점수\" >nul
if exist "games\점수\1" move /y "games\점수\1" "%T%\점수\" >nul
if exist "games\미니디펜스\index_graphics.html" move /y "games\미니디펜스\index_graphics.html" "%T%\미니디펜스\" >nul
echo.
echo 정리가 끝났습니다. 옮긴 파일은 미니놀이터\정리한파일 폴더에 있습니다.
pause
(goto) 2>nul & del "%~f0"
