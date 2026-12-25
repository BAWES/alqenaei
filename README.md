# حكايات القناعات · AlQenaei Stories

![Contemporary illustration of Kuwait's waterfront](assets/cover.webp)

مبادرة مستقلة لحفظ ذاكرة عائلة القناعات في الكويت. تصفّح الشجرة، وافتح الحكايات المصوّرة، واسمع حكاية الديوان من أكثر من مصدر. يمكنك إضافة فرعك وتدوين سوالف الأهل في دفتر خاص. احفظ نسخة مشفّرة قبل إغلاق الصفحة. لا تضع معلومات شخصية أو تسجيلات خاصة في المستودع أو التعليقات.

A bilingual museum of Kuwaiti family history. Arabic and English share one illustrated storybook. Start with Yusuf at his desk, hear how a school grew out of a gathering, then decide which door to open next. The [original family website](https://alqenaei.net/) and the people who built it are the starting point. This project is independent of its custodians.

## Open the archive

Use Node 22 or newer. There are no packages to install, service accounts or API keys.

```sh
npm run check
```

For the web edition, serve **dist/** on localhost or HTTPS with the pictures and narration folders intact. See the [deployment and rollback guide](docs/deployment.md). Keep the checkout outside the web root.

For a single file to keep or carry between devices, run `npm run offline` and open **offline/AlQenaei-Storybook.html** in a browser. It includes the recordings, art, fonts, software and records. External references, Universe and Kout require a connection. All eight stories work offline. Use HTTPS or localhost if your browser lacks Web Crypto support for local files. Try restoring a fictional backup before taking real notes.

اضغط على «ابدأ الحكاية» واسمع سالفة يوسف من دروسه في الأحساء ليوم اجتمع التجّار في بيته. اضغط على الصورة عشان تفتح سؤالها. في كل حكاية نشاط تقدر تجرّبه أو تتخطّاه. عند النهاية يوقف الراوي، وإنت تختار شنو تسمع بعدها.

| In the reader | Try this |
|---|---|
| الحكايات · Stories | Follow eight connected stories through 29 illustrated scenes. Both languages have full narration. Switch during a sentence or activity to stay in the same place. |
| دفتر التاجر · The merchant’s ledger | Tap the picture, turn the card and open the historical record. Each illustration has a different question. Use Full story text to jump to a passage. |
| على مهلك · Read at my pace | Advance one passage at a time without sound. Listen resumes from your reading position. A+ enlarges text. |
| دفتر الأختام · My stamps | Collect up to eight stamps, from the pledge tray to the coffee pot. Every activity is optional and available separately here. Turn on progress saving only on a device you trust. |
| أسئلة · Quiz | Answer five questions and open the corresponding scene details. |
| شجرة العائلة · Family tree | Search a name in Arabic or English. Choose any branch to explore generations, follow either parent or compare two people. |
| الخط الزمني · Timeline | Filter the historical catalogue by period and subject. |
| الأماكن · Places | Select one of seven approximate locations. The map uses modern boundaries and leaves private addresses out. |
| الديوانية · Diwaniya | Try four conversation prompts or keep a personal 30-minute calendar reminder in Kuwait time. Only this room offers external links to the [virtual courtyard](https://universe.bawes.net/@/bawes/bawes/diwaniya) and [multiplayer Kout](https://kout.bawes.net). Copying an invitation never sends it. |
| المكتبة · Library | Browse bilingual titles and play the related stories inside the reader. |
| دفتري · My notebook | Start a personal branch, add mothers and fathers, trace common ancestors, record interviews and export a password-protected file. The notebook lives in memory until the page closes or reloads. |
| مشاركة · Contribute | Prepare a draft in your own mail app to Khalid@bawes.net. Only a public title and a short template are prefilled. You decide whether to send. |
| عن المشروع · About | Read the privacy notes. Under Downloads, save the public JSON, JSONL or GEDCOM. |

Press **/** or **Ctrl/⌘ K** to search. Language changes keep the current page. Links such as `#ar/story/sisters` and `#en/journey/diwan` use stable public identifiers. Never put a personal name or private note in a URL.

## What this edition covers

The [family tree](docs/family-tree.md) covers 5,451 records across 20 branches and unassigned entries. It includes all 76 historical profiles, keeps 29 bilingual scenes and follows 6,273 parent links. All branches have equal standing. The tree is a draft and includes anonymous positions and explicitly uncertain readings.

- [New historical evidence](docs/additions.md) traces three more maternal links, with individual source locators.
- [Which Diwan, which year?](docs/fact-check.md) separates the gatherings, the school site and the present Shuwaikh venue.
- [Start a conversation with your grandmother](docs/oral-history.md) and review who may keep or share each item.
- [Whose house?](docs/film.md) is a bilingual short-film treatment with a shot list and source notes.
- [Long-term plan](docs/roadmap.md) covers additional branches, listening sessions, a spatial Diwaniya and future machine readers.
- [Preservation and removal](docs/stewardship.md) describes restoration and response to a privacy concern. Read [AGENTS.md](AGENTS.md) before contributing. A GitHub PR here is public at creation.

## Carry it forward

`data/history.json` and `data/lineages.json` hold the people and evidence. `data/catalog.json` indexes public external works. Use `readArchive()` in [scripts/archive.mjs](scripts/archive.mjs) to apply sourced supplemental parent links. The build validates the release digests in `data/reviewed.json`. A matching digest is a change detector. Human review still determines accuracy, consent and rights. The separate tree snapshot is validated by `scripts/tree.mjs`. The visitor edition strips third-party URLs and citation details before the build.

| Generated file | Purpose |
|---|---|
| `dist/index.html` | Web reader, default Arabic with RTL layout and English alternate |
| `dist/pictures/` and `dist/narration/` | Local illustrations, map and 16 full MP3 tracks |
| `dist/alqenaei.json` | Historical profiles, stories and local catalogue in Arabic and English |
| `dist/records.jsonl` | One typed record per line, including explicit parent edges |
| `dist/history.ged` | GEDCOM 7 interchange for the 76 historical profiles and their recorded parents |
| `dist/SHA256SUMS` | Checksums of the public outputs, including media. In dist, run `sha256sum -c SHA256SUMS` on Linux. |

The private notebook stays in browser memory until a deliberate export. A visitor can separately choose to remember their chapter positions, completed stories and stamp IDs on this device. The reader has no remote API, analytics, advertising or automated submissions. It loads art and recordings from the same host. The host may log those requests. For distribution use a fresh build and the files above only. See [verification](docs/verification.md) for test scope.

## Rights and credits

The audio guide uses synthetic voices from ElevenLabs, Abu Saqr for Arabic and Georgia for English. The speakers perform full original scripts in Arabic and English. The documents and evidence notes are for reference. No voice represents a relative. `data/guide.json` holds the scripts. `data/narration.json` pairs them with durations, audio and script digests and word timings. Keep all 58 source MP3s with the scripts. The order, bilingual word counts per passage and illustration questions live in `data/book.json`. The build checks every word count before joining constant-rate frames in `scripts/bind.mjs`. Each language has 150 corresponding passages. Source files retain the original metadata. The generated full tracks contain audio frames only. No voice service runs when visitors press play.

The paintings are original AI-generated interpretations for this edition. They do not establish how any particular family member, building or event looked. The geographic base is adapted from [Natural Earth](https://www.naturalearthdata.com/) country polygons, simplified and clipped to the region. The reader embeds locally hosted [Readex Pro](assets/readex-pro.txt), [Aref Ruqaa](assets/aref-ruqaa.txt) and [Fraunces](assets/fraunces.txt) under their respective OFL terms. The earlier Noto files retain [their license](assets/OFL.txt).

Linked texts, photographs, charts, audio and video remain with their respective custodians. No third-party media license is implied. The repository owner has yet to select a software license. Keep code licensing separate from decisions about the family record.
