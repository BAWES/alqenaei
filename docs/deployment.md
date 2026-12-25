# Deploying the AlQenaei museum

The owner is reviewing a private preview. The public GitHub repository and the preview are separate. This is a handoff for a future deployment. Do not change DNS, merge, order services or switch public access on the strength of this document.

## Source and target

Use the final reviewed head of `heritage/storybook` in [BAWES/alqenaei](https://github.com/BAWES/alqenaei). It contains the full stack. While the changes are open, `main` contains only the initial project description. If the owner later approves merges, integrate the catalogue, reader, museum, Arabic chapters and bilingual storybook in that order, adjusting each PR base as needed. Verify that main has the reviewed files before configuring a build from main.

A disposable clean checkout can build the release on Linux. Use Node 22 or newer. There is no install step, server runtime, database, environment file, scheduled job, AI key or paid narration API.

```sh
git clone --branch heritage/storybook --single-branch https://github.com/BAWES/alqenaei.git museum-release
cd museum-release
git rev-parse HEAD
npm run check
(cd dist && sha256sum -c SHA256SUMS)
```

Check the printed SHA against the exact reviewed head. Use a fresh output directory for every release. The build intentionally fails on unreviewed data changes. Review the evidence before updating any digest. Never auto-update digests to make CI green.

## Stage it

1. Prefer a static site on the owner's existing host. Use the repository root as the working directory and `npm run check` as the build command. Publish **dist only**. If building locally, upload the contents of that freshly built directory at the web root. Never upload a development checkout.
2. Include `index.html`, `pictures/`, `narration/`, `history.ged`, `alqenaei.json`, `records.jsonl` and `SHA256SUMS`. Verify the deployment uses 16 full MP3 tracks assembled from 58 original recordings. A single-file copy of the web index would lose the art and audio. For the separate portable edition, `npm run offline` builds `offline/AlQenaei-Storybook.html`. Keep this file off the web host by default.
3. Use HTTPS. Serve HTML as UTF-8, MP3 as `audio/mpeg`, WebP as `image/webp` and SVG as `image/svg+xml`. Support audio byte-range requests. Let missing media return 404. Hash routes need no SPA catch-all rewrite. Preserve the inline script and its matching Content Security Policy. Disable automatic HTML minification, analytics injection, third-party scripts and font replacements.
4. Revalidate the HTML, exports and checksums on update. Media URLs include a version digest. Make the CDN include the query string in its cache key, or revalidate all assets. Avoid a long media cache lifetime if the host ignores query strings. Publish atomically. Retain the last known good build for rollback, except files under withdrawal.
5. Rehearse on private staging in desktop Chrome and iPhone Safari. At `#ar/home`, press ابدأ الحكاية. Switch to English mid-sentence and return to Arabic. Check the speech, text, 0.8× speed, seeking, A+, the illustration question and the coin activity. Finish without starting a second story. Verify that each new story requires a choice. Repeat in silent reading mode. Check `#ar/tree/women`, a maternal comparison, a disconnected profile, archive search, the quiz and optional bookmark clearing. Use fictional names for notebook backup and restore. Check the draft to Khalid@bawes.net without sending.
6. The optional `#ar/diwaniya` page has two plain outbound links, one to the BAWES Universe courtyard, the other straight to multiplayer Kout. Neither is part of the story route. Confirm the room and invitation links use only the fixed public destinations. Block both domains during a second story run. Reading, listening, questions, stamps, notebook and archive navigation should work normally.
7. Confirm the browser makes no connections to ElevenLabs at playback. Audio and art load from the museum host. The host can log asset requests, including a recording slug. The web app has no telemetry. Review any hosting logs, caching policies and access to the contact mailbox before launch.

## Subdomain and rollback

Ask the owner to confirm the exact subdomain, hosting project, reviewed SHA and any costs before cutover. Keep the original family domain and email records untouched. Bind the approved name in the hosting dashboard. Obtain the exact verification and routing targets from that host. Save the existing DNS answers and TTL. If the name already serves anything, stop for a replacement decision. Change only the approved records. Leave unrelated records, nameservers, mail and root domain alone.

Verify the certificate and the approved hostname over HTTPS. Confirm the home page loads without a redirect to the private preview, both languages work on deep links, files have the correct MIME types, and audio seeks on mobile. Examples for a staging URL supplied in the shell variable `BASE` follow.

```sh
curl --fail --head "$BASE/"
curl --fail --head "$BASE/pictures/cover.webp"
TRACK=$(awk '$2 ~ /^narration\/school-ar-.*mp3$/ {print $2}' dist/SHA256SUMS)
test -n "$TRACK" && curl --fail --range 0-1023 --dump-header - --output /dev/null "$BASE/$TRACK"
curl --fail --silent "$BASE/SHA256SUMS" | diff - dist/SHA256SUMS
```

Expect the ranged request to return HTTP 206 and a matching Content-Range. If playback fails, check paths, headers, caches and content rewriting first. Roll back the static version if necessary. Restore the previous DNS answer only if the owner authorized that repair. Document the final hostname, SHA, checksums, observations and rollback version.

## Later, if the family sponsors submissions

The current mail link prepares a draft. It sends nothing itself. Ask the contributor to start with a public reference and a short description. Review the evidence privately. Do not turn a forwarded email into a public issue. Resolve scope, consent, attribution, correction and withdrawal before writing a new public entry. If a moderated service is ever funded, keep pending submissions and audit notes outside the public repository. A reviewer should be able to request a source, preserve two accounts, approve a precise excerpt or decline it. No automated intake should write to Git or award points for naming relatives.
