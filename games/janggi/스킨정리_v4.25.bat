@echo off
chcp 65001 >nul
echo ==============================================
echo  미니의 커스텀 장기 v4.25 - 지운 기물 스킨 파일 정리
echo  (메카닉 전투단 / 조선병사 / 축구대표)
echo  이 파일을 게임 폴더(index.html 이 있는 곳)에 두고 실행하세요.
echo ==============================================
if not exist "index.html" (
  echo [오류] index.html 이 없는 폴더예요. 게임 폴더에 두고 다시 실행하세요.
  pause
  exit /b
)
for %%D in (mecha joseon soccer) do (
  if exist "assets\images\pieces\%%D" (
    rmdir /s /q "assets\images\pieces\%%D"
    echo 지움: assets\images\pieces\%%D
  )
)
if exist "assets\images\kings\mecha" (
  rmdir /s /q "assets\images\kings\mecha"
  echo 지움: assets\images\kings\mecha
)
for %%F in (skins_pack8.js skins_pack9.js) do (
  if exist "js\data\%%F" (
    del /q "js\data\%%F"
    echo 지움: js\data\%%F
  )
)
echo.
echo 정리 끝! 창을 닫아도 돼요.
pause
