# design.md: Shlokya

> Last updated: 2026-12-27
> Status: frontend built on sample data; backend not connected
> Items marked **(default)** were chosen by Claude, not stated in the interview, and can be changed.

## Overview

Shlokya is a spiritual companion app. A person describes their situation or problem in a short chat, and the app suggests shlokas, songs and products from its own database, explaining why each shloka suits them. One Next.js codebase serves the website and the Play Store app.

- **Users:** any age from 13 up
- **Language:** English interface; verses in Devanagari
- **Content:** Sanatana Dharma: Bhagavad Gita, deity stotras, Vedas and Upanishads, everyday shlokas
- **Price:** free, no payments in version one
- **Timeline:** as soon as possible; website first, then Play Store

## Who builds what

| Part | Owner |
|---|---|
| All screens, sample data, API client, Android wrapper | Frontend (this repo) |
| Supabase database, login configuration, AI suggestions, content API, push sending | Hemanth |

This phase delivers the **full UI running on sample data**. The backend plugs in later through the contract below, without screen changes.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| App | Next.js (App Router), TypeScript | Requested; one codebase for web and mobile |
| Styling | Plain CSS with variables **(default)** | The scene is custom, so a utility library adds little |
| Login | Supabase Auth with Google | Same service as the database |
| Database | Supabase Postgres | Hemanth's side |
| Hosting | Vercel **(default)** | Simple Next.js deployment |
| Android | Trusted Web Activity wrapping the live site **(default)** | Uses Chrome, so Google login and web push work as on the website |

Capacitor is the alternative wrapper. It allows reminders scheduled on the device, but needs a native Google login because Google blocks sign-in inside embedded web views. Confirm library versions and the wrapper choice against current docs before building.

## Screens

| Route | Screen | Login |
|---|---|---|
| `/` | Deity screen: swipe, speak or type; one free conversation | No |
| Sign-in sheet | Google sign-in, 13+ confirmation, terms; appears after the free conversation | No |
| `/` (again) | Further conversations on the same screen | Yes |
| `/browse` | Search and filter shlokas and songs | Yes |
| `/shloka/[id]` | Verse, source, expandable reading help, audio | Yes |
| `/japa` | Japa counter and streaks | Yes |
| `/settings` | Reminder time, sign out, delete account | Yes |
| `/privacy`, `/terms` | Legal pages, needed for Play Store | No |

Navigation: tabs (Talk, Browse, Japa, Settings) at the bottom on phones and the top on desktop. They hide while a verse is shown.

## Features

### 1. Situation chat
- Someone who can't find the words can tap a ready-made way to begin.
- Free typing; at most 2 follow-up questions, then suggestions.
- Suggestions come only from the database. The AI never writes verses.
- Chats are **not saved**. They live in memory and disappear when closed. The UI says so, and that messages are processed by an AI service to produce a reply.
- States: empty with example prompts, thinking, follow-up, results, no match, error with retry, offline, usage limit reached.

### 2. Suggestions
- **Shloka:** Devanagari verse, source reference, "Why this suits you", tap to expand transliteration and meaning.
- **Song:** own audio player where rights exist, YouTube embed or outside link otherwise.
- **Product:** image, name, description and a button driven by data (`shop`, `whatsapp`, `cart` or `none`), because the selling method is undecided.

### 3. Browse and search
Search by text; filter by god, feeling and source. The shloka for today sits at the top.

### 4. Japa counter
The chosen god sits inside a ring of 108 beads. Large tap target, target count (default 108), vibration where supported, daily streak. Stored on the device until the backend is connected **(default)**.

### 5. Daily shloka reminder
The user picks a time. The permission prompt appears only after they turn it on. Sending requires Hemanth's backend; this phase builds the settings UI.

### 6. Safety flow
When a message suggests self-harm, abuse or a medical emergency:
1. Show help first, with tap-to-call numbers.
2. Show no products.
3. Then offer one calming shloka.

Proposed India numbers, to verify before launch: 112 (emergency), 14416 (Tele-MANAS), 181 (women), 1098 (children). Detection belongs on the backend; the UI renders the `support` response. The app never presents a shloka or product as a cure.

## API contract (for Hemanth)

All requests carry the Supabase user token, except the one free guest conversation. `/suggest` must allow that with a strict guest limit.

| Method | Path | Returns |
|---|---|---|
| POST | `/suggest` | `SuggestResponse` |
| GET | `/shlokas?q=&category=&deity=&situation=` | `{ items: Shloka[] }`; add paging when the library outgrows one page |
| GET | `/shlokas/:id` | `Shloka`, or 404 if missing |
| GET | `/songs?q=` | `{ items: Song[] }` |
| GET | `/daily` | `Shloka`; shown at the top of Browse and used for the reminder |
| PUT | `/reminder` | 204. Body: `{ enabled, time, timezone }`; a push subscription is added when sending is built |
| DELETE | `/account` | 204 |

```ts
// Copied from src/lib/api/types.ts, which is the source of truth.
// The client sends the whole short chat each time because the server stores nothing.
type DeityId = "krishna" | "rama" | "shiva" | "durga" | "lakshmi" | "saraswati" | "ganesha" | "hanuman";

type Situation =
  | "worry" | "fear" | "grief" | "anger" | "confidence" | "loneliness" | "guilt"
  | "money" | "conflict" | "illness" | "beginning" | "restless" | "gratitude";

type Category = "gita" | "stotra" | "veda" | "everyday";

type Shloka = {
  id: string;
  title: string;
  /** One verse quarter per line. */
  devanagari: string;
  transliteration: string;
  meaning: string;
  source: string;
  category: Category;
  /** Empty means the verse belongs to no single deity. */
  deities: DeityId[];
  situations: Situation[];
  audioUrl?: string;
  /** False until a knowledgeable person has checked the text. */
  verified: boolean;
};

type Song = {
  id: string;
  title: string;
  artist: string;
  deities: DeityId[];
  situations: Situation[];
  media: { kind: "audio" | "youtube" | "link"; url: string };
};

type Product = {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  priceInr?: number;
  action: { kind: "shop" | "whatsapp" | "cart" | "none"; url?: string };
};

type Message = { role: "user" | "assistant"; text: string };
type SuggestRequest = { deity: DeityId; messages: Message[] };

type SuggestResponse =
  | { type: "followup"; question: string }
  | { type: "suggestions"; shlokas: { item: Shloka; why: string }[]; songs: Song[]; products: Product[] }
  | { type: "support"; message: string; helplines: { name: string; phone: string }[]; comfort?: Shloka }
  | { type: "nomatch"; message: string };
```

Errors: the app reads only the status: 401 for signed out, 429 for limit reached.

**Backend requirements:** search shortlists database items, then the AI returns chosen item IDs plus reasons; reject IDs not in the shortlist. Do not log message text. Apply per-user limits. Keep AI keys on the server.

## How the AI chooses

Use a **decision model** that scores verses people have already tagged, not a self-trained small model: conversations aren't saved, so there is nothing to train on. Evidence, costs and a test plan are in `docs/decision-model-research.md`.

Until `/suggest` exists, `src/lib/match.ts` stands in with keyword matching. It is for previewing the app, not for launch.

## File structure

```
src/
  app/             routes listed above, styles, manifest
  components/      TalkScreen (conversation), Scene (deity and place), DeityPicker, Verse,
                   BrowseScreen, JapaScreen, SettingsScreen, SignIn, shared pieces
  lib/api/         types, client (switch), mock, http
  lib/             session, theme, voice, japa, match (keyword stand-in)
  data/            sample shlokas, songs, products, deity palettes and greetings
scripts/art/       the sculpting kit and the eight figures
public/art/        rendered artwork
tests/             matching, safety and japa rules
docs/              decision-model research
```

Screens use only `getApi()` from `lib/api/client.ts`. `NEXT_PUBLIC_API_MODE` switches between `mock` and `http`.

**To connect the backend:** set `NEXT_PUBLIC_API_MODE=http` and `NEXT_PUBLIC_API_URL`, then replace the preview sign-in in `lib/session.ts` with Supabase.

**Deity artwork** is sculpted in code by `scripts/art` and saved in `public/art`, so it is free and can be changed:
- `node scripts/art/render.mjs krishna --draft out.png` draws a quick check picture. Add `--face` for a close-up.
- `node scripts/art/render.mjs` renders the final night and day images, then `node scripts/art/faces.mjs` cuts the round portraits.
- To use other art, replace the files in `public/art`, keeping their names and the 460:500 shape.

## Design direction

Built from the prototype `designs/darshan.html`. The first three directions in `designs/directions.html` were rejected.

**Idea:** the chosen god is the centre of the screen, with one voice button below. Mist gathers while the person shares what troubles them and clears when the verse arrives.

| Topic | Decision |
|---|---|
| First screen | One deity fills it; swipe to change god, then speak or type |
| Who replies | The deity's answer is always a real verse. A guide explains it. AI never speaks as the god or as "I" |
| First version gods | Krishna, Rama, Shiva, Devi (Durga, Lakshmi, Saraswati), Ganesha, Hanuman |
| Art | Sculpted in code like a murti, lit for night and day; calm faces, eyes lowered. To be checked by a knowledgeable person |
| Background | Each god's own place; mist and light follow the conversation |
| Voice | Speak or type; reply is shown, and can be played aloud on tap |
| Motion | Subtle; the deity's face never moves; honours the reduced-motion setting |
| Verse moment | Same screen transforms; the Sanskrit appears line by line; scroll for guidance, song, product |
| Lettering | Tiro Devanagari Sanskrit for verses and names; Hanken Grotesk for the interface |
| Modes | Night and daybreak versions of every scene, following the phone |
| Feeling | Peace, warmth, trust |

## Build plan

1. **Visual directions:** 2-3 options; one is approved.
2. **Foundation:** project setup, theme, navigation, API types, sample data, mock login.
3. **Core:** landing, login, chat, suggestions, safety flow.
4. **Library:** browse, shloka page, song player.
5. **Practice:** japa counter, reminder settings.
6. **Finish:** all states, accessibility, responsive checks, installable web app.
7. **Connect:** swap mock for Hemanth's API and Supabase login.
8. **Play Store:** Android wrapper, listing, privacy details, closed testing if the account requires it.

## Done for this phase (steps 1-6)

- Every screen works on phone and desktop with sample data.
- Every `SuggestResponse` type can be triggered and displays correctly.
- Reloading the chat leaves no trace of the conversation.
- Sample verses have a cited source and are marked unverified until a knowledgeable person checks them.

## Still to decide

| Question | Needed by |
|---|---|
| How products are sold | Before connecting real products |
| Who enters and verifies content | Before launch |
| Monthly budget and AI provider | Before Hemanth builds `/suggest` |
| Consent for ages 13-17: Indian data law treats under-18s as children and may require verifiable parental consent; 18+ avoids this | Before public launch |
| Rights for each audio recording and modern translation | Before adding each item |

## Not in version one

Saved chats, favourites, in-app payments, iPhone app, languages beyond English, admin screen.

## Current status

- [x] Interview complete
- [x] design.md approved (2026-12-23)
- [x] Visual direction chosen
- [x] Frontend built on sample data (2026-12-27)
- [x] Deity art made for all eight gods (2026-12-27)
- [ ] Deity art checked by a knowledgeable person
- [ ] Verses, translations and helpline numbers checked by a person
- [ ] Backend connected
- [ ] Play Store release
