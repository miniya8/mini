@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 휴대폰용 절반 시트(*_s.webp)를 지웁니다. 이제 게임이 원본 시트를 직접 절반으로 줄여 씁니다.
echo.
del /s /q "assets\images\pieces\*_s.webp"
echo.
echo 끝났어요. 이 파일은 지워도 됩니다.
pause
