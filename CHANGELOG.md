# Changelog

## 2026-06-11 - BangFai-only workspace

- Separated this workspace so it contains only `PepsLive_BangFai_Timer_Dock` work.
- Removed the old multi-sport dock and its related appearance, controller, sample sheet, and helper files.
- Updated `index.html`, `timer.html`, and `404.html` to route to `PepsLive_BangFai_Timer_Dock.html`.
- Reduced the Apps Script webhook to the Mobile Remote fallback actions used by the BangFai timer.
- Updated syntax checks to validate only the BangFai timer dock and its webhook script.
