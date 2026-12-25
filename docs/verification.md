# Verification · 25 December 2026

The review build uses Node 24.24.0. Run `npm run check` in the checkout, then `cd dist` and `sha256sum -c SHA256SUMS`. No package installation is necessary.

## Checks performed

- All 21 Node tests passed. Two check mail draft boundaries and story scripts in both languages. Five cover the catalogue, historical data, validation, interchange pointers and source digests. Seven cover the notebook model, kinship paths, drafts, import validation, encrypted backup, rejection of invalid files and replacement safeguards. Seven cover bilingual routes, filtering, search, graph paths, machine records, calendar output and a repeatable build with a pinned script.
- Rendered all historical profiles and all story, branch, journey, place, library and gathering routes in both languages with a minimal DOM harness. Checked their internal destinations. These tests cannot assess typography or external servers.
- Opened the compiled HTML through a local preview in Chrome. Examined the Arabic home view on desktop and phone, English tree and relationship path, Arabic atlas, private notebook and Diwaniya. Narrow-frame checks used widths of 320, 340 and 390 CSS pixels. Expanded the Al-Mutawa connected tree. Entered a synthetic interview draft in Arabic, switched to English, visited the Diwaniya, confirmed the draft was absent on that screen, returned to the draft and cancelled it.
- Built an isolated copy for review, compared its HTML byte for byte and verified the checksums of all 78 public outputs including media. Neither browser test state nor the temporary layout harness is a distribution file.

- Tested the museum edition in Chrome with Arabic and English controls. Checked the 390px Arabic home page and a profile with both parents, enlarged English story text, slow playback, automatic advance, word highlighting, closing the player and an answer explanation for the Marzouq quiz. Inspected the contribution link without sending an email.
- Decoded all 58 MP3s and checked their durations. The two languages total about 14 minutes and 14 seconds. Checked script alignment and sampled playback in both languages. A native speaker should still review personal names and local pronunciations. The offline build embeds the same tracks.

## Rehearse before collecting an interview

On the device you will use, create fictional aliases, a mother and a sibling, then a note. Export an encrypted backup, open it in a second tab, compare the text and the parent trail and test an incorrect passphrase. Confirm that the browser really saved the file. Opening a download prompt does not prove that the file was written. Clear both notebooks and remove test downloads. Make a fresh backup and verify it after each real session.

## Limits

Physical iPhone, VoiceOver, other browser engines, calendar-client imports and independent genealogy software have not been exercised. The test suite checks pointers and structure. It cannot certify a historical claim or determine permission. The source inventory describes external links at the time of the survey. It does not guarantee availability or reproduction rights. No family interview, automated transcription, video call, submission email or family-wide release is part of these tests.
