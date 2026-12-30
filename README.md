# Music utilities

Small macOS utilities for preparing a personal collection of local MP3 files. The owner reviews metadata and artwork manually in Kid3 before transferring finished files.

## Setup

- Node 24 LTS: `nvm use` from the repository (if not installed, use `nvm install 24`). This selects the runtime for the current terminal, not globally.
- `npm ci` installs locked dependencies. TagLib-Wasm is pinned to an exact version; review and test any future update before using it on music files.
- Kid3 installed as a macOS application; Finder comes with macOS.

`data/` is the staging directory for new, independently owned/copied MP3s. Create it before using the processing or launcher commands. `music-library/` is an optional read-only local reference maintained by the owner. Both are ignored by Git; Google Drive remains authoritative. Never point `data/` at the reference or original collection using a symlink.

## Prepare local files

1. Put independent copies of the incoming MP3 files in `data/`.
2. `npm run normalize-tags` — keep only title, artist, album and artwork, convert to ID3v2.3 and remove legacy ID3v1 tags. Join existing multiple artist values with `; ` into a single string. Set the artwork type to Front cover and clear its description; TagLib handles text encoding. Multiple title or album values and missing readable ID3v2 tags are reported as errors; these files are left unchanged.
3. `npm run crop` — center-crop non-square artwork.
4. `npm run compress` — convert embedded artwork to PNG, resizing oversized covers to fit within 720×720 without upscaling. Existing PNG artwork within the resolution limit is only replaced if compression reduces its size. If its declared MIME type is incorrect, correct it to `image/png` even when the original image bytes are retained.
5. `npm run kid3` — open staging in Kid3; manually inspect and correct tags and artwork.
6. Ask AI to "review incoming tracks" — read-only metadata, library consistency and duplicate checks, plus technical and obvious-problem artwork checks. Review the recommendations and make any desired corrections.
7. `npm run rename` — name files using corrected title, the artist string and a fresh UUID, separated by `___`. Keep the `; ` artist separator in the filename: `Song___Artist One; Artist Two___uuid.mp3`.
8. `npm run finder` — inspect and transfer the finished files yourself.

Each processing command reports failures; inspect them before transferring files. When artwork is updated, the artwork scripts keep only the first embedded picture. Keep independent incoming copies and review the results in Kid3. Do not run concurrent processing commands or use the incoming directory as a backup. This workflow operates on files already present in staging.

## Tagging conventions (Kid3)

- **Title:** Song title only; no artist credits or `feat.`/`ft.` labels. Preserve intentional spelling and capitalization.
- **Artists:** Use a single ID3v2.3 artist string containing all credited performing or recording artists, including featured artists. Don't list individual band members, songwriters or producers merely because they appear in the credits. For classical music, list the composer first, then the credited performers or orchestra. In Kid3, enter `Artist One; Artist Two` (semicolon followed by a space, no `feat.`). Do not use `|` to create separate values.
- **Version labels:** Use `(acoustic)`, `(live)`, `(remix)` or `(cover)` at the end of the title. Specific labels such as `(live at Wembley)` and `(remix by Artist)` are fine when useful. For covers, list the actual performers as artists.
- **Album:** Use the original album, EP, soundtrack or standalone single's actual release name (even if identical to the song title). Group bonus tracks and anniversary, deluxe, complete and expanded editions under the original album name. Keep genuinely separate projects, parts and volumes distinct. Leave the field blank for unreleased/personal recordings without a release, or when the release is unknown.
- **Artwork:** Keep a meaningful image, in square PNG format up to 720×720, with MIME type `image/png`, picture type Front cover and an empty description. Flag obvious placeholders, unrelated images or generic compilation covers. Exact album-art matching and identical covers within an album are not required; single artwork may accompany regular album metadata.
- **Warning:** Reserve `;` in the artist field for separating artists. A semicolon in an individual artist name needs special handling; it is fine in titles and albums. Kid3 interprets `|` as a string-list separator, so also flag genuine tag values containing literal pipes. Keep title, artist and album as single text values.

## AI development

See `AGENTS.md` for approval and data-preservation rules and [incoming tracks review](docs/incoming-tracks-review.md) for the AI review workflow. The project-local Codex settings disable network access in the workspace sandbox and add command rules for direct Git push/commit requests. They require a trusted project and only apply where the Codex client honors them; they are not a complete system-level restriction. The owner alone pushes changes.
