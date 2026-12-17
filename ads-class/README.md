# ကြော်ငြာ သင်ခန်းစာ

Meta, Google and TikTok ad lessons in Burmese and English: an animation of each campaign, then the same ten steps to tick off.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

Upload `out/` to any web host, at the root of a domain.

Every page exists twice: Burmese at `/…`, English at `/en/…`. The button at the top right opens the same page in the other language, and ticked steps are shared.

| Page | What is on it |
|---|---|
| `/` | Introduction, lessons by goal, beginner lessons, platforms, budget check, common questions |
| `/course` | Six lessons in order for beginners |
| `/platforms` | Meta, Google and TikTok; each has its own lesson list at `/meta`, `/google`, `/tiktok` |
| `/meta/engagement` and so on | One lesson |
| `/practice` | Practising without spending money |
| `/progress` | Lessons finished and left |

| To change | Edit |
|---|---|
| Site name, platform notes, beginner course | `lib/site.ts` |
| Lesson text | `lib/campaigns.ts` (Meta), `lib/google.ts`, `lib/tiktok.ts` |
| Links to the ad tools, what to finish first, where to stop before paying | `lib/practice.ts` |
| Words on the pages themselves, in both languages | `TEXT` at the top of each file in `views/`, and in `components/Lesson.tsx`, `Progress.tsx`, `StartGuide.tsx`, `CampaignFlow.tsx` |
| English wording of a lesson | `lib/english.json` |
| Menu and language button | `components/SiteNav.tsx` |
| Topic list and "where do I start" questions | `lib/guides.ts` |
| Colours and layout | `app/globals.css`, `app/home.css`, `components/*.css` |

Ticked steps are stored in the student's own browser (`lib/progress.ts`); nothing is sent anywhere.

## Changing a lesson in both languages

Lessons are written in Burmese. `lib/english.json` holds the English for each Burmese sentence, with numbers replaced by `{1}`, `{2}` and so on. After changing or adding a Burmese sentence, add its English there too. If one is missing, `npm run build` stops and names the sentence.
