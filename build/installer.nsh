; Per-user Windows file association registration.
; Keep the existing default application for .md/.markdown unchanged.
!macro customInstall
  MessageBox MB_OK|MB_ICONINFORMATION "MD-AutoPersianWrite will register itself as an available 'Open with' option for .md and .markdown files in your Windows user account. It will not change your current default Markdown application. These entries are removed when you uninstall MD-AutoPersianWrite."

  WriteRegStr HKCU "Software\Classes\MD-AutoPersianWrite.Markdown" "" "Markdown document - MD-AutoPersianWrite"
  WriteRegStr HKCU "Software\Classes\MD-AutoPersianWrite.Markdown\DefaultIcon" "" "$INSTDIR\MD-AutoPersianWrite.exe"
  WriteRegStr HKCU "Software\Classes\MD-AutoPersianWrite.Markdown\shell\open\command" "" "$\"$INSTDIR\MD-AutoPersianWrite.exe$\" $\"%1$\""

  WriteRegStr HKCU "Software\Classes\.md\OpenWithProgids" "MD-AutoPersianWrite.Markdown" ""
  WriteRegStr HKCU "Software\Classes\.markdown\OpenWithProgids" "MD-AutoPersianWrite.Markdown" ""

  WriteRegStr HKCU "Software\Classes\Applications\MD-AutoPersianWrite.exe" "FriendlyAppName" "MD-AutoPersianWrite"
  WriteRegStr HKCU "Software\Classes\Applications\MD-AutoPersianWrite.exe\SupportedTypes" ".md" ""
  WriteRegStr HKCU "Software\Classes\Applications\MD-AutoPersianWrite.exe\SupportedTypes" ".markdown" ""
  WriteRegStr HKCU "Software\Classes\Applications\MD-AutoPersianWrite.exe\shell\open\command" "" "$\"$INSTDIR\MD-AutoPersianWrite.exe$\" $\"%1$\""

  WriteRegStr HKCU "Software\MD-AutoPersianWrite\Capabilities" "ApplicationName" "MD-AutoPersianWrite"
  WriteRegStr HKCU "Software\MD-AutoPersianWrite\Capabilities" "ApplicationDescription" "Persian Markdown Editor"
  WriteRegStr HKCU "Software\MD-AutoPersianWrite\Capabilities\FileAssociations" ".md" "MD-AutoPersianWrite.Markdown"
  WriteRegStr HKCU "Software\MD-AutoPersianWrite\Capabilities\FileAssociations" ".markdown" "MD-AutoPersianWrite.Markdown"
  WriteRegStr HKCU "Software\RegisteredApplications" "MD-AutoPersianWrite" "Software\MD-AutoPersianWrite\Capabilities"
!macroend

!macro customUnInstall
  DeleteRegValue HKCU "Software\Classes\.md\OpenWithProgids" "MD-AutoPersianWrite.Markdown"
  DeleteRegValue HKCU "Software\Classes\.markdown\OpenWithProgids" "MD-AutoPersianWrite.Markdown"
  DeleteRegKey HKCU "Software\Classes\MD-AutoPersianWrite.Markdown"
  DeleteRegKey HKCU "Software\Classes\Applications\MD-AutoPersianWrite.exe"
  DeleteRegValue HKCU "Software\RegisteredApplications" "MD-AutoPersianWrite"
  DeleteRegKey HKCU "Software\MD-AutoPersianWrite"
!macroend
