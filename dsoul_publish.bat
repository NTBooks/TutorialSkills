@echo off
REM dsoul publish batch script - publishes skills to DSOUL via dsoul CLI
REM
REM BEFORE RUNNING:
REM 1. Replace TutorialGuy with your DSOUL username (also replace in each skill's SKILL.md metadata.author)
REM 2. Replace YOUR_TOKEN with your DSOUL application key/token
REM 3. Ensure dsoul CLI is installed (npm install -g diamond-soul-downloader, or use npx)
REM 4. Run from project root: dsoul_publish.bat
REM 5. After each successful freeze, the script records the bundle in .publish-history/<shortcode>/ for duplicate detection on future runs.
REM 6. Skills in ALREADY_PUBLISHED are skipped (no package/freeze) so we don't re-publish. Remove a shortcode from this list when you want to re-publish that skill.
REM 7. Each skill is frozen with its own version (default VERSION below; override per shortcode in the loop).
REM 8. If .publish-history/<shortcode>/ has a previous zip, dsoul hash cidv0 is used to get its CID and --supercede is passed so the new freeze links to the previous version.
REM
REM All skills: bypass-fetch, background-removal, brand-guidelines, create-menu, crop-image,
REM   generate-images, logo-replacement, update-website, restaurant-website

setlocal EnableDelayedExpansion

set "DSOUL_USER=TutorialGuy"
set "DSOUL_TOKEN=Gh0F5wUjXuOBkgWeA7BswpmZ"
set "VERSION=1.0.0"
set "SKILLS_ROOT=.cursor\skills"
set "PUBLISH_HISTORY=.publish-history"
set "RECORD_HISTORY_SCRIPT=.cursor\skills\DSOUL_SKILL_dsoul-publish\scripts\record-publish-history.js"
set "GET_PREVIOUS_CID_SCRIPT=.cursor\skills\DSOUL_SKILL_dsoul-publish\scripts\get-previous-cid.js"

REM Skip these shortcodes (already published before .publish-history existed). Remove one to re-publish it.
set "ALREADY_PUBLISHED=background-removal brand-guidelines create-menu crop-image generate-images logo-replacement update-website restaurant-website"

if "%DSOUL_USER%"=="DSOUL_USER" (
  echo ERROR: Replace TutorialGuy with your DSOUL username in this script.
  exit /b 1
)
if "%DSOUL_TOKEN%"=="YOUR_TOKEN" (
  echo ERROR: Replace YOUR_TOKEN with your DSOUL application key in this script.
  exit /b 1
)

echo === dsoul publish - per-skill versions ^(default %VERSION%^) ===
echo.

REM Register CLI (non-interactive with env vars)
echo Registering CLI credentials...
set "DSOUL_APPLICATION_KEY=%DSOUL_TOKEN%"
call dsoul register 2>nul
if errorlevel 1 (
  echo If dsoul register fails, ensure DSOUL_USER and DSOUL_TOKEN/DSOUL_APPLICATION_KEY are set.
  call dsoul register
)

echo.
echo Checking balance...
call dsoul balance
if errorlevel 1 exit /b 1
echo.

REM Skills to publish with their tags (shortname = folder name, tags from metadata)
set "SKILLS=bypass-fetch background-removal brand-guidelines create-menu crop-image generate-images logo-replacement update-website restaurant-website"

for %%S in (%SKILLS%) do (
  set "SKILL_DIR=%SKILLS_ROOT%\%%S"
  set "ZIP_PATH=%SKILLS_ROOT%\%%S.zip"
  set "SKIP="
  for %%A in (%ALREADY_PUBLISHED%) do if "%%S"=="%%A" set "SKIP=1"
  
  if defined SKIP (
    echo Skipping %%S - already published
  ) else if not exist "!SKILL_DIR!\SKILL.md" (
    echo Skipping %%S - no SKILL.md
  ) else (
    echo.
    echo --- Packaging %%S ---
    
    REM dsoul package requires license.txt and skill.md - copy SKILL.md to skill.md for compatibility
    if exist "!SKILL_DIR!\SKILL.md" copy /Y "!SKILL_DIR!\SKILL.md" "!SKILL_DIR!\skill.md" >nul 2>&1
    
    call dsoul package "!SKILL_DIR!"
    if errorlevel 1 (
      echo ERROR: dsoul package failed for %%S
      exit /b 1
    )
    
    if not exist "!ZIP_PATH!" (
      echo ERROR: Zip not created at !ZIP_PATH!
      exit /b 1
    )
    
    REM Set tags per skill (website, image-editing, utility from metadata)
    set "TAGS=image-editing"
    if "%%S"=="bypass-fetch" set "TAGS=utility,fetch"
    if "%%S"=="brand-guidelines" set "TAGS=website,image-editing"
    if "%%S"=="create-menu" set "TAGS=website"
    if "%%S"=="crop-image" set "TAGS=image-editing"
    if "%%S"=="generate-images" set "TAGS=image-editing"
    if "%%S"=="logo-replacement" set "TAGS=image-editing"
    if "%%S"=="update-website" set "TAGS=website"
    if "%%S"=="restaurant-website" set "TAGS=website"
    
    REM Per-skill version (default from VERSION; override for specific skills)
    set "VER=%VERSION%"
    if "%%S"=="bypass-fetch" set "VER=0.1.0"
    
    REM If we have a previous publish for this skill, get its CID via dsoul hash for --supercede
    set "PREV_CID="
    for /f "usebackq delims=" %%C in (`node "%GET_PREVIOUS_CID_SCRIPT%" %%S 2^>nul`) do set "PREV_CID=%%C"
    
    if defined PREV_CID (
      echo Freezing %%S @ !VER! with tags=!TAGS! ^(supercedes !PREV_CID:~0,12!...^)
      call dsoul freeze "!ZIP_PATH!" --shortname=%%S --version=!VER! --tags=!TAGS! --supercede=!PREV_CID!
    ) else (
      echo Freezing %%S @ !VER! with tags=!TAGS!...
      call dsoul freeze "!ZIP_PATH!" --shortname=%%S --version=!VER! --tags=!TAGS!
    )
    
    if errorlevel 1 (
      echo ERROR: dsoul freeze failed for %%S
      exit /b 1
    )
    
    REM Record this publish in .publish-history for duplicate detection on future runs
    if not exist "%PUBLISH_HISTORY%" mkdir "%PUBLISH_HISTORY%"
    node "%RECORD_HISTORY_SCRIPT%" %%S !VER! "!ZIP_PATH!"
    if errorlevel 1 (
      echo WARNING: could not record publish history for %%S
    )
    
    echo %%S published as %DSOUL_USER%@%%S:!VER!
  )
)

echo.
echo === Final balance ===
call dsoul balance
echo.
echo Done. Only skills not listed in ALREADY_PUBLISHED were packaged and frozen.
endlocal
