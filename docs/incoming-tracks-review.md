# Incoming tracks review

## Purpose and scope

Help the owner integrate prepared incoming tracks into their existing music library. The workflow is a final quality-control pass after normalization, cropping, compression and manual metadata/artwork editing in Kid3, and before final renaming and transfer.

An explicit request such as "review incoming tracks" authorizes the read-only steps in this document:

- Inspect the prepared MP3s in `data/`.
- Consult the local `music-library/` reference to check consistency and duplicates.
- Research public information about recordings, releases and artist names. Check artwork for technical problems and obvious visual issues; routine cover-art research is outside this review's scope.
- Present findings and recommendations to the owner.

The workflow normally covers a small batch of new tracks, not an audit of the whole existing library. The local reference is assumed to be reasonably consistent but may contain errors; Google Drive remains the authoritative library.

**Analysis is always read-only.** Do not modify, rename, delete, move, normalize or otherwise process the owner's files. Do not download music, artwork files or replacements, create persistent caches or reports, or update the existing library as part of this workflow. Public research is for reference only: individual song, artist and release metadata queries are permitted; do not upload personal files, embedded artwork or bulk library inventories to external services. Report the findings in chat unless the owner requests another format. If an unexpected condition requires a different scope, ask the owner before proceeding.

The owner decides whether to accept recommendations and normally edits the tracks in Kid3. Any AI-assisted bulk update is a separate operation requiring explicit approval of the exact changes and affected files.

## Metadata conventions

### Title and artists

- Keep only the song's title in the title field, plus meaningful recording-version labels. Do not append artist credits, `feat.`, `ft.` or similar credit markers.
- Store all credited performing or recording artists, including featured artists, in one ID3v2.3 artist string separated by a semicolon and a space (`Artist One; Artist Two`). Do not include `feat.` or similar markers in the artist field. A band should be credited as a band, not as a list of its members; include individual members separately only if they are independently credited as artists for that recording. Do not include songwriters, producers or other production personnel merely because they are listed in the credits.
- Classical music is an exception to the performer-only rule: list the composer first, followed by the credited orchestra and/or performers as individual artist names. Keep artist names out of the work's title.
- Verify the actual artist list and its spelling. Do not split on punctuation or conjunctions without knowing whether they separate artists; names such as AC/DC are single artist names.
- Respect intentional capitalization, stylization and script. Compare Cyrillic and Latin spellings, aliases and differently capitalized values against the reference library; do not automatically convert every name to a uniform case or script.
- Reserve semicolons in the artist field for separating artists. Check that separators are formatted as `; ` and flag genuine individual artist names containing semicolons for the owner's decision. Semicolons in titles and albums are valid. Also flag literal `|` characters inside tag values, because Kid3 treats pipes as a string-list separator. Do not use Kid3's pipe separator to enter multiple artists under the current convention.

### Recording versions

Use lowercase parenthetical labels at the end of the title:

| Recording type | Example |
| --- | --- |
| Standard | `Song Title` |
| Acoustic | `Song Title (acoustic)` |
| Live | `Song Title (live)` |
| Specific live performance | `Song Title (live at Wembley)` |
| Remix | `Song Title (remix)` |
| Named remix | `Song Title (remix by Artist)` |
| Cover | `Song Title (cover)` |

More specific labels are appropriate when they meaningfully distinguish recordings. Preserve the name of a remix or performance when it supplies that distinction. Do not remove text that is genuinely part of the song's title. A named remix label is an exception to the rule against including artist names in titles.

For a cover, the artist field lists the performers of the cover, not the artist of the original recording or the songwriter unless they also perform on the cover. Verify whether a recording really is a cover before recommending the label.

### Album and artwork

- The album field represents the identity of the release, not necessarily a full-length album or a particular commercial edition. Identify the appropriate original album, EP, soundtrack or standalone single for the exact recording, not just another release with the same song title.
- Consider whether the song is an established part of a regular album or has its own meaningful identity as a standalone single. Prefer the regular album when it is the natural home of the recording, but a standalone release can be preferable when a later album inclusion is incidental. There is no absolute rule about choosing an album over an earlier single.
- Group tracks from deluxe, complete, extended, anniversary and other expanded editions under the original album name, including bonus tracks first released on those editions if they belong to the same album project (for example, Linkin Park's Fighting Myself belongs under Meteora even though it was released under Meteora 20th Anniversary Edition). Avoid compilations and incidental reissues when a more appropriate original release exists. Do not combine genuinely separate projects, album parts or volumes, or strip words that are actually part of the release title. Preserve meaningful differences between recordings in the title, including acoustic, live, remix and other distinguishable versions; do not use the shared album name as evidence of duplicate recordings.
- For a standalone single, use its actual release title in the album field, even when it matches the song title. Do not append `(single)` merely to mark its release type. Keep a different release title if the track is a B-side or belongs to a differently named single. Leave the album blank for an unreleased or personal recording without a release, or when its release is unknown; do not invent an album name.
- Artwork is a visual preference, not a requirement for exact release identification. Keep meaningful artwork even when it represents a different legitimate single or edition than the album field. Do not change or defer a factual album correction just to make it match the artwork.
- Flag obvious placeholders, unrelated images, generic or clearly inappropriate compilation covers, missing or unreadable artwork, and technical failures. A compilation cover is not automatically wrong if it is meaningful for the recording.
- Exact original-art matching and identical images across tracks from an album are not requirements. When several reasonable release or artwork choices exist, do not flag the current choice merely because another would also be valid. Explain meaningful metadata ambiguity instead of inventing certainty.

## Review pipeline

### 1. Inventory and technically validate the incoming batch

Review every incoming MP3, not just files that already look suspicious. Record the filename, exact title, exact stored artist string, individual artists parsed using the agreed semicolon convention, album and actual embedded artwork. Verify that the previous preparation steps produced the intended results:

- Only ID3v2.3 tags, with no legacy ID3v1 or other tag formats.
- Only the four intended metadata fields: title, artists, album and artwork. An intentionally blank album is valid.
- Exactly one text value in each populated title, artist and album field. TagLib-Wasm returns arrays from `getProperty()` regardless of the ID3v2 version; a correctly stored multi-artist string therefore appears as one array element, such as `['Artist One; Artist Two']`, not two elements. Check the artist separator and credit structure as described above.
- Exactly one readable embedded artwork image.
- Picture type Front cover, empty description and an ID3v2.3-compatible text encoding (normalization produces ISO-8859-1 for the empty description).
- Actual PNG image format and matching `image/png` MIME type.
- Square artwork with dimensions no greater than 720 × 720; smaller images are valid.

Report missing or unreadable metadata, invalid artwork and any other technical validation failures without correcting them. Use the existing TagLib-Wasm and Sharp dependencies for read-only inspection, not the processing scripts. Use duration as additional evidence for version identification and duplicate detection when helpful.

Inspect the actual stored tag version and raw ID3v2 frames, not just the high-level property map, which can omit unwanted frames or merge values from legacy tags. The allowed frame IDs are `TIT2` (title), `TPE1` (artists), `TALB` (album) and `APIC` (artwork). Check for other tag formats, including ID3v1 and APEv2, using reliable read-only tag or file inspection. Verify the actual image format and dimensions with Sharp, rather than trusting the declared MIME type. If a technical check cannot be performed reliably, report it as unverified, not passed.

Do not validate filename conventions at this stage: the rename script is run after AI review and any subsequent manual corrections. Use filenames only to identify files in the report.

### 2. Identify the recording and validate metadata

Check titles, artists, versions and albums against the naming conventions above. Research the actual recording and release; investigate capitalization, transliteration, artist credits, cover/remix/live/acoustic status and distinguishing version names. Do not assume automatically populated metadata is correct, or that a title match proves the recording is the same.

Use reliable public metadata sources, prioritizing official artist/label discographies and release information where available, with established music databases or streaming release listings as supporting evidence. Cross-check ambiguous claims when possible. Link evidence for factual recommendations, and be explicit about uncertainty or unavailable research. Do not fetch or download music.

### 3. Screen artwork for obvious problems

Visually inspect each embedded picture for obvious problems such as placeholders, unrelated images, noticeably inappropriate generic compilations or visibly bad crops. The technical checks in step 1 remain mandatory. Flag clear issues and leave reasonable artwork choices alone.

Do not routinely look up original artwork online, compare every image with its release, or inspect the reference library for matching cover images. A legitimate single or alternate-edition image is acceptable alongside regular album metadata; differing artwork on tracks from the same album is not itself a problem. If a conspicuous issue happens to be noticed during other research or comparison, mention it without expanding the review into an artwork audit. Exact cover verification and replacements require a separate request from the owner. Do not claim that every cover was verified against an original release; report the visual screening as such, without flagging each reasonable image as unverified.

### 4. Check library consistency

Use `music-library/` as a read-only reference for artist spellings, album names and title conventions. Look for the same artist under different spellings, scripts or capitalization and the same release under different names. Compare individual artists using the semicolon-separated artist string, accounting for older credit formats if the reference has not yet been migrated. Consider whether naming differences would create separate artist or album entries in a music player. Do not require cover-art alignment across the library.

If the reference is missing, unreadable, incomplete or known to be outdated, report the limitation and the actual coverage of the comparison. Do not treat an incomplete comparison as confirmation of consistency or absence of duplicates. Do not synchronize the reference or access Google Drive to compensate.

Prefer consistent conventions when they are reasonable, but do not perpetuate existing factual errors. If the reference library itself appears wrong, identify the relevant existing tracks and recommend a separate correction. Flag incidental findings during comparison; do not expand this workflow into a full-library audit.

### 5. Check duplicates

Compare incoming tracks both against the reference library and against each other. Account for minor spelling differences, punctuation, case, transliteration, different artist-credit formats and different album listings. Use duration and other available evidence to distinguish recordings. A normal recording, acoustic version, cover, live performance, remix or re-recording can be a different track even when title and artists are otherwise similar (for example, Breaking Benjamin's Aurora recordings versus their original studio recordings).

Distinguish confident duplicate findings from possible matches that need the owner's judgment. Present both tracks with metadata and identifiable filenames. Never remove a track or decide that an alternate recording is unnecessary.

### 6. Report the findings

Summarize the number of incoming tracks inspected, the coverage of the reference-library comparison and any tracks or fields that could not be verified. Report actionable findings only, not one confirmation per correct field.

Group related findings when that makes the review easier. For each finding include:

- The relevant incoming track (and filename if needed to identify it).
- The field or issue, exact current value and proposed value or action. Show proposed artist metadata in the exact `Artist One; Artist Two` format the owner can enter in Kid3; explain the individual credits if needed.
- The reason for the recommendation, relevant matching library track(s) and source links when relying on public factual information.
- Whether the finding is a confident recommendation or an uncertain case requiring the owner's decision.

Keep duplicates and proposed corrections to the existing reference library clearly distinguishable from incoming metadata changes. Report unreadable files and limits of the research rather than silently omitting them.

End with the recommendations and unresolved questions. Do not act on them, rerun processing scripts, or modify any files without a new explicit approval.
