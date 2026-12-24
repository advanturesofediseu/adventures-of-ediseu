; Use the same multiresolution file for Setup, the launcher and Windows shortcuts.
!define MUI_ICON "..\crest.ico"
!define MUI_UNICON "${MUI_ICON}"
!define InstalledIcon "$INSTDIR\Game\resources\app\crest.ico"

!macro GameShortcut folder
 CreateShortCut "${folder}\${Game}.lnk" "${Play}" "" "${InstalledIcon}" 0 SW_SHOWNORMAL "" "The Chains of Amirani"
!macroend
