Unicode true
Target amd64-unicode
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "WinVer.nsh"
!include "remove.nsh"
!define Game "Adventures of Ediseu"
!define Root "$LOCALAPPDATA\Programs\${Game}"
!define RegKey "Software\Microsoft\Windows\CurrentVersion\Uninstall\AdventuresOfEdiseu"
!define Play "$INSTDIR\Game\${Game}.exe"
Name "${Game}"
Caption "${Game}  •  Launcher upgrade"
OutFile "Adventures-of-Ediseu-v59.1-Launcher-Patch-x64.exe"
RequestExecutionLevel user
InstallDir "${Root}"
SetCompressor zlib
ManifestDPIAware true
ManifestSupportedOS all
CRCCheck force
ShowInstDetails nevershow
ShowUninstDetails nevershow
VIProductVersion "59.1.0.0"
VIAddVersionKey /LANG=1033 "ProductName" "${Game}"
VIAddVersionKey /LANG=1033 "FileVersion" "59.1.0.0"
VIAddVersionKey /LANG=1033 "ProductVersion" "59.1.0.0"
VIAddVersionKey /LANG=1033 "FileDescription" "${Game} Setup"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Adventures of Ediseu"
!include "branding.nsh"
!define MUI_WELCOMEFINISHPAGE_BITMAP "wizard.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "wizard.bmp"
!define MUI_WELCOMEPAGE_TITLE "Update to launcher 59.1"
!define MUI_WELCOMEPAGE_TEXT "Close Adventures of Ediseu before continuing.$\r$\n$\r$\nThis patch adds optional updates to your installed v58 or v59 game. It reuses your existing game files, shortcuts and saved progress.$\r$\n$\r$\nFuture game updates download only changed files. You can always play offline."
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Launcher installed"
!define MUI_FINISHPAGE_TEXT "Open the usual Adventures of Ediseu shortcut to play. The launcher checks for game updates each time it opens.$\r$\n$\r$\nYour saves are in the Advantures of Ediseu folder in Documents."
!define MUI_FINISHPAGE_RUN "${Play}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch Adventures of Ediseu"
!insertmacro MUI_PAGE_FINISH
!define MUI_UNCONFIRMPAGE_TEXT_TOP "Remove Adventures of Ediseu and its shortcuts? Your saved games will stay in Documents."
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "English"

!macro Guard
 SetShellVarContext current
 SetRegView 64
 StrCpy $INSTDIR "${Root}"
 System::Call 'kernel32::CreateMutexW(p 0, i 0, w "Local\AdventuresOfEdiseu_Setup") p .r0 ?e'
 Pop $1
 ${If} $1 == 183
   MessageBox MB_OK|MB_ICONEXCLAMATION "Setup is already running." /SD IDOK
   Abort
 ${EndIf}
!macroend
Function .onInit
 !insertmacro Guard
 ${IfNot} ${AtLeastWin10}
   MessageBox MB_OK|MB_ICONSTOP "This game requires Windows 10 or newer." /SD IDOK
   Abort
 ${EndIf}
FunctionEnd
Function un.onInit
 !insertmacro Guard
FunctionEnd

!macro CleanOldLauncher
 Delete "$OUTDIR\launcher.backup\baseline.json"
 Delete "$OUTDIR\launcher.backup\bridge.cjs"
 Delete "$OUTDIR\launcher.backup\entry.cjs"
 Delete "$OUTDIR\launcher.backup\github.cjs"
 Delete "$OUTDIR\launcher.backup\launcher.css"
 Delete "$OUTDIR\launcher.backup\launcher.html"
 Delete "$OUTDIR\launcher.backup\launcher.js"
 Delete "$OUTDIR\launcher.backup\release.pub"
 Delete "$OUTDIR\launcher.backup\session.cjs"
 Delete "$OUTDIR\launcher.backup\update.cjs"
 RMDir "$OUTDIR\launcher.backup"
 ClearErrors
!macroend
Section "Upgrade launcher" SEC_GAME
 StrCpy $INSTDIR "${Root}"
 ReadRegStr $0 HKCU "${RegKey}" "InstallLocation"
 StrCmp $0 "$INSTDIR" 0 missing
 ReadRegStr $1 HKCU "${RegKey}" "DisplayVersion"
 StrCmp $1 "59.1.0" already
 StrCmp $1 "59.0.0" supported
 StrCmp $1 "58.0.0" 0 missing
 supported:
 IfFileExists "${Play}" 0 missing
 IfFileExists "$INSTDIR\Game\resources\app\game\index.html" 0 missing
 IfFileExists "$INSTDIR\Game\resources\app\package.json" 0 missing
 IfFileExists "$INSTDIR\Game\resources\app\saves.cjs" 0 missing
 IfFileExists "$INSTDIR\Game\resources\app\crest.ico" 0 missing
 ; An executable that is mapped into a running process cannot be opened for exclusive writing.
 System::Call 'kernel32::CreateFileW(w "${Play}", i 0x40000000, i 0, p 0, i 3, i 128, p 0) p .r2'
 StrCmp $2 -1 busy
 System::Call 'kernel32::CloseHandle(p r2)'
 ClearErrors
 IfFileExists "$INSTDIR\Game\resources\app\launcher\*.*" 0 stage
 IfFileExists "$INSTDIR\Game\resources\app\launcher.backup\*.*" 0 stage
 Goto failed
 stage:
 SetOutPath "$INSTDIR\Game\resources\app\launcher.next"
 File /r "payload\resources\app\launcher\*.*"
 SetOutPath "$INSTDIR\Game\resources\app"
 File "/oname=crest.ico" "${MUI_ICON}"
 IfErrors failed
 File "/oname=package.v59" "payload\resources\app\package.json"
 IfErrors failed
 ; Preserve the original launcher until both the new files and entry point are in place.
 IfFileExists "$OUTDIR\launcher\*.*" 0 activate
 Rename "$OUTDIR\launcher" "$OUTDIR\launcher.backup"
 IfErrors failed
 activate:
 Rename "$OUTDIR\launcher.next" "$OUTDIR\launcher"
 IfErrors restore
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 IfErrors rollback
 System::Call 'kernel32::MoveFileExW(w "$OUTDIR\package.v59", w "$OUTDIR\package.json", i 9) i .r3'
 StrCmp $3 0 rollback
 !insertmacro CleanOldLauncher
 SetOutPath "$INSTDIR\Game"
 ; Respect shortcuts that the player previously removed.
 IfFileExists "$DESKTOP\${Game}.lnk" 0 +2
 !insertmacro GameShortcut "$DESKTOP"
 IfFileExists "$SMPROGRAMS\${Game}.lnk" 0 +2
 !insertmacro GameShortcut "$SMPROGRAMS"
 WriteRegStr HKCU "${RegKey}" "DisplayIcon" "${InstalledIcon},0"
 WriteRegStr HKCU "${RegKey}" "DisplayVersion" "59.1.0"
 IfErrors failed
 Goto done
 rollback:
 Rename "$OUTDIR\launcher" "$OUTDIR\launcher.next"
 restore:
 Rename "$OUTDIR\launcher.backup" "$OUTDIR\launcher"
 Goto failed
 missing:
 MessageBox MB_OK|MB_ICONSTOP "This patch needs the installed Windows x64 version 58 or 59. Run it from the same Windows account as the original installation. For a new installation use the full v59 setup." /SD IDOK
 Abort
 busy:
 MessageBox MB_OK|MB_ICONEXCLAMATION "Close the game and run the patch again. Check that the game folder is writable." /SD IDOK
 Abort
 failed:
 MessageBox MB_OK|MB_ICONSTOP "Could not finish installing the launcher. Check space and folder access and run the patch again. Your saved games were kept." /SD IDOK
 Abort
 already:
 MessageBox MB_OK|MB_ICONINFORMATION "The v59.1 launcher is already installed. Open your usual shortcut to check for updates." /SD IDOK
 done:
 SetOutPath "$INSTDIR\Game"
SectionEnd

Section "Uninstall"
 StrCpy $INSTDIR "${Root}"
 SetOutPath "$TEMP"
 IfFileExists "${Play}" 0 remove
 ClearErrors
 Delete "${Play}"
 IfErrors 0 remove
 MessageBox MB_OK|MB_ICONEXCLAMATION "Close Adventures of Ediseu and run the uninstaller again." /SD IDOK
 Abort
 remove:
 Delete "$DESKTOP\${Game}.lnk"
 Delete "$SMPROGRAMS\${Game}.lnk"
 !insertmacro RemoveGame "$INSTDIR\Game"
 !insertmacro RemoveGame "$INSTDIR\Staging"
 !insertmacro RemoveGame "$INSTDIR\Previous"
 DeleteRegKey HKCU "${RegKey}"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 ClearErrors
SectionEnd
