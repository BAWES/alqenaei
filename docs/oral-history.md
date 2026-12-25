# سوالفنا · A private interview notebook

## أول قعدة

ابدأ بصورة أو فنجان قهوة. خلّ الراوية تختار موضوعها، ولا تعرض عليها الشجرة من البداية. اسألها إذا تبي تسولف من غير تدوين أو تسجيل. وإذا وافقت على التدوين، اسألها عن التسجيل بشكل منفصل.

> يدتي، ودي أحفظ السالفة بكلامج. تسمحين لي أكتبها عندي؟ وإذا في شي ما تبينّي أكتبه نطوفه. ما راح أشارك شي إلا عقب ما نراجعه سوا.

| الموضوع | سؤال ممكن | متابعة |
| --- | --- | --- |
| ذكريات الطفولة | شنو أول يوم من طفولتج تتذكرينه؟ | شنو كانت ريحة البيت؟ |
| نساء العائلة | منو كانت تلمّكم بالبيت؟ | منو من البنات ما انذكر اسمها بالصورة؟ |
| الفريج | إذا طلعنا من بيتكم وين نروح؟ | تقدرين ترسمين السكة؟ |
| الديوان | وين كانوا يتيمّعون قبل ديوان الشويخ؟ | شفتي هالشي أو أحد سولف لج عنه؟ |
| صورة | منو صوّرها؟ | شنو صار عقبها؟ |
| الأجيال الياية | شنو ودّج عيال عيالنا يعرفون عنج؟ | شنو نخليه بينّا؟ |

استخدم ألقاباً بدل الأسماء الكاملة. لا تدخل أي رقم مدني أو عنوان سكن أو بيانات اتصال أو معلومات تخص الأطفال. إذا ما تعرف صلة القرابة، خلّها مفتوحة. دوّن الروايتين إذا اختلفت الذكريات، ولا تثبت صلة من كلام غير مؤكّد.

**الدفتر خاص ومؤقت.** احفظ الإضافات في الدفتر أولاً، ثم نزّل نسخة مشفّرة قبل إعادة تحميل الصفحة أو إغلاقها. جرّب فتح النسخة في تبويب ثانٍ، واحفظ عبارة المرور في مكان آخر. ما فيه استرجاع للعبارة. لا ترفق النسخة في بلاغ أو مستودع.

## A first session

Set aside twenty minutes. Invite the narrator to choose the object, language and length of the conversation. A quiet cup of tea without recording is a complete visit. Use the [Oral History Association’s best practices](https://oralhistory.org/best-practices/) as a guide to preparation, care, review and future access.

1. Agree who may keep notes. Ask separately before recording sound, making photographs, transcribing, using an AI service, quoting, or distributing anything. Agree how to change those decisions and when to revisit retention.
2. Start with the narrator’s own memory. Ask who was present, how they knew, and which details came from someone else. For women identified through a household title or kunya, keep the exact words and ask how they wish to be identified. Avoid guessing a legal name.
3. Record a short alias for the session. If a separate recording is authorised, keep its original offline in restricted encrypted storage. For each excerpt, note the recording code, time range, a faithful transcription, uncertainty and any secondhand attribution. Preserve dialect. Keep translations and interpretation distinct.
4. Read the words back and offer edits, omissions or deletion. Arrange a later review. Do not infer consent from family ties or a prior website. Other people mentioned need independent consideration.
5. If two accounts differ, preserve each with its own source. Research historical records separately. Leave disputed kinship out of the tree pending review.

## Using My notebook

1. **My branch.** Give yourself an alias. Select Mother or Father to add a parent, or use Edit to link a person already recorded. Select a parent and add another child to create a sibling. Add the second parent using Edit on the child. A possible archive match is an annotation. It does not merge people, assert lineage, or change a public record.
2. **Kinship.** Choose two people. The result describes the second relative to the first. The viewer follows recorded parent links and displays up to four nearest shared-ancestor trails, one per shared ancestor. It cannot infer lineage through co-parenting, distinguish all forms of sibling relationships or represent every legal or social tie.
3. **Interviews.** Cycle through optional prompts, select an interview subject and enter the narrator’s alias, date if known, question and notes. If a subject is uncertain, keep your own alias selected and describe the uncertainty. The checkbox confirms permission to keep a private note. The audience setting is a reminder only. No setting publishes or sends anything. If permission to keep a note is withdrawn, delete the note and address all previous copies.
4. **Save before exporting.** Interview and person drafts survive in-app navigation and language changes within this tab. A reload or close loses them. Backups include saved entries only. Browser warnings are unreliable on phones. Download a backup after each session.
5. **Encrypted backup.** Use a unique long passphrase with at least 12 characters. Check that the browser saved the file and open it in a fresh tab before clearing your original. Restoring an authenticated backup asks before replacing an existing notebook. A failed import leaves it unchanged. Public GEDCOM and JSON exports exclude the notebook.
6. **Clear.** Use Clear, then close the tab. Downloaded files, old backups, browser downloads history and operating-system copies are separate. Never attach a backup, real alias list, private transcript or consent record to GitHub, even in a private issue.

## Stewardship and recovery

Use a trusted device and an inspected offline build. Browser extensions, compromised devices, predictive keyboards and password managers are outside the notebook's control. Encryption protects the downloaded file. Anyone with access to the open notebook can read it. Keep two independently protected copies and check restoration regularly. Agree on a future custodian and a separate way to recover the passphrase. Respect the narrator’s agreed retention period, including previous copies.

The application accepts a UTF-8 JSON envelope in a file named `notebook.alq`. The version tag is `alqenaei-notebook/v1`. Binary fields `salt`, `iv`, and `cipher` are ordinary Base64. The browser's Web Crypto API derives a 256-bit AES-GCM key using PBKDF2-HMAC-SHA-256, 600,000 iterations, the UTF-8 passphrase without normalization, and a fresh 16-byte salt. Each save uses a new 12-byte IV. The UTF-8 version tag is authenticated as additional data. The final 16 bytes of the cipher field are the authentication tag.

The decrypted UTF-8 JSON carries `version` 1, `people` and `interviews`. Person 1 is the starting alias. Parent IDs of 0 mean unknown. Archive source IDs are optional references to the public edition. Interviews use a local person ID in `about` and a separate alias in `speaker`. See the validation function in `app/notebook.js` for exact fields and limits. Version 1 accepts up to 3,000 people and 3,000 notes with a combined plaintext size below 4 MiB. The reader checks structure, IDs, references, parent conflicts, cycles and size before replacing the open book. Test restoration with synthetic data first.

A public story requires a separate editorial process. Review specific words, images and relationships with the people concerned. Document rights, the intended audience, duration, attribution and any limits on redistribution. Explain that a Git commit can be copied indefinitely. Keep revocable, identifying or uncertain material outside Git. Create new public text only from cleared evidence. Do not automate promotion of any notebook entry.
