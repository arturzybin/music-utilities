# Music utilities

Small macOS utilities for preparing a personal collection of local MP3 files. The owner reviews metadata and artwork manually in Kid3 before transferring finished files.

## Setup

- Node 24 LTS: `nvm use` from the repository (if not installed, use `nvm install 24`). This selects the runtime for the current terminal, not globally.
- `npm ci` installs locked dependencies. TagLib-Wasm is pinned to an exact version; review and test any future update before using it on music files.
- Kid3 installed as a macOS application; Finder comes with macOS.

`data/` is the staging directory for new, independently owned/copied MP3s. Create it before using the processing or launcher commands. `music-library/` is an optional read-only local reference maintained by the owner. Both are ignored by Git; Google Drive remains authoritative. Never point `data/` at the reference or original collection using a symlink.

## Prepare local files

1. Put independent copies of the incoming MP3 files in `data/`.
2. `npm run normalize-tags` — keep only title, artist, album and artwork, convert to ID3v2.4 and remove legacy ID3v1 tags. Existing artist arrays are preserved. Files without readable ID3v2 tags are reported as errors and left unchanged.
3. `npm run crop` — center-crop non-square artwork.
4. `npm run compress` — convert embedded artwork to PNG, resizing oversized covers to fit within 720×720 without upscaling. Existing PNG artwork within the resolution limit is only replaced if compression reduces its size.
5. `npm run kid3` — open staging in Kid3; manually inspect and correct tags and artwork.
6. `npm run rename` — name files using corrected title, all artists and a fresh UUID, separated by `___`.
7. `npm run finder` — inspect and transfer the finished files yourself.

Each processing command reports failures; inspect them before transferring files. When artwork is updated, the artwork scripts keep only the first embedded picture. Keep independent incoming copies and review the results in Kid3. Do not run concurrent processing commands or use the incoming directory as a backup. This workflow operates on files already present in staging.

## AI development

See `AGENTS.md` for approval and data-preservation rules. The project-local Codex settings disable network access in the workspace sandbox and add command rules for direct Git push/commit requests. They require a trusted project and only apply where the Codex client honors them; they are not a complete system-level restriction. The owner alone pushes changes.
