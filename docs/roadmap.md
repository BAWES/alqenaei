# What to keep, what to build next

## الفكرة

تكفي قعدة وحدة مع يدّتك عشان نبدأ. خلّها تختار البيت أو الصورة، واحفظ كلامها بلهجتها. خلّ عندها حق التعديل والحذف، واسألها شنو تبي يوصل لعيال عيالها. الدفتر خاص. السجل المنشور له مراجعة ثانية تراعي كل شخص ممكن نعرفه من الحكاية.

The repository is the public edition. The reader is one way to see it. A future custodian can maintain it with a text editor and Node. Family members need only a browser. Give a relative an offline copy for reading and a blank notebook for their own stories.

## The next four visits

1. **A walk through the neighbourhood.** Bring a blank sheet. Ask your grandmother where she went from home and who was there. Let her choose names or nicknames. Record where each memory came from, and whether you may revisit it. Keep drawings private, especially where they identify a home.
2. **The women in the photograph.** Ask about sisters, aunts, neighbours, teachers, midwives and hosts. Which names stayed with a house? Which people had more than one name? Ask before showing the [house eight story](../data/history.json). Keep what she remembered before seeing it distinct from later identifications.
3. **The Diwan.** Invite a second account separately. Ask about the earliest occasion each person remembers, the name of the place then, and who arranged food, welcomed visitors and preserved papers. Distinguish memories of Sheikh Yusuf's gathering, Ali Al-Mutawa's Diwaniya and the present venue in Shuwaikh. Seek a dated programme, building record or newspaper caption for the present venue.
4. **Return the story.** Read back an edited passage beside the full account. Offer a private family copy, a shorter passage for a specific audience or deletion. A voice, translation, film, printed book and permanently public repository each need their own decision. Keep every permission record outside Git.

## From a chart to a reviewed relationship

Work through [the inventory](catalog.md) one sheet at a time, starting with a household you can identify from another source. Begin with historical figures. Leave recent generations, living or uncertain identities and minors out of the public files. Do not bulk-submit the charts to OCR or AI services. The original chart links may change. Seek permission to preserve originals independently.

| In restricted working notes | In the public edition after review |
|---|---|
| Branch ID, chart number, retrieval date, position in chart, edition, reading and alternative spellings | Stable source ID, public URL, locator and Arabic label with an English reading |
| Trace the connecting line manually. Compare another reading and inspect continuations at the page edges. | One supported parent pointer on the child. A blank side states no conclusion. |
| Check namesakes by branch, parent, context, time and another record. Log disagreements separately. | Separate IDs while identity is unresolved. Retain a sourced statement of uncertainty when safe. |
| Keep permission, removal instructions, third parties and private facts offline. | Write an original, minimal biography after rights and privacy review. Link external works in context. |

Apply the same evidentiary standard to both parents. Do not let absence of a name erase a woman's documented work. A deed, endowment, letter or account can support a profile even without parent links. Review changed IDs, both languages, dates and the GEDCOM derivative against the source, then run the checks in [AGENTS.md](../AGENTS.md). A new branch should have an independent reading before release.

## Bring the archive into a gathering

A host can run the existing Diwaniya in a fresh tab over an independently arranged private call. Share that tab only. Spend five minutes welcoming people, ten listening to the first memory, five on a linked reading, five inviting a different recollection and five deciding what stays in the room. Leave recording off by default. Keep room links, invitations and participants outside the public archive. The calendar file contains only the generic title and time.

For a future spatial Diwaniya, use a separate invitation-controlled space. Stage arrival in a shaded courtyard. Keep the entrance and exits walkable. Provide a low-noise reading table, a seating circle, a projection wall and an easy route back to the browser. Open a specific public story at a table by ID. Only the host advances a group reading. Joining never imports a family profile or opens a notebook. Give guests a quiet text-only route, captions and controls for leaving or muting. Rehearse on phones with a fictional audience and verify invitation expiry, moderation, accessibility and deletion before inviting relatives. Keep any Universe adapter optional. No game, map or room service is needed to read the archive.

## A film and a listening collection

Begin with [Whose house?](film.md). Record a scratch reading without family voices. Clear reproduction of any scans, then prepare captions with dialect preserved, an English translation, a text transcript, timecodes and provenance. Review each cut with contributors. Store clearances and originals apart from distributable versions. If a guest declines, use the proposed paper-only ending. The second episode could contrast a recollection of summer reading with an archived interview once the actual footage and date are checked.

## For future machine readers

Read the UTF-8 JSONL file one line at a time. Key records by (type, id). The types are person, parent, event, source, place, branch, collection and narration. Each narration ID matches its event. Two types may use the same ID. A parent record goes from child to parent, with a mother or father role. Its profileSources are the child's reference set. Consult the research notes to resolve the exact passage. An event links people and places by ID. A listed person may be a narrator or earlier namesake. A year can be a sorting approximation. Use the bilingual date field for display.

A source-led reader should return an answer with the record ID, original locator and source URL. Preserve conflicting accounts. If asked when the present Shuwaikh building opened, distinguish evidence for specific gatherings from the missing opening record. If asked whether the two Muhammad bin Yusuf households are identical, leave the question open. Never infer relatives from co-occurrence, a surname, a photograph or a guessed lifespan. Do not ingest user notebooks, follow the links to profile recent families or transmit private searches. Index the reviewed public edition alone and retire superseded records when a correction arrives.

## Release and succession

For a public web launch, confirm the corrections mailbox is monitored, establish the project's independent status and choose a license for the code separately. Review the text with a Kuwaiti Arabic reader and test the encrypted download and recovery on a real iPhone. Keep a versioned offline release, checksums and a rollback copy. A replacement host can serve the full [static build](deployment.md) under a subdirectory. Keep third-party analytics, fonts and meeting scripts off the reader origin.

A future maintainer should be able to [restore the edition](stewardship.md) without a GitHub account, follow one Arabic mother–child path and explain an unresolved entry. Rehearse this annually. Keep institution names, source locators and recovery guidance on paper as well. Private backup keys pass separately to an agreed custodian, subject to the narrator's wishes.
