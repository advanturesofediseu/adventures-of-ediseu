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
Caption "${Game}  •  Setup"
OutFile "Adventures-of-Ediseu-v59.1.0-Setup-x64.exe"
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
!define MUI_WELCOMEPAGE_TITLE "Adventures of Ediseu"
!define MUI_WELCOMEPAGE_TEXT "The Chains of Amirani  /  Version 59.1$\r$\n$\r$\nSetup installs the game and its launcher with optional updates for your Windows account and adds shortcuts to the desktop and Start menu. You can play entirely offline.$\r$\n$\r$\nClose the game before installing. Existing saves in Documents will be kept."
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Your journey awaits"
!define MUI_FINISHPAGE_TEXT "Press Esc and choose Save Game to keep your progress. Exit Game also saves before closing.$\r$\n$\r$\nYour saves are in the Advantures of Ediseu folder in Documents."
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

Section "Adventures of Ediseu" SEC_GAME
 StrCpy $INSTDIR "${Root}"
 SetOutPath "$INSTDIR"
 ; Recover an interrupted update before preparing the next one.
 IfFileExists "$INSTDIR\Previous\${Game}.exe" 0 prepare
 IfFileExists "${Play}" prepare
 Rename "$INSTDIR\Previous" "$INSTDIR\Game"
 IfErrors busy
 prepare:
 !insertmacro RemoveGame "$INSTDIR\Previous"
 !insertmacro RemoveGame "$INSTDIR\Staging"
 ClearErrors
 CreateDirectory "$INSTDIR\Staging"
 IfErrors failed
 SetOutPath "$INSTDIR\Staging"
 File /r /x crest.ico "payload\*.*"
 IfErrors failed
 SetOutPath "$INSTDIR\Staging\resources\app"
 File "/oname=crest.ico" "${MUI_ICON}"
 IfErrors failed
 SetOutPath "$INSTDIR"
 IfFileExists "$INSTDIR\Staging\resources\app\game\index.html" 0 failed
 IfFileExists "$INSTDIR\Staging\${Game}.exe" 0 failed
 IfFileExists "$INSTDIR\Game\*.*" 0 activate
 IfFileExists "${Play}" 0 busy
 ClearErrors
 Rename "$INSTDIR\Game" "$INSTDIR\Previous"
 IfErrors busy
 activate:
 ClearErrors
 Rename "$INSTDIR\Staging" "$INSTDIR\Game"
 IfErrors rollback
 ClearErrors
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 IfErrors failed
 SetOutPath "$INSTDIR\Game"
 !insertmacro GameShortcut "$DESKTOP"
 !insertmacro GameShortcut "$SMPROGRAMS"
 WriteRegStr HKCU "${RegKey}" "DisplayName" "${Game}"
 WriteRegStr HKCU "${RegKey}" "DisplayIcon" "${InstalledIcon},0"
 WriteRegStr HKCU "${RegKey}" "DisplayVersion" "59.1.0"
 WriteRegStr HKCU "${RegKey}" "InstallLocation" "$INSTDIR"
 WriteRegStr HKCU "${RegKey}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegStr HKCU "${RegKey}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
 WriteRegDWORD HKCU "${RegKey}" "NoModify" 1
 WriteRegDWORD HKCU "${RegKey}" "NoRepair" 1
 SectionGetSize ${SEC_GAME} $0
 WriteRegDWORD HKCU "${RegKey}" "EstimatedSize" $0
 IfErrors failed
 !insertmacro RemoveGame "$INSTDIR\Previous"
 ClearErrors
 Goto done
 rollback:
 Rename "$INSTDIR\Previous" "$INSTDIR\Game"
 busy:
 MessageBox MB_OK|MB_ICONEXCLAMATION "Close Adventures of Ediseu, then run Setup again. If the problem persists, check access to $INSTDIR." /SD IDOK
 Abort
 failed:
 MessageBox MB_OK|MB_ICONSTOP "Setup could not finish. Check free space and write access, then run Setup again." /SD IDOK
 Abort
 done:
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
