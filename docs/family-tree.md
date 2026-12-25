# شجرة العائلة · Family tree

تضمّ المسوّدة ٥٬٤٥١ سجلّاً، بينها ١٠٢ سجلّ بلا اسم صالح للعرض. ابدأ بالاسم واسم الأب، أو اختر فرعاً ثم «تتبّع الأجيال». تظهر الأسماء المتشابهة كلٌّ على حدة. يوضّح «القرابة» كل خطوة بين الاسمين. الصلات المحتملة لا تدخل في المسار.

## What the numbers mean

The interactive edition has 5,451 records. It combines 5,433 entries in the family draft with 76 historical profiles. Fifty-eight overlaps retain the original story identifiers. Eighteen historical records remain separate. These counts measure entries. Two entries may still refer to one person.

The draft contains 4,795 entries in 20 branches, including 1,088 women, and 638 unplaced entries. Unplaced people can be parents or spouses. The draft includes unnamed slots and collective descriptions. We kept 102 such positions anonymous, leaving 5,349 named records across the combined tree. The short labels are reading aids. We excluded free-text descriptions, family annotations, account details, raw identifiers and contact information.

The original charts yielded 3,683 printed label occurrences plus two page labels. They correspond to 3,530 positions after accounting for repeated diagrams and continuations. The 13 المطوع charts show 898 occurrences across 861 positions. These numbers overlap the draft. Adding them to its total would count many people twice.

| Branch | Original profiles | Family draft | Combined branch view |
|---|---:|---:|---:|
| الايوب | 1 | 244 | 244 |
| البدر | 5 | 31 | 36 |
| الجاسم | 2 | 288 | 288 |
| الخليل | 0 | 30 | 30 |
| السلمان | 0 | 25 | 25 |
| العبدالإله | 5 | 203 | 204 |
| العلي | 0 | 42 | 42 |
| القناعي | 0 | 166 | 166 |
| المسلم | 4 | 559 | 559 |
| المطوع | 25 | 1,162 | 1,166 |
| الياسين | 2 | 169 | 169 |
| بن بدر | 0 | 57 | 57 |
| بن حردان | 0 | 142 | 142 |
| بن حمدان | 2 | 30 | 32 |
| بن سري | 20 | 1,232 | 1,236 |
| بن سلامة | 0 | 48 | 48 |
| بن سياب | 0 | 12 | 12 |
| بن عبادة | 0 | 30 | 30 |
| بن ناجي | 3 | 228 | 231 |
| بو حمدي | 1 | 97 | 97 |
| Branch unassigned | 6 | 638 | 642 |

Five historical entries are also findable under a second branch. Both views open the same profile. Count distinct IDs for totals. The combined tree uses 4,758 father links and 1,515 mother links, up from 55 and six. It can also show 823 marriage links. A comparison tries a parent-and-child path first. If none is recorded, it can show a clearly labelled path through marriage.

## Reading decisions

- The review covered the headings and all 97 images. We used the relationships in the drawings when headings and roots differed. Repeated charts were aligned by the root, the parent, nearby siblings and descendants. We retained repeated labels on distinct lines. No name alone authorizes a merge.
- We found no wholly illegible printed label. Two blank line tips remain empty. Eleven chart readings have a conflict or ambiguity. These include حمد, سلمي, علال, two occurrences of طلال, زيد, two of عادل, هلال, محمد خالد and عمر. Four other draft entries need review, giving 15 flagged positions. The two flagged المطوع readings concern a spelling variant and a compound name with one connector.
- The calculator leaves out 15 potential father links, 284 potential mother links and 94 potential marriages. These include gaps in drawn connectors, conflicting placements, uncertain matches and ten placements where the draft’s paternal field pointed to a woman. No sex was inferred from a name. Thirteen missing mother targets were omitted. An existing historical parent takes precedence over an incompatible draft placement.
- An entry number beside a repeated name only distinguishes results. It carries no implication of birth order. Searching by a branch heading limits the directory to that branch. A shorter form that also serves as a given name can return both.
- The tree is a snapshot. No runtime calls, third-party links, citations, account system or automated updates are required. The ordinary archive downloads still contain the historical profile set. The interactive book embeds the additional records, so copies of it must be treated as public. A robots directive discourages indexing and provides no access control.

## Maintenance

`data/tree.json` has one row per draft position, grouped by branch. Each row is `[local ID, Arabic label, flags, father ID, mother ID]`. Zero or an omitted trailing position means absent. Empty labels are anonymous. Keep local numbers stable. The first flag is `M`, `F` or `U` (unspecified). Optional `q` marks an uncertain reading. Lower-case `f` and `m` mark tentative links. In `couples` an optional third value of 1 marks a tentative pair. Only explicit matches reuse historical IDs. The alias list preserves alternate spellings and longer labels. The dictionary maps labels to English transliterations.

Run `npm run check` and `npm run offline`. The build checks the reviewed file digest, labels, references, role conflicts, unique matches and cycles across both datasets. To correct a record, review the connected family, aliases and inverse links, update the entry without reusing IDs, then revise the digest and coverage tests. Keep private submissions and supporting documents out of Git.
