/* Chemistry Basics: offline service worker (made by _build/deploy_online.py, do not edit by hand).
   Version 20261213-042d2a2a. On install it saves EVERY file of the book; after that the book opens with no internet.
   A new deploy changes VERSION, so devices download the new copy once in the background, then switch. */
const VERSION = '20261213-042d2a2a';
const CACHE = 'chem-' + VERSION;
const FILES = ["index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable.png", "vendor/three.min.js", "worksheets/t1-l1-key.pdf", "worksheets/t1-l1.pdf", "worksheets/t1-l10-key.pdf", "worksheets/t1-l10.pdf", "worksheets/t1-l11-key.pdf", "worksheets/t1-l11.pdf", "worksheets/t1-l12-key.pdf", "worksheets/t1-l12.pdf", "worksheets/t1-l2-key.pdf", "worksheets/t1-l2.pdf", "worksheets/t1-l3-key.pdf", "worksheets/t1-l3.pdf", "worksheets/t1-l4-key.pdf", "worksheets/t1-l4.pdf", "worksheets/t1-l5-key.pdf", "worksheets/t1-l5.pdf", "worksheets/t1-l6-key.pdf", "worksheets/t1-l6.pdf", "worksheets/t1-l7-key.pdf", "worksheets/t1-l7.pdf", "worksheets/t1-l8-key.pdf", "worksheets/t1-l8.pdf", "worksheets/t1-l9-key.pdf", "worksheets/t1-l9.pdf", "worksheets/t10-l1-key.pdf", "worksheets/t10-l1.pdf", "worksheets/t10-l2-key.pdf", "worksheets/t10-l2.pdf", "worksheets/t10-l3-key.pdf", "worksheets/t10-l3.pdf", "worksheets/t11-l1-key.pdf", "worksheets/t11-l1.pdf", "worksheets/t11-l2-key.pdf", "worksheets/t11-l2.pdf", "worksheets/t11-l3-key.pdf", "worksheets/t11-l3.pdf", "worksheets/t11-l4-key.pdf", "worksheets/t11-l4.pdf", "worksheets/t11-l5-key.pdf", "worksheets/t11-l5.pdf", "worksheets/t11-l6-key.pdf", "worksheets/t11-l6.pdf", "worksheets/t2-l1-key.pdf", "worksheets/t2-l1.pdf", "worksheets/t2-l10-key.pdf", "worksheets/t2-l10.pdf", "worksheets/t2-l2-key.pdf", "worksheets/t2-l2.pdf", "worksheets/t2-l3-key.pdf", "worksheets/t2-l3.pdf", "worksheets/t2-l4-key.pdf", "worksheets/t2-l4.pdf", "worksheets/t2-l5-key.pdf", "worksheets/t2-l5.pdf", "worksheets/t2-l6-key.pdf", "worksheets/t2-l6.pdf", "worksheets/t2-l7-key.pdf", "worksheets/t2-l7.pdf", "worksheets/t2-l8-key.pdf", "worksheets/t2-l8.pdf", "worksheets/t2-l9-key.pdf", "worksheets/t2-l9.pdf", "worksheets/t3-l1-key.pdf", "worksheets/t3-l1.pdf", "worksheets/t3-l2-key.pdf", "worksheets/t3-l2.pdf", "worksheets/t3-l3-key.pdf", "worksheets/t3-l3.pdf", "worksheets/t4-l1-key.pdf", "worksheets/t4-l1.pdf", "worksheets/t4-l2-key.pdf", "worksheets/t4-l2.pdf", "worksheets/t4-l3-key.pdf", "worksheets/t4-l3.pdf", "worksheets/t4-l4-key.pdf", "worksheets/t4-l4.pdf", "worksheets/t4-l5-key.pdf", "worksheets/t4-l5.pdf", "worksheets/t4-l6-key.pdf", "worksheets/t4-l6.pdf", "worksheets/t4-l7-key.pdf", "worksheets/t4-l7.pdf", "worksheets/t5-l1-key.pdf", "worksheets/t5-l1.pdf", "worksheets/t6-l1-key.pdf", "worksheets/t6-l1.pdf", "worksheets/t6-l2-key.pdf", "worksheets/t6-l2.pdf", "worksheets/t6-l3-key.pdf", "worksheets/t6-l3.pdf", "worksheets/t6-l4-key.pdf", "worksheets/t6-l4.pdf", "worksheets/t7-l1-key.pdf", "worksheets/t7-l1.pdf", "worksheets/t7-l2-key.pdf", "worksheets/t7-l2.pdf", "worksheets/t7-l3-key.pdf", "worksheets/t7-l3.pdf", "worksheets/t7-l4-key.pdf", "worksheets/t7-l4.pdf", "worksheets/t8-l1-key.pdf", "worksheets/t8-l1.pdf", "worksheets/t8-l2-key.pdf", "worksheets/t8-l2.pdf", "worksheets/t8-l3-key.pdf", "worksheets/t8-l3.pdf", "worksheets/t9-l1-key.pdf", "worksheets/t9-l1.pdf", "worksheets/t9-l2-key.pdf", "worksheets/t9-l2.pdf", "worksheets/t9-l3-key.pdf", "worksheets/t9-l3.pdf", "worksheets/t9-l4-key.pdf", "worksheets/t9-l4.pdf"];

function tell(msg){ self.clients.matchAll({includeUncontrolled:true}).then(cs => cs.forEach(c => c.postMessage(msg))); }

async function saveAll(){
  const c = await caches.open(CACHE);
  let done = 0, failed = 0;
  const todo = [];
  for (const f of FILES) { if (!(await c.match(f))) todo.push(f); else done++; }
  if (!todo.length) return true;
  // Several at a time; the 16 MB book first so it is safe early.
  const queue = todo.slice();
  async function worker(){
    while (queue.length) {
      const f = queue.shift();
      try { const r = await fetch(f, {cache:'reload'}); if (!r.ok) throw 0; await c.put(f, r); }
      catch(e){ failed++; }
      done++;
      if (done % 3 === 0 || done === FILES.length) tell({type:'progress', done, total: FILES.length});
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  return failed === 0;
}

async function status(){
  const c = await caches.open(CACHE); let done = 0;
  for (const f of FILES) if (await c.match(f)) done++;
  return {type:'status', done, total: FILES.length};
}

// On install only the book itself is saved (so the page works); the rest comes from the
// "Save for offline" button, or is saved automatically if this device saved an older version before.
self.addEventListener('install', e => {
  e.waitUntil(caches.keys().then(async ks => {
    const had = ks.some(k => k.startsWith('chem-') && k !== CACHE);
    const c = await caches.open(CACHE);
    try { await c.add('index.html'); } catch(err) {}
    if (had) await saveAll();
  }));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('chem-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

let saving = null;
self.addEventListener('message', e => {
  const t = (e.data || {}).type;
  if (t === 'status') status().then(tell);
  if (t === 'save') {
    if (!saving) saving = saveAll().then(ok => { saving = null; tell({type: ok ? 'saved' : 'save-failed'}); });
    e.waitUntil && e.waitUntil(saving || Promise.resolve());
  }
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(c => c.match('index.html')).then(hit => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, {ignoreSearch:true}).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok) c.put(req, r.clone());
    return r;
  }))));
});
