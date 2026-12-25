# ذاكرة القناعات · AlQenaei

![Contemporary illustration of Kuwait's waterfront](assets/fareej.webp)

مبادرة مستقلة لحفظ ذاكرة عائلة القناعات في الكويت. تصفّح الشجرة، وامشِ بين بيوت الفريج، واسمع حكاية الديوان من أكثر من مصدر. يمكنك إضافة فرعك وتدوين سوالف الأهل في دفتر خاص. احفظ نسخة مشفّرة قبل إغلاق الصفحة. لا تضع معلومات شخصية أو تسجيلات خاصة في المستودع أو التعليقات.

A bilingual museum of Kuwaiti family history. The Arabic edition opens on a painted neighbourhood. Pick one of eight chapters and follow its scenes, one decision at a time. The [original family website](https://alqenaei.net/) and the people who built it are the starting point. This project is independent of its custodians.

## Open the archive

Use Node 22 or newer. There are no packages to install, service accounts or API keys.

```sh
npm run check
```

For the web edition, serve **dist/** on localhost or HTTPS with the pictures and narration folders intact. See the [deployment and rollback guide](docs/deployment.md). Keep the checkout outside the web root.

For a single file to keep or carry between devices, run `npm run offline` and open **offline/AlQenaei-Museum.html** in a browser. It includes the recordings, art, fonts, software and records. Only external sources require a connection. Use HTTPS or localhost if your browser lacks Web Crypto support for local files. Try restoring a fictional backup before taking real notes.

اضغط على «ابدأ الحكاية» واسمع سالفة يوسف من دروسه في الأحساء ليوم اجتمع التجّار في بيته. الراوي يوقف عقب كل مشهد. اختَر «التالي» إذا ودّك تكمّل، أو افتح البطاقة في الصورة. في نهاية الفصل رتّب المعروضات واجمع خَتمك. خريطة الفريج والرسومات تخيّلية.

| In the reader | Try this |
|---|---|
| الفريج · Neighbourhood | Start with the school or select a seal on the illustrated map. Each of the 29 Arabic scenes has a single home chapter and a full word-timed recording. English retains shorter audio summaries. |
| الحكاية · Story | Open a scene, turn over the object card, follow the highlighted words and try 0.8× speed. Playback stops after the scene. Use the chapter name for its contents or choose النص الكامل for the full spoken script and evidence. |
| دفتر الرحلة · Visit book | Fit three objects to each exhibit and earn eight stamps. Saving public progress on this browser is optional. It is separate from the private notebook. |
| أسئلة · Quiz | Pick an answer, read the explanation and listen to the related story. |
| شجرة العائلة · Family tree | Search for حصة or Abdulaziz. Follow immediate relatives or expand the entire connected group. Compare two people. Read the evidence on each profile. |
| الخط الزمني · Timeline | Use the chapter index or filter the historical catalogue by period and subject. |
| الأماكن · Places | Select one of seven approximate locations. The map uses modern boundaries and leaves private addresses out. |
| الديوانية · Diwaniya | Open a question card before the reading. Download a 30-minute calendar entry in Kuwait time. Arrange any private call separately. |
| المكتبة · Library | Browse 59 selected resources and open the research sources. Consult the [source inventory](docs/catalog.md) for the 19 branches and 97 original chart links. |
| دفتري · My notebook | Start a personal branch, add mothers and fathers, trace common ancestors, record interviews and export a password-protected file. The notebook lives in memory until the page closes or reloads. |
| مشاركة · Contribute | Prepare a draft in your own mail app to Khalid@bawes.net. Only a public title and a short template are prefilled. You decide whether to send. |
| عن المشروع · About | Download the public JSON or GEDCOM. Save a correction request as text for private review. |

Press **/** or **Ctrl/⌘ K** to search. Language changes keep the current page. Links such as `#ar/story/sisters` and `#en/journey/diwan` use stable public identifiers. Never put a personal name or private note in a URL.

## What this edition covers

76 selected historical profiles across 11 branches, 61 documented parent links (six maternal), 48 source records and 29 bilingual stories. The chart inventory covers all 19 branch pages recorded on 25 December 2026. The interactive tree is a partial transcription. Unknown relatives remain open. The archive makes no claim to list every family member. Please read the [research notes](docs/research.md) for competing dates, separate households and the uncertainty around the present Diwan's origins.

- [New historical evidence](docs/additions.md) traces three more maternal links, with individual source locators.
- [Which Diwan, which year?](docs/fact-check.md) separates the gatherings, the school site and the present Shuwaikh venue.
- [Start a conversation with your grandmother](docs/oral-history.md) and review who may keep or share each item.
- [Whose house?](docs/film.md) is a bilingual short-film treatment with a shot list and source notes.
- [Long-term plan](docs/roadmap.md) covers additional branches, listening sessions, a spatial Diwaniya and future machine readers.
- [Preservation and removal](docs/stewardship.md) describes restoration and response to a privacy concern. Read [AGENTS.md](AGENTS.md) before contributing. A GitHub PR here is public at creation.

## Carry it forward

`data/history.json` and `data/lineages.json` hold the people and evidence. `data/catalog.json` indexes public external works. Use `readArchive()` in [scripts/archive.mjs](scripts/archive.mjs) to apply sourced supplemental parent links. The build validates the release digests in `data/reviewed.json`. A matching digest is a change detector. Human review still determines accuracy, consent and rights.

| Generated file | Purpose |
|---|---|
| `dist/index.html` | Web reader, default Arabic with RTL layout and English alternate |
| `dist/pictures/` and `dist/narration/` | Local illustrations, map and 58 MP3 files |
| `dist/alqenaei.json` | Complete merged public data with Arabic and English strings |
| `dist/records.jsonl` | One typed record per line, including explicit parent edges |
| `dist/history.ged` | GEDCOM 7 genealogy interchange with names and parent groupings. Retain the JSON for source context. |
| `dist/SHA256SUMS` | Checksums of the public outputs, including media. In dist, run `sha256sum -c SHA256SUMS` on Linux. |

The private notebook stays in browser memory until a deliberate export. A visitor can separately choose to remember their chapter positions, completed scenes and stamp IDs on this device. The reader has no remote API, analytics, advertising or automated submissions. It loads art and recordings from the same host. The host may log those requests. For distribution use a fresh build and the files above only. See [verification](docs/verification.md) for test scope.

## Rights and credits

The audio guide uses synthetic voices from ElevenLabs, Abu Saqr for Arabic and Georgia for English. The speakers perform original Arabic scenes and English summaries. The documents and evidence notes are for reference. No voice represents a relative. `data/guide.json` holds the scripts. `data/narration.json` pairs them with durations, audio and script digests and word timings. Keep the audio files with the scripts. No voice service runs when visitors press play.

The paintings are original AI-generated interpretations for this edition. They do not establish how any particular family member, building or event looked. The geographic base is adapted from [Natural Earth](https://www.naturalearthdata.com/) country polygons, simplified and clipped to the region. The WOFF files are subsets of Noto Naskh Arabic Bold and Noto Sans Arabic Regular. See [OFL.txt](assets/OFL.txt) for Google credits and the font license.

Linked texts, photographs, charts, audio and video remain with their respective custodians. No third-party media license is implied. The repository owner has yet to select a software license. Keep code licensing separate from decisions about the family record.
