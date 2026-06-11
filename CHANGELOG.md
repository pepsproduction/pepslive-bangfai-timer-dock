# Changelog

## 2026-06-11 - Mobile Sheet workflow and Thai controls

- Changed Dock and Mobile Remote visible controls to Thai labels for easier field use.
- Added smoother Mobile Remote timer rendering with local animation between Dock state syncs.
- Fixed Mobile Remote timer drift so stale webhook snapshots no longer make the phone timer jump ahead when starting.
- Added Mobile Remote `บั้งไฟถัดไป` and `บันทึกเวลา` commands with acknowledgement feedback.
- Added vibration/sound feedback on mobile after successful STOP, RESET, next run, or save time commands.
- Added announcement presets: `พร้อมยิง`, `รอกรรมการ`, `ยกเลิก`, and `ผ่าน`.
- Added Google Sheet workflow: Excel template download, Apps Script download, setup/repair, run list load, and result saving.
- Expanded Apps Script with `BangFaiRuns`, `BangFaiResults`, `sheetListRuns`, and `sheetSaveResult`.

## 2026-06-11 - BangFai-only workspace

- Separated this workspace so it contains only `PepsLive_BangFai_Timer_Dock` work.
- Removed the old multi-sport dock and its related appearance, controller, sample sheet, and helper files.
- Updated `index.html`, `timer.html`, and `404.html` to route to `PepsLive_BangFai_Timer_Dock.html`.
- Reduced the Apps Script webhook to the Mobile Remote fallback actions used by the BangFai timer.
- Updated syntax checks to validate only the BangFai timer dock and its webhook script.

## 2026-06-11 - Mobile remote acknowledgements

- Added Dock-to-phone command acknowledgements for Mobile Remote actions.
- Reset from mobile now confirms on the phone and resets locked results without waiting for the Dock screen confirmation.
- Added mobile controls for saving Run Info and all announcement labels as grouped updates.
- Kept mobile input fields from being overwritten while the operator is actively typing.
