# Decision model or small ML model for choosing shlokas and songs?

> Researched 2026-12-23 to 2026-12-27. Prices and features change; check them again before building.
> No model was tested on Shlokya's own data. Everything below is published evidence plus reasoning.

## Answer

**Start with a decision model, choosing from verses that people have tagged by hand.** Do not train a small model yet.

The deciding reason is training data. A small model has to learn from hundreds or thousands of labelled messages. Shlokya doesn't save conversations, so it has none, and saving them would break the promise made to users.

Revisit a small model once there is a labelled set of examples, or if messages must never leave our own servers.

## What each one is

| | Decision model | Small trained model |
|---|---|---|
| What it does | Reads text and answers fixed questions: yes/no, pick one, or a score, each with a probability | Sorts text into the labels it was trained on |
| Needs training data | No. Questions are written in plain English | Yes |
| Adding a new situation | Add a question | Collect examples and train again |
| Can invent a verse | No, it writes no text | No |
| Who runs it | Usually a paid API | Us: hosting, updates, monitoring |
| Privacy | Messages go to a provider | Messages can stay with us |

Small ready-made emotion models exist, but they give general labels such as "sadness". They don't know that exam worry and grief need different verses.

## The options

| Model | Price per 1M input tokens | Limits and notes | Source |
|---|---|---|---|
| OpenAI Decisions API (`gpt-6-luna`) | $0.10, output free | Up to 400 questions per request. Zero data retention for eligible customers | [OpenAI docs](https://developers.openai.com/api/docs/guides/decisions) |
| Liquid d1 | $0.02 to $0.042 | Up to 128 questions. Retention not stated | [guide](https://docs.liquid.ai/guides/decision-model-guide), [model](https://docs.liquid.ai/lfm/models/d1) |
| Jev | $0.042 | Text only | [Firecrawl](https://www.firecrawl.dev/blog/openai-decisions-api-vs-jev) (third party) |
| Cloudflare Clef 9B / 27B | $0.038 / $0.24 | Up to 64 questions. Open weights, so we could host it | [4Geeks](https://metrics.4geeksacademy.com/en/blog/ai-tools/cloudflare-clef-decision-models) (third party) |

**None of these sources says how well the model handles Hinglish.** This is the biggest unknown, because many users will write that way.

## What the evidence says

**For small trained models**
- On sorting bank questions into 77 types, a small trained model scored 89.9%. OpenAI Decisions scored 79.2% with definitions and 84.7% with examples. This is [one blog's test](https://stacktoheap.com/blog/2026/10/08/jev-the-decisions-strike-back/), seen through [Composio's summary](https://composio.dev/content/jev-vs-openai-decisions-api), and not repeated independently.
- On naming emotions, trained small models beat large models used without examples: [2403.06108](https://arxiv.org/abs/2403.06108), [2312.09731](https://arxiv.org/abs/2312.09731). Giving the large model a few examples [closes much of the gap](https://journals.flvc.org/FLAIRS/en/article/view/141637).

**For decision models**
- On financial text, decision models beat embedding-based classifiers on 12 of 13 single-text tasks. Models trained for one exact task were still stronger at that task ([2611.38951](https://arxiv.org/pdf/2611.38951), read as a search summary only).

**Closest project to Shlokya**
- [Pragya](https://arxiv.org/html/2601.06607v1) recommends Sanskrit verses. Matching by meaning put a good verse in the top three 72% of the time, against 45% for keywords. Only five people tested it, so treat this as encouraging, not proof.

**Reading this together:** a trained model wins when the task is fixed and examples exist. Shlokya has neither yet. Emotion alone is also the wrong target: the app needs situation, intensity, safety and verse fit together.

## Recommended design

1. **People prepare the library.** Each verse gets its situations and gods, plus an approved "why this suits you" note for each situation. The app only ever shows approved words.
2. **Shortlist in the database.** Filter by chosen god and tags. No AI needed.
3. **One decision request** asks everything together:
   - Is there a risk of self-harm, abuse or a medical emergency?
   - Which situation fits best, and how strong is the feeling?
   - Is there enough to answer, or is a follow-up question needed?
   - How well does each shortlisted verse and song fit, from 0 to 1?
4. **Plain code acts on the scores.** Risk shows help first. A high score shows the verse. Low scores ask one approved follow-up question, then admit there is no match.

Songs work the same way: tag them by god and situation, then score them in the same request. Products should be matched by tags only, and never shown when risk is flagged.

**Safety needs two layers.** Run a fixed list of crisis phrases alongside the model, and show help if either one fires. Use a low threshold: showing help unnecessarily is far better than missing someone.

### Cost, estimated at OpenAI's price

| Library sent per request | Tokens | Cost per request | 10,000 requests |
|---|---|---|---|
| 30 shortlisted verses | about 2,000 | about $0.0002 | about $2 |
| 300 verses, no shortlist | about 18,000 | about $0.0018 | about $18 |

These are my token estimates, not measured bills.

## Test before choosing

1. Write 150 realistic messages: English, Hinglish, short, vague, and some about crisis. Invent them; don't use real chats.
2. Have two people who know the texts mark which verses are acceptable for each.
3. Run each option and measure:
   - how often the first verse is acceptable
   - how often any of the top three is acceptable
   - **how many crisis messages were missed**, reported separately
   - time taken, and Hinglish against English
4. Set the score thresholds from these results, not by guessing.

Compare at least two decision models and the current keyword matcher. If the keyword matcher is nearly as good, keep it as the fallback for when the provider is down.

## When to move to a small model

Move when at least one is true:
- there are about 1,000 or more labelled examples, invented or given with clear consent (a working rule of thumb, not a published threshold)
- messages must stay on our own servers; try Cloudflare Clef's open weights first
- the decision model fails the Hinglish test and examples don't fix it

## Where this plugs in

[`src/lib/match.ts`](../src/lib/match.ts) is a keyword stand-in for all of this, so the app can be tried today. Hemanth's `POST /suggest` replaces it. The screens don't change.
