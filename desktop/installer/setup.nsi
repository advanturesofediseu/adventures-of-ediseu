Unicode true
Target amd64-unicode
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "WinVer.nsh"
!include "remove.nsh"
!define Game "Adventures of Ediseu"
!define Root "$PROGRAMFILES64\${Game}"
!define RegKey "Software\Microsoft\Windows\CurrentVersion\Uninstall\AdventuresOfEdiseuPC"
Var Slot
Var Active
!define ShortcutName "${Game} - PC"
!define Target "$INSTDIR\Game-$Slot"
!define Play "${Target}\${Game}.exe"
!define InstalledIcon "${Target}\resources\app\crest.ico"
Name "${Game}"
Caption "${Game}  •  Setup"
OutFile "Adventures-of-Ediseu-v59.1.0-Setup-x64.exe"
RequestExecutionLevel admin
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
!define MUI_WELCOMEPAGE_TEXT "The Chains of Amirani  /  Version 59.1$\r$\n$\r$\nSetup installs the game and its launcher with optional updates for all users and adds shortcuts to the desktop and Start menu. You can play entirely offline.$\r$\n$\r$\nClose the game first. Existing saves and older per-user installations will be kept."
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Your journey awaits"
!define MUI_FINISHPAGE_TEXT "Open Adventures of Ediseu - PC from Start or your desktop. An older shortcut without - PC still opens the old installation.$\r$\n$\r$\nYour saves stay in Documents under Advantures of Ediseu."
!insertmacro MUI_PAGE_FINISH
!define MUI_UNCONFIRMPAGE_TEXT_TOP "Remove Adventures of Ediseu - PC and its shortcuts for all users? Your saved games will stay in Documents."
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "English"

!macro Guard
 SetShellVarContext all
 SetRegView 64
 StrCpy $INSTDIR "${Root}"
 System::Call 'kernel32::CreateMutexW(p 0, i 0, w "Global\AdventuresOfEdiseu_PC_Setup") p .r0 ?e'
 Pop $1
 ${If} $0 == 0
 ${OrIf} $1 == 183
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

; Never move the live installation. The other slot can be repaired even
; after an interrupted extraction. Older per-user paths are never trusted.
Function CreateLinks
 ClearErrors
 SetOutPath "${Target}"
 !insertmacro GameShortcut "$DESKTOP"
 !insertmacro GameShortcut "$SMPROGRAMS"
FunctionEnd

!macro RemoveLinks
 Delete "$DESKTOP\${ShortcutName}.lnk"
 Delete "$SMPROGRAMS\${ShortcutName}.lnk"
!macroend

Section "Adventures of Ediseu" SEC_GAME
 StrCpy $INSTDIR "${Root}"
 ClearErrors
 SetOutPath "$INSTDIR"
 IfErrors failed
 ReadRegStr $Active HKLM "${RegKey}" "ActiveSlot"
 StrCpy $Slot "A"
 ${If} $Active == "A"
   StrCpy $Slot "B"
 ${ElseIf} $Active != "B"
   StrCpy $Active ""
 ${EndIf}
 prepare:
 !insertmacro RemoveGame "${Target}"
 IfFileExists "${Target}\*.*" busy
 ClearErrors
 SetOutPath "${Target}"
 IfErrors failed
 File /r /x crest.ico "payload\*.*"
 IfErrors failed
 SetOutPath "${Target}\resources\app"
 File "/oname=crest.ico" "${MUI_ICON}"
 IfErrors failed
 SetOutPath "$INSTDIR"
 IfFileExists "${Play}" 0 failed
 IfFileExists "${InstalledIcon}" 0 failed
 IfFileExists "${Target}\resources\app\game\index.html" 0 failed
 IfFileExists "${Target}\resources\app\launcher\entry.cjs" 0 failed
 IfFileExists "${Target}\resources\app\launcher\launcher.js" 0 failed
 ClearErrors
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 IfErrors failed
 ReadRegStr $2 HKLM "${RegKey}" "DisplayVersion"
 ReadRegDWORD $3 HKLM "${RegKey}" "EstimatedSize"
 Call CreateLinks
 IfErrors rollback
 WriteRegStr HKLM "${RegKey}" "DisplayName" "${ShortcutName}"
 WriteRegStr HKLM "${RegKey}" "DisplayIcon" "${InstalledIcon},0"
 WriteRegStr HKLM "${RegKey}" "DisplayVersion" "59.1.0"
 WriteRegStr HKLM "${RegKey}" "InstallLocation" "$INSTDIR"
 WriteRegStr HKLM "${RegKey}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegStr HKLM "${RegKey}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
 WriteRegDWORD HKLM "${RegKey}" "NoModify" 1
 WriteRegDWORD HKLM "${RegKey}" "NoRepair" 1
 SectionGetSize ${SEC_GAME} $0
 WriteRegDWORD HKLM "${RegKey}" "EstimatedSize" $0
 IfErrors rollback
 WriteRegStr HKLM "${RegKey}" "ActiveSlot" "$Slot"
 IfErrors rollback
 Goto done
 rollback:
 ${If} $Active == ""
   !insertmacro RemoveLinks
   DeleteRegKey HKLM "${RegKey}"
 ${Else}
   StrCpy $Slot $Active
   Call CreateLinks
   WriteRegStr HKLM "${RegKey}" "DisplayIcon" "${InstalledIcon},0"
   WriteRegStr HKLM "${RegKey}" "DisplayVersion" "$2"
   WriteRegDWORD HKLM "${RegKey}" "EstimatedSize" $3
 ${EndIf}
 Goto failed
 busy:
 MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Setup could not clear the inactive folder ${Target}. Close the game and launcher for all users and choose Retry. If this persists, check for extra files in that folder." /SD IDCANCEL IDRETRY prepare
 Abort
 failed:
 MessageBox MB_OK|MB_ICONSTOP "Could not complete installation in $INSTDIR. Check free space and access to Program Files and public shortcuts. Your saves are unchanged." /SD IDOK
 Abort
 done:
SectionEnd

Section "Uninstall"
 StrCpy $INSTDIR "${Root}"
 SetOutPath "$TEMP"
 check:
 StrCpy $Slot "A"
 next:
 IfFileExists "${Play}" 0 checked
 System::Call 'kernel32::CreateFileW(w "${Play}", i 0x80000000, i 0, p 0, i 3, i 0, p 0) p .r0'
 StrCmp $0 -1 busy
 System::Call 'kernel32::CloseHandle(p r0)'
 checked:
 ${If} $Slot == "A"
   StrCpy $Slot "B"
   Goto next
 ${EndIf}
 !insertmacro RemoveGame "$INSTDIR\Game-A"
 !insertmacro RemoveGame "$INSTDIR\Game-B"
 IfFileExists "$INSTDIR\Game-A\${Game}.exe" busy
 IfFileExists "$INSTDIR\Game-B\${Game}.exe" busy
 !insertmacro RemoveLinks
 DeleteRegKey HKLM "${RegKey}"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 ClearErrors
 Goto done
 busy:
 MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Close the game and launcher for all users and choose Retry." /SD IDCANCEL IDRETRY check
 Abort
 done:
SectionEnd
