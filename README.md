# ذاكرة القناعات · AlQenaei

![Contemporary illustration of Kuwait's waterfront](assets/shore.webp)

مبادرة مستقلة لحفظ ذاكرة عائلة القناعات في الكويت. تصفّح الشجرة، وامشِ بين بيوت الفريج، واسمع حكاية الديوان من أكثر من مصدر. يمكنك إضافة فرعك وتدوين سوالف الأهل في دفتر خاص. احفظ نسخة مشفّرة قبل إغلاق الصفحة. لا تضع معلومات شخصية أو تسجيلات خاصة في المستودع أو التعليقات.

A bilingual family history reader, designed to work after the server is gone. The [original family website](https://alqenaei.net/) and the people who built it are the starting point. This project is independent of its custodians.

## Open the archive

Use Node 22 or newer. There are no packages to install, service accounts or API keys.

```sh
npm run check
```

Open **dist/index.html** in a modern browser. The single file carries the application, typefaces, illustrations and public records. External sources require a connection. Use HTTPS or localhost if your browser lacks Web Crypto support for local files. Try restoring a fictional backup before taking real notes. Do not publish the checkout as a web root.

| In the reader | Try this |
|---|---|
| شجرة العائلة · Family tree | Search for حصة or Abdulaziz. Follow immediate relatives or expand the entire connected group. Compare two people. Read the evidence on each profile. |
| الخط الزمني · Timeline | Filter by period or subject. Follow four story trails through the quarter, women's lives, the Diwan and Bombay. |
| الأماكن · Places | Select one of seven approximate locations. The map uses modern boundaries and leaves private addresses out. |
| الديوانية · Diwaniya | Open a question card before the reading. Download a 30-minute calendar entry in Kuwait time. Arrange any private call separately. |
| المكتبة · Library | Browse 59 selected resources and open the research sources. Consult the [source inventory](docs/catalog.md) for the 19 branches and 97 original chart links. |
| دفتري · My notebook | Start a personal branch, add mothers and fathers, trace common ancestors, record interviews and export a password-protected file. The notebook lives in memory until the page closes or reloads. |
| عن المشروع · About | Download the public JSON or GEDCOM. Save a correction request as text to send privately yourself. No form submits to a server. |

Press **/** or **Ctrl/⌘ K** to search. Language changes keep the current page. Links such as `#ar/story/sisters` and `#en/journey/diwan` use stable public identifiers. Never put a personal name or private note in a URL.

## What this edition covers

50 selected historical profiles, 43 documented parent links and 29 bilingual stories. The chart inventory covers all 19 branch pages recorded on 25 December 2026. The interactive tree is a partial transcription. Unknown relatives remain open. The archive makes no claim to list every family member. Please read the [research notes](docs/research.md) for competing dates, separate households and the uncertainty around the present Diwan's origins.

- [Start a conversation with your grandmother](docs/oral-history.md) and review who may keep or share each item.
- [Whose house?](docs/film.md) is a bilingual short-film treatment with a shot list and source notes.
- [Long-term plan](docs/roadmap.md) covers additional branches, listening sessions, a spatial Diwaniya and future machine readers.
- [Preservation and removal](docs/stewardship.md) describes restoration and response to a privacy concern. Read [AGENTS.md](AGENTS.md) before contributing. A GitHub PR here is public at creation.

## Carry it forward

`data/history.json` and `data/lineages.json` hold the people and evidence. `data/catalog.json` indexes public external works. Use `readArchive()` in [scripts/archive.mjs](scripts/archive.mjs) to apply sourced supplemental parent links. The build validates the release digests in `data/reviewed.json`. A matching digest is a change detector. Human review still determines accuracy, consent and rights.

| Generated file | Purpose |
|---|---|
| `dist/index.html` | Standalone reader, default Arabic with RTL layout and English alternate |
| `dist/alqenaei.json` | Complete merged public data with Arabic and English strings |
| `dist/records.jsonl` | One typed record per line, including explicit parent edges |
| `dist/history.ged` | GEDCOM 7 genealogy interchange with names and parent groupings. Retain the JSON for source context. |
| `dist/SHA256SUMS` | Checksums of these four files. In dist, run `sha256sum -c SHA256SUMS` on Linux. |

The browser notebook and public data never share a storage layer. The reader has no remote API, analytics, advertising, automated submissions or background media fetches. For distribution use a fresh build and the files above only. See [verification](docs/verification.md) for test scope.

## Rights and credits

The paintings are original AI-generated interpretations for this edition. They do not establish how any particular family member, building or event looked. The geographic base is adapted from [Natural Earth](https://www.naturalearthdata.com/) country polygons, simplified and clipped to the region. The WOFF files are subsets of Noto Naskh Arabic Bold and Noto Sans Arabic Regular. See [OFL.txt](assets/OFL.txt) for Google credits and the font license.

Linked texts, photographs, charts, audio and video remain with their respective custodians. No third-party media license is implied. The repository owner has yet to select a software license. Keep code licensing separate from decisions about the family record.
