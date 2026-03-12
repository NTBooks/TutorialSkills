@echo off
REM Publish only the web-design skill to DSOUL.
REM Run from project root. Set DSOUL_USER and DSOUL_TOKEN (or DSOUL_APPLICATION_KEY) as in dsoul_publish.bat.

setlocal EnableDelayedExpansion

set "DSOUL_USER=TutorialGuy"
set "DSOUL_TOKEN=Gh0F5wUjXuOBkgWeA7BswpmZ"
set "SKILL_NAME=web-design"
set "VERSION=0.0.1"
set "SKILLS_ROOT=.cursor\skills"
set "SKILL_DIR=%SKILLS_ROOT%\%SKILL_NAME%"
set "ZIP_PATH=%SKILLS_ROOT%\%SKILL_NAME%.zip"
set "PUBLISH_HISTORY=.publish-history"
set "LOG_FILE=%PUBLISH_HISTORY%\%SKILL_NAME%\%VERSION%.log.txt"
set "CID_FILE=%PUBLISH_HISTORY%\%SKILL_NAME%\%VERSION%.cid.txt"
set "ZIP_HISTORY=%PUBLISH_HISTORY%\%SKILL_NAME%\%VERSION%.zip"
set "TAGS=website,web-design"

if "%DSOUL_USER%"=="" (
  echo ERROR: Set DSOUL_USER in this script or in the environment.
  exit /b 1
)
if "%DSOUL_TOKEN%"=="" (
  echo ERROR: Set DSOUL_TOKEN in this script or in the environment.
  exit /b 1
)

echo === Publish single skill: %SKILL_NAME% @ %VERSION% ===
echo.

set "DSOUL_APPLICATION_KEY=%DSOUL_TOKEN%"

echo Registering CLI...
call dsoul register 2>nul
if errorlevel 1 call dsoul register

echo.
echo Checking balance...
call dsoul balance
if errorlevel 1 exit /b 1

if not exist "%SKILL_DIR%\SKILL.md" (
  echo ERROR: No SKILL.md in %SKILL_DIR%
  exit /b 1
)

echo.
echo --- Packaging %SKILL_NAME% ---
if exist "%SKILL_DIR%\SKILL.md" copy /Y "%SKILL_DIR%\SKILL.md" "%SKILL_DIR%\skill.md" >nul 2>&1

call dsoul package "%SKILL_DIR%"
if errorlevel 1 (
  echo ERROR: dsoul package failed for %SKILL_NAME%
  exit /b 1
)
if not exist "%ZIP_PATH%" (
  echo ERROR: Zip not created at %ZIP_PATH%
  exit /b 1
)

echo.
echo --- Freezing %SKILL_NAME% @ %VERSION% ---
if not exist "%PUBLISH_HISTORY%\%SKILL_NAME%" mkdir "%PUBLISH_HISTORY%\%SKILL_NAME%"

call dsoul freeze "%ZIP_PATH%" --filename=%SKILL_NAME% --shortname=%SKILL_NAME% --version=%VERSION% --tags=%TAGS% > "%LOG_FILE%" 2>&1
if errorlevel 1 (
  type "%LOG_FILE%"
  echo ERROR: dsoul freeze failed for %SKILL_NAME%
  exit /b 1
)
type "%LOG_FILE%"

copy /Y "%ZIP_PATH%" "%ZIP_HISTORY%" >nul
node -e "var fs=require('fs'),p=process.argv[2],f=process.argv[3];try{var s=fs.readFileSync(p,'utf8').replace(/\x1b\[[0-9;]*m/g,'');var lines=s.split(/\r?\n/).filter(function(l){return l.indexOf('CID:')>=0&&l.indexOf('supercede')<0;});var last=lines[lines.length-1],m=last&&last.match(/Qm[a-zA-Z0-9]{44,}/);if(m){fs.writeFileSync(f,m[0]);console.log('Recorded CID to',f);}else{process.exit(1);}}catch(e){console.error(e.message);process.exit(1);}" "%LOG_FILE%" "%CID_FILE%"
if errorlevel 1 (
  echo WARNING: Could not extract CID from log. Save the CID manually to %CID_FILE%
)

echo.
echo === Final balance ===
call dsoul balance
echo.
echo Done. %SKILL_NAME% @ %VERSION% published. History: %ZIP_HISTORY% and %CID_FILE%
endlocal
