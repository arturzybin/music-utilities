# Music utilities

Personal music preparation utilities. Data preservation and the owner's control take priority over speed and convenience.

## Approval
- Discuss the proposed operation, purpose, affected paths and expected outcome before asking for explicit owner approval. This applies even to read-only inspection. A specifically agreed batch may be approved together.
- Do only the agreed work. No unsolicited modifications, optimizations, scripts or data processing; stop and consult the owner if unexpected conditions or decisions arise.
- Never commit without explicit approval. Never push, publish, or otherwise transmit repository changes on the owner's behalf. Never bypass these rules with aliases, wrappers, other tools or accounts.

## Music safety
- Google Drive is the authoritative music library. The owner manages transfers and synchronization manually.
- `music-library/` is a local reference, not authoritative; it is strictly read-only for AI. Never change, rename, delete, or automatically synchronize it.
- `data/` contains incoming independent working copies only. Never work on originals, symlinks or hard links. Do not redirect processing to the reference or Drive library.
- Obtain explicit approval before running scripts that modify audio files, metadata, artwork or filenames. Never silently discard or overwrite files or infer that tracks should be removed. Preserve originals, and ask about uncertain matches or metadata decisions.
- Human review in Kid3 is the quality-control step. Do not confuse inferred metadata with verified user preferences.
- The target metadata format is ID3v2.3 without ID3v1, with only title, artist, album and artwork. Each populated text field is a single value; separate credited artists within the artist string using `; ` (also preserved in filenames). Follow the tagging conventions in README.md and the incoming tracks review workflow.
- The album field represents the release identity: use the original album name for bonus tracks and expanded editions, and the actual release name for standalone singles. For classical recordings, credit the composer first, followed by the performers or orchestra.
- Do not commit music files or the reference; both music directories are gitignored.

## Incoming tracks review
- When the owner asks to review incoming tracks, follow [the incoming tracks review workflow](docs/incoming-tracks-review.md). This request authorizes only the read-only inspection, library comparison and public metadata research described there.
- Artwork review is limited to technical validation and obvious visual problems. Do not routinely research original cover art, require matching artwork across an album, or make factual metadata corrections dependent on artwork replacement.
- Report findings and recommendations. Never change tags, artwork, filenames or library contents during the review. Any subsequent changes require a separate, explicit approval of the agreed scope.

## Development and verification
- Keep utilities straightforward and standalone; don't introduce extra capabilities without approval.
- Use Node 24 (`nvm use` in the repository). Respect the existing locked dependencies.
- Test on disposable independent fixtures, not the owner's music. Verify results against the approved outcome and report changes, errors, discrepancies and unverified checks.
- Project Codex restrictions supplement, but do not replace, these instructions. Do not modify or bypass them unless the owner expressly approves a change.
