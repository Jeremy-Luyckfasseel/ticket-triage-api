# Ticket triage API

A small public AI API for helpdesks. Send it a support message in Dutch, French or English and it returns a category, a priority and a short summary, so someone can see at a glance what to pick up first.

**Why:** in a shared mailbox every message looks equally urgent. This API judges the impact a message describes, not the number of exclamation marks.

## Use it

```bash
curl -X POST https://ticket-triage-api.luyckfasseel-jeremy.workers.dev/triage \
  -H 'content-type: application/json' \
  -d '{"text":"Sinds vanochtend kan niemand op de tweede verdieping nog op het wifi-netwerk."}'
```

Recorded answer from the live API, 30 December 2026:

```json
{
  "category": "network",
  "priority": "critical",
  "summary": "Hele verdieping heeft geen wifi",
  "reason": "many people can't work",
  "model": "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
}
```

| Route | What it does |
| --- | --- |
| `POST /triage` | Sorts one message of 10 to 2,000 characters |
| `GET /` | Documentation with a form to try it |
| `GET /openapi.json` | OpenAPI 3.1 description |
| `GET /health` | Answers `{"status":"ok"}` |

## How it works

1. The Worker checks the content type, the size and the length of the text.
2. A rate limit of about 10 requests a minute per visitor protects the free quota.
3. Llama 3.3 70B on Cloudflare Workers AI answers in a fixed JSON schema.
4. The Worker checks that answer again. A category or priority outside the list is refused with a 502, never passed on.

Errors always look like `{"error":{"code":"...","message":"..."}}`.

## Safety and limits

- The message is quoted as data and angle brackets are removed, which makes prompt injection harder. It doesn't make it impossible. The worst result is a wrong label, because the output can only hold values from the schema and two short texts.
- The API doesn't store or log messages. Cloudflare processes them to run the model. Don't send personal data.
- The rate limit is approximate and counted per Cloudflare location.
- The summary should follow the language of the message, but it sometimes comes back in English.
- The AI can be wrong. In a live test on 30 December 2026 it chose the right category and priority for all seven messages, which is too few to call it reliable. A person should check a priority before acting on it.

## Run and deploy

```bash
npm install
npm test
npx wrangler dev      # needs a Cloudflare account, because the model runs there
npx wrangler deploy
```

The tests replace the model with a stand-in, so they need no account and cost nothing.

## AI help

Built by Jeremy Luyckfasseel, applied computer science student at Erasmushogeschool Brussel, with help from Claude for the design, code, tests and text.

MIT licence.
