export const docsPage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ticket triage API</title>
<style>
:root{color-scheme:light dark}body{font:17px/1.55 system-ui,sans-serif;max-width:720px;margin:auto;padding:32px 18px}
h1{line-height:1.1;margin:0 0 8px}textarea{width:100%;font:16px system-ui;padding:10px;min-height:110px;box-sizing:border-box}
button{font:600 16px system-ui;padding:12px 20px;margin:10px 0;cursor:pointer}pre{background:light-dark(#f1f3f6,#1b2027);padding:14px;overflow-x:auto;border-radius:6px}
</style></head><body>
<h1>Ticket triage API</h1>
<p>Send a support message in Dutch, French or English. You get back a category, a priority and a short summary, so a helpdesk can see at a glance what to pick up first.</p>
<form id="f"><label for="t">Try it (don't enter personal data)</label>
<textarea id="t" maxlength="2000">Sinds vanochtend kan niemand op de tweede verdieping nog op het wifi-netwerk. We hebben om 11 uur een klant op bezoek.</textarea>
<button>Sort this message</button></form>
<pre id="o" role="status">The answer appears here.</pre>
<h2>Call it yourself</h2>
<pre id="c"></pre>
<ul><li>Text: 10 to 2,000 characters.</li><li>Limit: about 10 requests a minute per visitor.</li><li>Messages are not stored by this API. They are processed by Cloudflare Workers AI.</li><li>The AI can be wrong. Let a person check before acting on a priority.</li></ul>
<p>Full description: <a href="/openapi.json">openapi.json</a></p>
<script>
document.getElementById('c').textContent="curl -X POST "+location.origin+"/triage \\\\\\n  -H 'content-type: application/json' \\\\\\n  -d '{\\"text\\":\\"Mon ecran reste noir depuis ce matin.\\"}'";
document.getElementById('f').onsubmit=async e=>{e.preventDefault();const o=document.getElementById('o');o.textContent='Working...';
try{const r=await fetch('/triage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:document.getElementById('t').value})});o.textContent=JSON.stringify(await r.json(),null,2)}catch{o.textContent='No connection. Try again.'}};
</script></body></html>`;
