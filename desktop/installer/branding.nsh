; Use the same multiresolution file for Setup, the launcher and Windows shortcuts.
!define MUI_ICON "..\crest.ico"
!define MUI_UNICON "${MUI_ICON}"
!ifndef ShortcutName
!define ShortcutName "${Game}"
!endif
!ifndef InstalledIcon
!define InstalledIcon "$INSTDIR\Game\resources\app\crest.ico"
!endif

!macro GameShortcut folder
 CreateShortCut "${folder}\${ShortcutName}.lnk" "${Play}" "" "${InstalledIcon}" 0 SW_SHOWNORMAL "" "The Chains of Amirani"
!macroend
