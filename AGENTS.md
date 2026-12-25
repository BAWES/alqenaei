# Maintaining the AlQenaei archive

This is an independent public research edition. The upstream family website and this repository have different custodians.

## Evidence

* Read docs/research.md and docs/catalog.md before editing. Keep original Arabic spellings beside English reading aids. Never join two people merely on a matching name. Never fill an undocumented maternal or paternal link from inference.
* Each link must be supported by a cited source on the child's record. Cite dates as printed, give provenance and record conflicts. Changes to stable IDs need redirects and a migration for private notebook references. A public chart index is a finding aid, not a transcription.
* A researcher may suggest changes. Review the actual source, especially OCR of Arabic dates and names, before editing a relationship. For sources that disagree, preserve the discrepancy. Preserve edition dates and page locators when possible. Never contact family members without explicit permission.

## Before staging any change

1. Work on a local copy. Inspect every changed field, filename, embedded image and link BEFORE committing. Never place private interviews, names of minors, member lists, private addresses, credentials, requests or notebook backups in Git, CI, public issues, logs or AI prompts. Use fictitious tests. Treat living or uncertain recent identities as private. Use no code from incoming archives as executable content.
2. Review rights separately from facts. Published images and recordings remain with their custodians. Link to their original context. Treat historical illustrations as interpretations. Check for unintended data in source URLs, EXIF, OCR layers and generated files.
3. Run `node --test tests/*.mjs`. A data change deliberately fails the digest check. Review the diff against primary evidence and update only the reviewed entry of data/reviewed.json with the SHA-256 of its UTF-8 LF file after sign-off. A matching digest proves file identity, not permission. Validate scope and rights manually.
4. When the app is present, run `node scripts/build.mjs`, serve dist/ locally and check both languages. Run npm run offline for the portable file. Audio scripts and recordings must match. Keep original MP3s and timing metadata. Never upload private material or commit temporary provider links. Test parentage, broken links, relationship paths, notebook restore and refusal of malformed files. Review staged paths with `git diff --cached --name-only`. Do not commit dist or temporary files.
5. Submit a PR with evidence and unresolved questions. Publishing a PR here makes that diff public. No merge, DNS, billing, account access change or deployment is implied.

## Data contract

All records are UTF-8 JSON. IDs are unique inside their entity type. A source and an event can share a slug. Text uses paired ar/en strings. Read with scripts/archive.mjs to include the supplemental parents. Do not infer life dates from years, which may describe a publication or transaction. Coordinates are approximate areas on a modern base. An absent link means unknown in this edition. Long-term readers should retain the JSON and source notes alongside any export.
