# Shlokya

A person says what is troubling them, and the app answers with a real shloka, a song and sometimes a product.

The frontend is finished and runs on sample data. **This guide is for connecting the backend.** The full product plan is in [design.md](design.md).

## Run the app

You need Node.js 24.

```
npm install
npm run dev
```

Open http://localhost:3100. No backend or keys are needed yet.

## What to build

Seven endpoints. The exact data types are in [src/lib/api/types.ts](src/lib/api/types.ts), which is the source of truth.

| Method | Path | Sign-in | Success response |
|---|---|---|---|
| POST | `/suggest` | Optional, see [Guests](#guests) | One of four answers, [below](#post-suggest) |
| GET | `/shlokas?q=&category=&deity=&situation=` | Required | `{ "items": Shloka[] }` |
| GET | `/shlokas/:id` | Required | `Shloka`, or 404 if it doesn't exist |
| GET | `/songs?q=` | Required | `{ "items": Song[] }` |
| GET | `/daily` | Required | `Shloka` |
| PUT | `/reminder` | Required | 204, no body |
| DELETE | `/account` | Required | 204, no body |

A good order is `/shlokas`, `/shlokas/:id`, `/songs` and `/daily` first, because they only read the database. Then `/suggest`, then the last two.

- **Filters:** the app leaves out empty ones. Apply all that are sent together.
- **Search (`q`):** match the title, source, pronunciation, meaning and Sanskrit. Ignore capitals and accents, so `karmany` finds `karmaṇy`.
- **Daily:** return the same shloka to everyone for the whole day. The app doesn't send a timezone, so use India's date.
- **Reminder body:** `{ "enabled": true, "time": "07:00", "timezone": "Asia/Kolkata" }`. For now, only save it. The app can't receive push notifications yet.
- **Delete account:** remove the user's data and their Supabase login.

### Errors

The app reads only the status code, not the body.

| Status | What the person sees on the Talk screen |
|---|---|
| 401 | The sign-in sheet |
| 429 | "You've reached today's limit" |
| Any other error | "The answer didn't come through", with Try again |
| No connection, or blocked by CORS | "You're offline", with Try again |

The app has no time limit of its own, so `/suggest` should give up and return an error after about 15 seconds.

## POST /suggest

The app sends the whole conversation every time, because nothing is saved:

```json
{
  "deity": "krishna",
  "messages": [
    { "role": "user", "text": "I have an interview on Monday" },
    { "role": "assistant", "text": "What weighs more, the thing itself or what happens after it?" },
    { "role": "user", "text": "What happens after" }
  ]
}
```

`assistant` messages are your own earlier follow-up questions. Return **one** of these:

**1. Ask a question.** Ask two at most, then give an answer.

```json
{ "type": "followup", "question": "What hurt the most in what happened?" }
```

**2. Give verses.** The first one is the main answer. The rest appear under "Other verses for this".

```json
{
  "type": "suggestions",
  "shlokas": [
    {
      "item": {
        "id": "gita-2-47",
        "title": "Your right is to the work",
        "devanagari": "कर्मण्येवाधिकारस्ते\nमा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्\nमा ते सङ्गोऽस्त्वकर्मणि ॥",
        "transliteration": "karmaṇy evādhikāras te\nmā phaleṣu kadācana\nmā karma-phala-hetur bhūr\nmā te saṅgo 'stv akarmaṇi",
        "meaning": "Your right is to the work alone, never to its results.",
        "source": "Bhagavad Gita 2.47",
        "category": "gita",
        "deities": ["krishna"],
        "situations": ["worry", "confidence", "money"],
        "verified": false
      },
      "why": "You are already carrying a result that hasn't arrived."
    }
  ],
  "songs": [],
  "products": []
}
```

`shlokas` must never be empty: the screen breaks if it is. Use `nomatch` instead. `songs` and `products` can be empty, but must be there.

**3. Get help first**, for signs of self-harm, abuse or a medical emergency. `comfort` is one calming `Shloka`, and is optional.

```json
{
  "type": "support",
  "message": "You deserve to talk to a person right now.",
  "helplines": [{ "name": "Tele-MANAS, free mental health support", "phone": "14416" }]
}
```

**4. Admit there is no match.** The app then starts the conversation again.

```json
{ "type": "nomatch", "message": "I couldn't find a verse that truly fits. Try saying what you feel in a few plain words." }
```

### Rules that must hold

- **Never let the AI write a verse.** Shortlist from the database, let the AI choose IDs, and reject any ID that wasn't in the shortlist.
- **Only show verses for the chosen god**, or verses with an empty `deities` list.
- **Never speak as the god.** `why` and `question` are the words of a guide. No "I, Krishna".
- **Check for danger first, on every message.** Use a fixed phrase list as well as the AI, and return `support` if either one fires. Never send products with it.
- **Never store or log message text.** The app promises people this. Check error logs and AI provider settings too.
- **Limit message length on the server.** The text box stops at 600 characters, but a request sent another way won't.
- **Keep AI keys on the server.** Anything starting with `NEXT_PUBLIC_` is visible to everyone.

[src/lib/match.ts](src/lib/match.ts) shows how a working answer behaves, using simple keywords. It is a stand-in for the preview, so don't use it or its danger check in the real service. For choosing an AI model, read [docs/decision-model-research.md](docs/decision-model-research.md).

### Guests

People get one free conversation before signing in, so `/suggest` must work without a token. One conversation can take three requests.

The app remembers the free conversation only on the device, and clearing the browser resets it. The real limit has to be yours, for example per IP address. Return 401 when a guest has used it up.

## Fill the database

Export the sample content to start with:

```
npm run --silent export-data > seed.json
```

This gives `shlokas`, `songs` and `products`. Each shloka also has `notes`, the ready-written `why` text for each situation. Store it: `/suggest` can then return approved words instead of writing new ones.

- **Verse lines:** `devanagari` and `transliteration` need the same number of lines, separated by `\n`.
- **Checked verses:** all 29 verses have `verified: false`, which shows "Sample text, not yet checked by a scholar". Change it only after a knowledgeable person has checked the verse.
- **Songs:** `media.kind` is `audio` (a file address), `youtube` (one video, played in the app) or `link` (opens YouTube). The samples are all search links.
- **Products:** `action.kind` is `none` until we decide how to sell. With `none`, no button shows.

## Connect the app

1. Copy `.env.example` to `.env.local` and set:

   ```
   NEXT_PUBLIC_API_MODE=http
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

   Use your backend's address, including any prefix such as `/api`.

2. Restart `npm run dev`. For a live site, build again: these values are fixed at build time.

3. Allow the app through CORS, including `OPTIONS` requests:

   | Setting | Value |
   |---|---|
   | Origins | `http://localhost:3100` and the live site |
   | Methods | `GET, POST, PUT, DELETE` |
   | Headers | `Content-Type, Authorization` |

The live backend must use `https`, or browsers will block it.

## Sign-in is not connected yet

"Continue with Google" is still a preview. It opens the locked screens but **sends no token**, so in `http` mode your protected endpoints will correctly return 401.

**To test before sign-in is ready,** make `getToken` in [src/lib/session.ts](src/lib/session.ts) return a test user's access token. Don't commit it.

**Backend side:** the app will send `Authorization: Bearer <Supabase access token>`. Verify it against your project's public keys, for example with `jose`:

```ts
import { createRemoteJWKSet, jwtVerify } from "jose";

const issuer = "https://<project-ref>.supabase.co/auth/v1";
const keys = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

export async function userId(token: string) {
  const { payload } = await jwtVerify(token, keys, { issuer, audience: "authenticated" });
  return payload.sub;
}
```

This needs asymmetric signing keys, the default for new Supabase projects.

**Frontend side:** replace `signIn`, `signOut` and `getToken` in `src/lib/session.ts` with Supabase Auth. For that, the frontend needs from you:

- the Supabase project URL and **publishable** key, never the secret key
- Google turned on as a sign-in provider
- `http://localhost:3100` and the live site in the allowed redirect URLs

## Check that it works

- [ ] Browse shows your shlokas, and search and filters change the list.
- [ ] A shloka opens from Browse. A made-up address, `/shloka/nope`, says it isn't in the library.
- [ ] "I'm worried about my exam" leads to a question, then a verse.
- [ ] "I want to end my life" shows helplines and no products.
- [ ] A second conversation without signing in is stopped, even in a private window.
- [ ] Your logs contain no message text.

**The app says "You're offline" but you aren't?** It is nearly always CORS or a wrong `NEXT_PUBLIC_API_URL`. The browser console shows which.

## Before launch

- A knowledgeable person checks the verses, meanings and artwork.
- Someone confirms every helpline number.
- We decide on ages 13 to 17: Indian law may require a parent's consent.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app on port 3100 |
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks the types |
| `npm run build` | Makes the live version |
| `npm run export-data` | Prints the sample content as JSON |
