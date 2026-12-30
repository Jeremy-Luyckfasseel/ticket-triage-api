import { MODEL, triage } from './triage.js';
import { docsPage } from './docs.js';
import { openapi } from './openapi.js';

export const MIN_CHARS = 10;
export const MAX_CHARS = 2000;
const MAX_BYTES = 10_000;

const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'x-content-type-options': 'nosniff'
};
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body, null, 2) + '\n', { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers, ...extra } });
const error = (status, code, message, extra) => json({ error: { code, message } }, status, extra);

/** Read the body without trusting content-length, which a client can leave out or fake. */
async function readText(request) {
  if (!request.body) return '';
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) { all.set(chunk, at); at += chunk.byteLength; }
  return new TextDecoder().decode(all);
}

async function handleTriage(request, env) {
  if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
    return error(415, 'unsupported_media_type', 'Send JSON with the header content-type: application/json.');
  }
  const { success } = await env.LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
  if (!success) return error(429, 'rate_limited', 'At most 10 requests per minute. Try again in a minute.', { 'retry-after': '60' });

  const body = await readText(request);
  if (body === null) return error(413, 'too_large', `The request body can be at most ${MAX_BYTES} bytes.`);
  let input;
  try { input = JSON.parse(body); } catch { return error(400, 'invalid_json', 'The body is not valid JSON.'); }
  if (typeof input?.text !== 'string') return error(422, 'invalid_text', 'Add a "text" field with the support message.');
  const text = input.text.trim();
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    return error(422, 'invalid_text', `"text" must be ${MIN_CHARS} to ${MAX_CHARS} characters long. Yours has ${text.length}.`);
  }

  let result;
  try {
    result = await triage(env.AI, text);
  } catch (cause) {
    // Log the cause, never the message: it can hold personal data.
    console.error('model call failed:', cause?.message);
    return error(503, 'model_unavailable', 'The AI model did not answer. The free daily quota may be used up. Try again later.');
  }
  if (!result) return error(502, 'unusable_answer', 'The AI model gave an answer that failed validation. Try again.');
  return json({ ...result, model: MODEL });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (pathname === '/triage') {
      if (request.method !== 'POST') return error(405, 'method_not_allowed', 'Use POST /triage.', { allow: 'POST, OPTIONS' });
      return handleTriage(request, env);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return error(405, 'method_not_allowed', 'Use GET here.', { allow: 'GET, OPTIONS' });
    if (pathname === '/') return new Response(docsPage, { headers: { 'content-type': 'text/html; charset=utf-8', ...headers } });
    if (pathname === '/openapi.json') return json(openapi);
    if (pathname === '/health') return json({ status: 'ok' });
    return error(404, 'not_found', 'See / for the documentation.');
  }
};
