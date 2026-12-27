@echo off
rem Dois cliques para abrir o painel no Windows. Se a pasta estiver no WSL, liga por la.
setlocal
chcp 65001 >nul
title Tech Study
set "PASTA=%~dp0"
if /i "%PASTA:~0,6%"=="\\wsl." goto wsl
if /i "%PASTA:~0,6%"=="\\wsl$" goto wsl
if not exist "%PASTA%painel-local\servidor.mjs" goto zip
set "NODE="
for %%i in (node.exe) do set "NODE=%%~$PATH:i"
if not defined NODE set "NODE=%ProgramFiles%\nodejs\node.exe"
if not exist "%NODE%" goto vscode
"%NODE%" -e "process.exit(parseInt(process.versions.node)>=20?0:1)"
if errorlevel 1 goto vscode
:ligar
"%NODE%" "%PASTA%painel-local\servidor.mjs" || pause
exit /b

rem O VS Code traz um Node por dentro. Serve para quem nao tem outro.
:vscode
set "CODE=%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe"
if not exist "%CODE%" set "CODE=%ProgramFiles%\Microsoft VS Code\Code.exe"
if not exist "%CODE%" if exist "%NODE%" goto velho
if not exist "%CODE%" goto semnode
set "ELECTRON_RUN_AS_NODE=1"
"%CODE%" -e "process.exit(parseInt(process.versions.node)>=20?0:1)"
if errorlevel 1 goto semnode
set "NODE=%CODE%"
goto ligar

:zip
echo.
echo   Falta extrair a pasta.
echo.
echo   1. Feche esta janela.
echo   2. Clique com o botão direito no arquivo ZIP que você baixou.
echo   3. Escolha "Extrair Tudo".
echo   4. Abra a pasta extraída e dê dois cliques em "Abrir painel" de novo.
echo.
pause
exit /b 1

:semnode
echo.
echo   Falta instalar o Node, o programa gratuito que faz o painel funcionar.
goto baixar
:velho
echo.
echo   O Node deste computador é antigo. O painel precisa do 20 ou mais novo.
:baixar
echo.
echo   1. Aperte uma tecla para abrir a página do Node.
echo   2. Baixe o instalador para Windows, o arquivo .msi, e instale.
echo   3. Dê dois cliques em "Abrir painel" de novo.
echo.
pause
if not defined PAINEL_NAO_ABRIR start "" "https://nodejs.org/pt-br/download"
exit /b 1

:wsl
for /f "tokens=2,* delims=\" %%a in ("%PASTA%") do (set "DISTRO=%%a" & set "RESTO=%%b")
set "RESTO=/%RESTO:\=/%"
pushd %SystemRoot%
wsl.exe -d %DISTRO% -e bash -lc "cd \"$1\" && exec sh ./abrir-painel.sh" _ "%RESTO%" || pause
