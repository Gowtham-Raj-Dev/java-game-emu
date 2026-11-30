/* Zero-dependency Community Messages board for static CodeLove sites (codelove-analytics Firestore REST API). */
(function (root) {
  'use strict';
  var PROJECT = 'codelove-analytics';
  var API_KEY = 'AIzaSyDxvgBOnJBPpUNgoYk_8Dpk85ahxMrqv5I';
  var BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
  var SAFE_IMG_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
  var CATS = [
    { id: 'feedback', label: 'Feedback', color: '#6366f1', bg: 'rgba(99,102,241,.14)' },
    { id: 'suggestion', label: 'Suggestion', color: '#10b981', bg: 'rgba(16,185,129,.14)' },
    { id: 'feature', label: 'New Feature', color: '#8b5cf6', bg: 'rgba(139,92,246,.14)' },
    { id: 'bug', label: 'Bug Report', color: '#ef4444', bg: 'rgba(239,68,68,.14)' },
    { id: 'question', label: 'Question', color: '#f59e0b', bg: 'rgba(245,158,11,.15)' },
  ];
  var STATUS = {
    open: { label: 'Awaiting reply', color: '#f59e0b', bg: 'rgba(245,158,11,.15)' },
    replied: { label: 'Replied', color: '#10b981', bg: 'rgba(16,185,129,.15)' },
    planned: { label: 'Planned', color: '#6366f1', bg: 'rgba(99,102,241,.15)' },
    done: { label: 'Done', color: '#10b981', bg: 'rgba(16,185,129,.18)' },
  };
  var SORTS = [
    { v: 'newest', l: 'Newest first' },
    { v: 'top', l: 'Most upvoted' },
    { v: 'discussed', l: 'Most replies' },
  ];
  var CSS = '' +
    '.cl-comm[data-theme="light"],.cl-comm[data-theme="auto"]{--cb-surface:#ffffff;--cb-surface-2:#f5f6f9;--cb-border:rgba(15,23,42,.11);--cb-ink:#0f172a;--cb-muted:#5b6475;--cb-reply-bg:rgba(15,23,42,.03);--cb-reply-border:rgba(15,23,42,.1);--cb-author-bg:rgba(16,185,129,.09);--cb-author-border:rgba(16,185,129,.3);--cb-shadow:0 12px 32px rgba(15,23,42,.14)}' +
    '.cl-comm[data-theme="dark"],html.dark .cl-comm[data-theme="auto"],html[data-theme="dark"] .cl-comm[data-theme="auto"],body.dark .cl-comm[data-theme="auto"]{--cb-surface:#14151a;--cb-surface-2:#1c1e26;--cb-border:rgba(255,255,255,.11);--cb-ink:#f4f4f6;--cb-muted:#a1a1aa;--cb-reply-bg:rgba(255,255,255,.03);--cb-reply-border:rgba(255,255,255,.1);--cb-author-bg:rgba(16,185,129,.11);--cb-author-border:rgba(16,185,129,.32);--cb-shadow:0 16px 36px rgba(0,0,0,.55)}' +
    '@media(prefers-color-scheme:dark){html:not(.light):not([data-theme="light"]) .cl-comm[data-theme="auto"]{--cb-surface:#14151a;--cb-surface-2:#1c1e26;--cb-border:rgba(255,255,255,.11);--cb-ink:#f4f4f6;--cb-muted:#a1a1aa;--cb-reply-bg:rgba(255,255,255,.03);--cb-reply-border:rgba(255,255,255,.1);--cb-author-bg:rgba(16,185,129,.11);--cb-author-border:rgba(16,185,129,.32);--cb-shadow:0 16px 36px rgba(0,0,0,.55)}}' +
    '.cl-comm{max-width:1120px;margin:0 auto;padding:28px 16px 64px;color:var(--cb-ink);font-family:inherit}' +
    '.cl-comm *{box-sizing:border-box}' +
    '.cl-comm-hero{text-align:center;max-width:680px;margin:0 auto 28px}' +
    '.cl-comm-pill{display:inline-block;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:color-mix(in srgb,var(--cb-accent) 14%,transparent);color:var(--cb-accent);border:1px solid color-mix(in srgb,var(--cb-accent) 32%,transparent)}' +
    '.cl-comm-title{margin:12px 0 8px;font-size:clamp(26px,4vw,38px);font-weight:800;letter-spacing:-.025em;line-height:1.15;color:var(--cb-ink)}' +
    '.cl-comm-sub{margin:0;font-size:15px;line-height:1.6;color:var(--cb-muted)}' +
    '.cl-comm-stats{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:18px;margin-top:16px;padding:8px 18px;border-radius:999px;background:var(--cb-surface);border:1px solid var(--cb-border);font-size:13px;color:var(--cb-muted)}' +
    '.cl-comm-stats b{color:var(--cb-ink);font-weight:700}' +
    '.cl-comm-stack{max-width:920px;margin:0 auto;display:flex;flex-direction:column;gap:20px}' +
    '.cl-comm-card{background:var(--cb-surface);border:1px solid var(--cb-border);border-radius:16px;padding:20px}' +
    '.cl-comm-compose{position:static}.cl-comm-h2{margin:0 0 2px;font-size:18px;font-weight:700;color:var(--cb-ink)}' +
    '.cl-comm-note{margin:0 0 14px;font-size:13px;color:var(--cb-muted)}' +
    '.cl-comm-form{display:flex;flex-direction:column;gap:12px}' +
    '.cl-comm-meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px 18px}' +
    '.cl-comm-submit-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-top:2px}' +
    '.cl-comm-submit-left{display:flex;flex-wrap:wrap;align-items:center;gap:10px;flex:1 1 320px}' +
    '.cl-comm-input.cl-comm-name{width:220px;max-width:100%;flex:0 1 220px}' +
    '@media(max-width:640px){.cl-comm-input.cl-comm-name{width:100%;flex:1 1 100%}.cl-comm-submit-bar .cl-comm-btn{width:100%}}' +
    '.cl-comm-field{display:flex;flex-direction:column;gap:6px}' +
    '.cl-comm-label{display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;color:var(--cb-ink)}' +
    '.cl-comm-count{font-weight:500;color:var(--cb-muted)}' +
    '.cl-comm-chips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.cl-comm-chip{border:1px solid var(--cb-border);background:var(--cb-surface-2);color:var(--cb-muted);padding:6px 11px;border-radius:999px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}' +
    '.cl-comm-chip.sm{padding:4px 10px;font-size:12px}' +
    '.cl-comm-chip.active{background:var(--cb-accent);color:var(--cb-accent-ink);border-color:var(--cb-accent)}' +
    '.cl-comm-input,.cl-comm-textarea{width:100%;border:1px solid var(--cb-border);background:var(--cb-surface-2);color:var(--cb-ink);border-radius:10px;padding:10px 12px;font:inherit;font-size:14px;outline:none}' +
    '.cl-comm-input.sm{flex:1 1 180px;min-width:160px;padding:7px 12px;font-size:13px}' +
    '.cl-comm-textarea{resize:vertical;min-height:96px;line-height:1.5}' +
    '.cl-comm-textarea.sm{min-height:68px;font-size:13.5px}' +
    '.cl-comm-input:focus,.cl-comm-textarea:focus{border-color:var(--cb-accent)}' +
    '.cl-comm-attach-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}' +
    '.cl-comm-attach-btn{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:9px;border:1px dashed var(--cb-border);background:var(--cb-surface-2);color:var(--cb-ink);font-size:12.5px;font-weight:600;cursor:pointer}' +
    '.cl-comm-attach-btn:hover{border-color:var(--cb-accent);color:var(--cb-accent)}' +
    '.cl-comm-hint{font-size:11.5px;color:var(--cb-muted)}' +
    '.cl-comm-previews{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}' +
    '.cl-comm-prev{position:relative;width:76px;height:60px;border-radius:9px;overflow:hidden;border:1px solid var(--cb-border)}' +
    '.cl-comm-prev img{width:100%;height:100%;object-fit:cover;display:block;cursor:zoom-in}' +
    '.cl-comm-prev button{position:absolute;top:3px;right:3px;width:20px;height:20px;border:0;border-radius:50%;background:rgba(0,0,0,.72);color:#fff;font-size:13px;line-height:1;cursor:pointer}' +
    '.cl-comm-btn{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:10px;padding:11px 16px;background:var(--cb-accent);color:var(--cb-accent-ink);font:inherit;font-size:14px;font-weight:700;cursor:pointer}' +
    '.cl-comm-btn.sm{padding:7px 14px;font-size:13px}' +
    '.cl-comm-btn:disabled{opacity:.6;cursor:not-allowed}' +
    '.cl-comm-alert{padding:10px 12px;border-radius:10px;font-size:13px;line-height:1.45}' +
    '.cl-comm-alert.ok{background:rgba(16,185,129,.14);color:#10b981;border:1px solid rgba(16,185,129,.3)}' +
    '.cl-comm-alert.err{background:rgba(239,68,68,.14);color:#ef4444;border:1px solid rgba(239,68,68,.3)}' +
    '.cl-comm-feed{display:flex;flex-direction:column;gap:14px;min-width:0}' +
    '.cl-comm-toolbar{display:flex;flex-direction:column;gap:10px;padding:14px 16px}' +
    '.cl-comm-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}' +
    '.cl-comm-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex:1 1 260px;justify-content:flex-end}' +
    '.cl-comm-dd{position:relative}' +
    '.cl-comm-dd-btn{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;border:1px solid var(--cb-border);background:var(--cb-surface-2);color:var(--cb-ink);font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}' +
    '.cl-comm-dd-btn:hover,.cl-comm-dd-btn[aria-expanded="true"]{border-color:var(--cb-accent)}' +
    '.cl-comm-dd-menu{position:absolute;right:0;top:calc(100% + 6px);min-width:170px;z-index:40;padding:5px;border-radius:12px;background:var(--cb-surface);border:1px solid var(--cb-border);box-shadow:var(--cb-shadow);display:flex;flex-direction:column;gap:2px}' +
    '.cl-comm-dd-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:8px 10px;border:0;border-radius:8px;background:transparent;color:var(--cb-ink);font:inherit;font-size:13px;font-weight:500;text-align:left;cursor:pointer}' +
    '.cl-comm-dd-opt:hover{background:var(--cb-surface-2)}' +
    '.cl-comm-dd-opt.on{font-weight:700;color:var(--cb-accent);background:color-mix(in srgb,var(--cb-accent) 10%,transparent)}' +
    '.cl-comm-refresh{border:1px solid var(--cb-border);background:var(--cb-surface-2);color:var(--cb-ink);border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}' +
    '.cl-comm-list{display:flex;flex-direction:column;gap:12px}' +
    '.cl-comm-item{display:flex;flex-direction:column;gap:10px}' +
    '.cl-comm-item.pinned{border-color:color-mix(in srgb,var(--cb-accent) 55%,var(--cb-border))}' +
    '.cl-comm-item-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}' +
    '.cl-comm-badges{display:flex;flex-wrap:wrap;gap:6px}' +
    '.cl-comm-badge{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700}' +
    '.cl-comm-badge.neutral{background:var(--cb-surface-2);color:var(--cb-muted)}' +
    '.cl-comm-badge.pin{background:color-mix(in srgb,var(--cb-accent) 16%,transparent);color:var(--cb-accent)}' +
    '.cl-comm-badge.mine{background:rgba(59,130,246,.14);color:#3b82f6}' +
    '.cl-comm-vote{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1px solid var(--cb-border);background:var(--cb-surface-2);color:var(--cb-ink);font:inherit;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0}' +
    '.cl-comm-vote.voted{background:color-mix(in srgb,var(--cb-accent) 16%,transparent);border-color:var(--cb-accent);color:var(--cb-accent);cursor:default}' +
    '.cl-comm-meta{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--cb-muted)}' +
    '.cl-comm-meta b{color:var(--cb-ink)}' +
    '.cl-comm-msg{font-size:14.5px;line-height:1.6;color:var(--cb-ink);white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.cl-comm-imgs{display:flex;flex-wrap:wrap;gap:8px}' +
    '.cl-comm-img-btn{padding:0;border:1px solid var(--cb-border);border-radius:10px;overflow:hidden;background:var(--cb-surface-2);cursor:zoom-in;width:128px;height:92px}' +
    '.cl-comm-img-btn img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.cl-comm-replies{display:flex;flex-direction:column;gap:8px;margin-top:2px}' +
    '.cl-comm-reply{padding:11px 14px;border-radius:12px;background:var(--cb-reply-bg);border:1px solid var(--cb-reply-border);display:flex;flex-direction:column;gap:6px}' +
    '.cl-comm-reply.is-author{background:var(--cb-author-bg);border-color:var(--cb-author-border)}' +
    '.cl-comm-reply-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px}' +
    '.cl-comm-reply-who{display:inline-flex;align-items:center;gap:7px;color:var(--cb-ink)}' +
    '.cl-comm-dot{width:7px;height:7px;border-radius:50%;background:var(--cb-muted)}' +
    '.cl-comm-dot.author{background:#10b981}' +
    '.cl-comm-author-badge{display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:700;background:#10b981;color:#fff}' +
    '.cl-comm-reply-time{color:var(--cb-muted)}' +
    '.cl-comm-reply-body{font-size:14px;line-height:1.55;color:var(--cb-ink);white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.cl-comm-foot-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:2px}' +
    '.cl-comm-own-acts{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;margin-left:auto}' +
    '.cl-comm-edited{font-size:11.5px;color:var(--cb-muted);font-style:italic}' +
    '.cl-comm-reply-toggle{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;border:1px solid var(--cb-border);background:var(--cb-surface-2);color:var(--cb-ink);font:inherit;font-size:12px;font-weight:600;cursor:pointer}' +
    '.cl-comm-reply-toggle.xs{padding:2px 8px;font-size:11px}' +
    '.cl-comm-reply-toggle.muted{color:var(--cb-muted);background:transparent}' +
    '.cl-comm-reply-toggle.danger{background:#ef4444;border-color:#ef4444;color:#fff}' +
    '.cl-comm-reply-toggle.danger-ghost{color:#ef4444;border-color:rgba(239,68,68,.32);background:rgba(239,68,68,.08)}' +
    '.cl-comm-reply-toggle:hover:not(:disabled){border-color:var(--cb-accent);color:var(--cb-accent)}' +
    '.cl-comm-reply-toggle.danger:hover:not(:disabled){color:#fff;opacity:.9}' +
    '.cl-comm-edit-box{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:12px;background:var(--cb-surface-2);border:1px solid var(--cb-border)}' +
    '.cl-comm-edit-acts{display:flex;align-items:center;gap:8px}' +
    '.cl-comm-reply-right{display:inline-flex;align-items:center;gap:8px}' +
    '.cl-comm-rform{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;background:var(--cb-surface-2);border:1px solid var(--cb-border)}' +
    '.cl-comm-rform-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}' +
    '.cl-comm-empty{text-align:center;color:var(--cb-muted);padding:36px 20px;display:flex;flex-direction:column;align-items:center;gap:12px}' +
    '.cl-comm-lb{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.85);display:grid;place-items:center;padding:20px}' +
    '.cl-comm-lb img{max-width:94vw;max-height:88vh;border-radius:12px;object-fit:contain}' +
    '.cl-comm-lb-x{position:fixed;top:16px;right:20px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.65);color:#fff;font-size:22px;cursor:pointer}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rJson(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function wJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function getSecret() {
    try {
      var s = localStorage.getItem('cl_comm_secret_v1') || '';
      if (!/^[a-f0-9]{32,64}$/.test(s)) {
        var arr = new Uint8Array(24);
        crypto.getRandomValues(arr);
        s = Array.prototype.map.call(arr, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        localStorage.setItem('cl_comm_secret_v1', s);
      }
      return s;
    } catch (e) { return 'fallback-session-key-000000000000'; }
  }
  function sha256Hex(str) {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    return Promise.resolve('');
  }
  function makeProof(id, rev) { return sha256Hex(getSecret() + ':' + id + ':' + rev); }
  function makeOwnerHash(id, rev) { return makeProof(id, rev).then(function (p) { return p ? sha256Hex(p) : ''; }); }
  function rel(ms) {
    if (!ms) return 'just now';
    var d = Date.now() - ms;
    if (d < 60e3) return 'just now';
    if (d < 3600e3) return Math.floor(d / 60e3) + 'm ago';
    if (d < 86400e3) return Math.floor(d / 3600e3) + 'h ago';
    if (d < 7 * 86400e3) return Math.floor(d / 86400e3) + 'd ago';
    return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function parseImgs(f) {
    var vals = f && f.images && f.images.arrayValue && f.images.arrayValue.values;
    if (!Array.isArray(vals)) return [];
    return vals.map(function (v) { return v && typeof v.stringValue === 'string' && SAFE_IMG_RE.test(v.stringValue) ? v.stringValue : ''; }).filter(Boolean).slice(0, 2);
  }
  function toFsArr(imgs) {
    return { arrayValue: { values: (imgs || []).slice(0, 2).map(function (s) { return { stringValue: s }; }) } };
  }
  function parseDoc(doc) {
    if (!doc || !doc.name || !doc.fields) return null;
    var f = doc.fields;
    var s = function (k, d) { return f[k] && typeof f[k].stringValue === 'string' ? f[k].stringValue : (d || ''); };
    var b = function (k) { return !!(f[k] && f[k].booleanValue); };
    var n = function (k) { return Number(f[k] && f[k].integerValue || 0) || 0; };
    var t = function (k) { return f[k] && f[k].timestampValue ? (Date.parse(f[k].timestampValue) || 0) : 0; };
    return {
      id: doc.name.split('/').pop(),
      site: s('site'), name: s('name', 'Visitor'), category: s('category', 'feedback'),
      topic: s('topic'), message: s('message'), images: parseImgs(f), page: s('page'), vid: s('vid'),
      ownerHash: s('ownerHash'), rev: n('rev'),
      votes: n('votes'), replyCount: n('replyCount'), pinned: b('pinned'), status: s('status', 'open'),
      createdMs: t('createdAt'), editedMs: t('editedAt'), reply: s('reply'), replyBy: s('replyBy', 'Gowtham · Author'), repliedMs: t('repliedAt'),
    };
  }
  function parseReply(doc) {
    if (!doc || !doc.name || !doc.fields) return null;
    var f = doc.fields;
    var s = function (k, d) { return f[k] && typeof f[k].stringValue === 'string' ? f[k].stringValue : (d || ''); };
    var b = function (k) { return !!(f[k] && f[k].booleanValue); };
    var n = function (k) { return Number(f[k] && f[k].integerValue || 0) || 0; };
    var t = function (k) { return f[k] && f[k].timestampValue ? (Date.parse(f[k].timestampValue) || 0) : 0; };
    return { id: doc.name.split('/').pop(), name: s('name', 'Visitor'), isAuthor: b('isAuthor'), message: s('message'), images: parseImgs(f), ownerHash: s('ownerHash'), rev: n('rev'), createdMs: t('createdAt') };
  }
  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) return reject(new Error('Please choose an image file.'));
      var r = new FileReader();
      r.onerror = function () { reject(new Error('Could not read image.')); };
      r.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Invalid image file.')); };
        img.onload = function () {
          var max = 1024, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (w > max || h > max) {
            if (w >= h) { h = Math.round(h * max / w); w = max; }
            else { w = Math.round(w * max / h); h = max; }
          }
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var ctx = c.getContext('2d'); if (!ctx) return reject(new Error('Canvas unavailable.'));
          ctx.drawImage(img, 0, 0, w, h);
          var out = c.toDataURL('image/webp', 0.78);
          if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', 0.78);
          var q = 0.65;
          while (out.length > 260000 && q >= 0.35) { out = c.toDataURL('image/jpeg', q); q -= 0.1; }
          if (out.length > 275000 || !SAFE_IMG_RE.test(out)) return reject(new Error('Image is too large.'));
          resolve(out);
        };
        img.src = String(r.result || '');
      };
      r.readAsDataURL(file);
    });
  }

  function mount(target, opts) {
    if (!target) return;
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
    requestAnimationFrame(function () { window.scrollTo(0, 0); });

    var site = opts.site, siteName = opts.siteName || site, topics = opts.topics || [];
    var theme = opts.theme || 'auto', accent = opts.accent || '#5b5bd6', accentInk = opts.accentInk || '#ffffff';
    var state = {
      items: [], loading: true, error: '', tab: 'all', cat: 'all', sort: 'newest', sortOpen: false, q: '',
      formCat: 'feedback', formTopic: '', postImgs: [], notice: null, sending: false,
      openThreads: {}, replies: {}, rImgs: {}, rErr: {}, rSending: {}, zoomImg: '',
      owned: {}, ownedR: {}, editId: '', editCat: 'feedback', editTopic: '', editText: '', editImgs: [], editSaving: false, editErr: '',
      confirmDel: '', deleting: '', confirmDelR: '', deletingR: '',
    };
    var mine = rJson('cl_comm_mine_' + site, []);
    var voted = rJson('cl_comm_votes', []);
    function verifyOwned() {
      var list = state.items.filter(function (m) { return m.ownerHash && (mine.indexOf(m.id) >= 0 || state.owned[m.id]); });
      Promise.all(list.map(function (m) {
        return makeOwnerHash(m.id, m.rev).then(function (h) { return [m.id, h === m.ownerHash]; });
      })).then(function (pairs) {
        var changed = false, next = {};
        pairs.forEach(function (p) { if (p[1]) next[p[0]] = true; });
        Object.keys(next).concat(Object.keys(state.owned)).forEach(function (k) { if (!!next[k] !== !!state.owned[k]) changed = true; });
        state.owned = next;
        if (changed) draw();
      });
    }
    function verifyOwnedReplies() {
      var rs = [];
      Object.keys(state.replies).forEach(function (mid) {
        (state.replies[mid].list || []).forEach(function (r) { if (!r.isAuthor && r.ownerHash) rs.push(r); });
      });
      Promise.all(rs.map(function (r) {
        return makeOwnerHash(r.id, r.rev).then(function (h) { return [r.id, h === r.ownerHash]; });
      })).then(function (pairs) {
        var changed = false, next = {};
        pairs.forEach(function (p) { if (p[1]) next[p[0]] = true; });
        Object.keys(next).concat(Object.keys(state.ownedR)).forEach(function (k) { if (!!next[k] !== !!state.ownedR[k]) changed = true; });
        state.ownedR = next;
        if (changed) draw();
      });
    }

    if (!document.getElementById('cl-comm-style')) {
      var st = document.createElement('style'); st.id = 'cl-comm-style'; st.textContent = CSS; document.head.appendChild(st);
    }

    function loadReplies(msgId) {
      state.replies[msgId] = { loading: true, list: (state.replies[msgId] && state.replies[msgId].list) || [] };
      fetch(BASE + '/community/' + encodeURIComponent(msgId) + ':runQuery?key=' + API_KEY, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'replies' }],
            where: { fieldFilter: { field: { fieldPath: 'hidden' }, op: 'EQUAL', value: { booleanValue: false } } },
            orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'ASCENDING' }],
            limit: 100,
          },
        }),
      }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
        state.replies[msgId] = { loading: false, list: (Array.isArray(rows) ? rows : []).map(function (x) { return x.document ? parseReply(x.document) : null; }).filter(Boolean) };
        draw();
        verifyOwnedReplies();
      }).catch(function () {
        state.replies[msgId] = { loading: false, list: (state.replies[msgId] && state.replies[msgId].list) || [] };
      });
    }

    function fetchList() {
      state.loading = true; state.error = ''; draw();
      fetch(BASE + ':runQuery?key=' + API_KEY, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'community' }],
            where: { compositeFilter: { op: 'AND', filters: [
              { fieldFilter: { field: { fieldPath: 'site' }, op: 'EQUAL', value: { stringValue: site } } },
              { fieldFilter: { field: { fieldPath: 'hidden' }, op: 'EQUAL', value: { booleanValue: false } } },
            ] } },
            orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
            limit: 100,
          },
        }),
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t.indexOf('index') >= 0 ? 'Community index is warming up — click Refresh in a moment.' : 'Could not load messages.'); });
        return r.json();
      }).then(function (rows) {
        state.items = (Array.isArray(rows) ? rows : []).map(function (x) { return x.document ? parseDoc(x.document) : null; }).filter(Boolean);
        state.loading = false; draw();
        verifyOwned();
        state.items.filter(function (m) { return m.replyCount > 0; }).slice(0, 20).forEach(function (m) { loadReplies(m.id); });
      }).catch(function (e) {
        state.loading = false; state.error = e.message || 'Could not load messages.'; draw();
      });
    }

    function draw() {
      var savedName = ''; try { savedName = localStorage.getItem('cl_comm_name') || ''; } catch (e) {}
      var nameEl = target.querySelector('#clCommName'), msgEl = target.querySelector('#clCommMsg');
      var curName = nameEl ? nameEl.value : savedName, curMsg = msgEl ? msgEl.value : '';
      var rVals = {};
      target.querySelectorAll('[data-rtxt]').forEach(function (el) { rVals[el.dataset.rtxt] = el.value; });

      var replied = state.items.filter(function (m) { return !!m.reply || m.replyCount > 0 || m.status !== 'open'; }).length;
      var open = state.items.length - replied;
      var myCount = state.items.filter(function (m) { return mine.indexOf(m.id) >= 0; }).length;
      var q = state.q.trim().toLowerCase();
      var list = state.items.filter(function (m) {
        var hasRep = !!m.reply || m.replyCount > 0 || m.status !== 'open';
        if (state.tab === 'replied' && !hasRep) return false;
        if (state.tab === 'open' && hasRep) return false;
        if (state.tab === 'mine' && mine.indexOf(m.id) < 0) return false;
        if (state.cat !== 'all' && m.category !== state.cat) return false;
        if (q && (m.name + ' ' + m.topic + ' ' + m.message + ' ' + m.reply).toLowerCase().indexOf(q) < 0) return false;
        return true;
      }).sort(function (a, b) {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (state.sort === 'top' && b.votes !== a.votes) return b.votes - a.votes;
        if (state.sort === 'discussed' && b.replyCount !== a.replyCount) return b.replyCount - a.replyCount;
        return b.createdMs - a.createdMs;
      });

      var tabs = [['all', 'All (' + state.items.length + ')'], ['replied', 'Replied (' + replied + ')'], ['open', 'Open (' + open + ')']];
      if (myCount > 0) tabs.push(['mine', 'My Posts (' + myCount + ')']);
      var sortLbl = (SORTS.find(function (x) { return x.v === state.sort; }) || SORTS[0]).l;

      target.innerHTML = '<div class="cl-comm" data-theme="' + esc(theme) + '" style="--cb-accent:' + esc(accent) + ';--cb-accent-ink:' + esc(accentInk) + '">' +
        '<div class="cl-comm-hero"><span class="cl-comm-pill">' + esc(siteName) + ' Community</span>' +
        '<h1 class="cl-comm-title">Community Messages &amp; Suggestions</h1>' +
        '<p class="cl-comm-sub">' + esc(opts.subtitle || ('Share feedback, ideas or screenshots for ' + siteName + '. Anyone can reply and Gowtham · Author replies right here.')) + '</p>' +
        '<div class="cl-comm-stats"><span><b>' + state.items.length + '</b> messages</span><span><b>' + replied + '</b> replied</span><span><b>' + open + '</b> awaiting reply</span></div></div>' +
        '<div class="cl-comm-stack">' +
        '<section class="cl-comm-card cl-comm-compose"><h2 class="cl-comm-h2">Post feedback or suggestion</h2><p class="cl-comm-note">Dedicated to <b>' + esc(site) + '</b>. No account required.</p>' +
        '<form class="cl-comm-form" id="clCommForm">' +
        '<div class="cl-comm-meta-grid">' +
        '<div class="cl-comm-field"><span class="cl-comm-label">Message type</span><div class="cl-comm-chips">' + CATS.map(function (c) { return '<button type="button" class="cl-comm-chip' + (state.formCat === c.id ? ' active' : '') + '" data-fcat="' + c.id + '">' + c.label + '</button>'; }).join('') + '</div></div>' +
        (topics.length ? '<div class="cl-comm-field"><span class="cl-comm-label">Topic (optional)</span><div class="cl-comm-chips">' + topics.map(function (t) { return '<button type="button" class="cl-comm-chip sm' + (state.formTopic === t ? ' active' : '') + '" data-ftop="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>' : '') +
        '</div>' +
        '<label class="cl-comm-field"><span class="cl-comm-label">Message <span class="cl-comm-count" id="clCommCnt">' + curMsg.length + '/1500</span></span><textarea id="clCommMsg" class="cl-comm-textarea" rows="3" maxlength="1500" placeholder="' + esc(opts.placeholder || ('Share feedback, ideas or screenshots for ' + siteName + '…')) + '">' + esc(curMsg) + '</textarea></label>' +
        (state.postImgs.length ? '<div class="cl-comm-previews">' + state.postImgs.map(function (src, i) { return '<div class="cl-comm-prev"><img src="' + esc(src) + '" data-zoom="' + esc(src) + '"><button type="button" data-rm-pimg="' + i + '">×</button></div>'; }).join('') + '</div>' : '') +
        (state.notice ? '<div class="cl-comm-alert ' + state.notice.kind + '">' + esc(state.notice.text) + '</div>' : '') +
        '<div class="cl-comm-submit-bar"><div class="cl-comm-submit-left">' +
        '<input id="clCommName" class="cl-comm-input cl-comm-name" maxlength="50" required placeholder="Your name (e.g. Arjun, Priya)" aria-label="Your name" value="' + esc(curName) + '">' +
        '<label class="cl-comm-attach-btn"><input type="file" id="clPostImgIn" accept="image/*" multiple hidden ' + (state.postImgs.length >= 2 ? 'disabled' : '') + '><span>Attach images (' + state.postImgs.length + '/2)</span></label><span class="cl-comm-hint">or paste screenshot</span>' +
        '</div><button type="submit" class="cl-comm-btn" ' + (state.sending ? 'disabled' : '') + '>' + (state.sending ? 'Sending…' : 'Post to ' + esc(siteName)) + '</button></div></form></section>' +
        '<section class="cl-comm-feed"><div class="cl-comm-card cl-comm-toolbar">' +
        '<div class="cl-comm-row"><div class="cl-comm-chips">' + tabs.map(function (t) { return '<button type="button" class="cl-comm-chip' + (state.tab === t[0] ? ' active' : '') + '" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="cl-comm-refresh" id="clCommRef" ' + (state.loading ? 'disabled' : '') + '>' + (state.loading ? 'Syncing…' : '↻ Refresh') + '</button></div>' +
        '<div class="cl-comm-row"><div class="cl-comm-chips"><button type="button" class="cl-comm-chip sm' + (state.cat === 'all' ? ' active' : '') + '" data-cat="all">All types</button>' +
        CATS.map(function (c) { return '<button type="button" class="cl-comm-chip sm' + (state.cat === c.id ? ' active' : '') + '" data-cat="' + c.id + '">' + c.label + '</button>'; }).join('') + '</div>' +
        '<div class="cl-comm-controls"><div class="cl-comm-dd"><button type="button" class="cl-comm-dd-btn" id="clSortBtn" aria-expanded="' + state.sortOpen + '"><span>' + esc(sortLbl) + '</span><span>▾</span></button>' +
        (state.sortOpen ? '<div class="cl-comm-dd-menu">' + SORTS.map(function (o) { return '<button type="button" class="cl-comm-dd-opt' + (state.sort === o.v ? ' on' : '') + '" data-sort="' + o.v + '"><span>' + o.l + '</span>' + (state.sort === o.v ? '<span>✓</span>' : '') + '</button>'; }).join('') + '</div>' : '') + '</div>' +
        '<input type="search" id="clCommSearch" class="cl-comm-input sm" placeholder="Search messages…" value="' + esc(state.q) + '"></div></div></div>' +
        (state.error ? '<div class="cl-comm-card cl-comm-empty"><p>' + esc(state.error) + '</p><button type="button" class="cl-comm-btn sm" id="clCommRetry">Try again</button></div>' :
          state.loading && !state.items.length ? '<div class="cl-comm-card cl-comm-empty">Loading ' + esc(siteName) + ' messages…</div>' :
          !list.length ? '<div class="cl-comm-card cl-comm-empty">No messages here yet. Be the first to post for ' + esc(siteName) + '!</div>' :
          '<div class="cl-comm-list">' + list.map(function (m) {
            var cat = CATS.find(function (c) { return c.id === m.category; }) || CATS[0];
            var st = STATUS[m.reply && m.status === 'open' ? 'replied' : m.status] || STATUS.open;
            var isMine = mine.indexOf(m.id) >= 0, isVoted = voted.indexOf(m.id) >= 0;
            var myVid = ''; try { myVid = (localStorage.getItem('cl_vid') || '').slice(0, 40); } catch (er) {}
            var canManage = !!state.owned[m.id] || (!m.ownerHash && isMine && (!m.vid || m.vid === myVid)), isEd = state.editId === m.id, isDel = state.confirmDel === m.id;
            var thread = (state.replies[m.id] && state.replies[m.id].list) || [];
            var totR = Math.max(m.replyCount || 0, thread.length, m.reply ? 1 : 0);
            var exp = !!state.openThreads[m.id];
            var rImgs = state.rImgs[m.id] || [];
            return '<article class="cl-comm-card cl-comm-item' + (m.pinned ? ' pinned' : '') + '">' +
              '<div class="cl-comm-item-top"><div class="cl-comm-badges">' +
              '<span class="cl-comm-badge" style="color:' + cat.color + ';background:' + cat.bg + '">' + cat.label + '</span>' +
              (m.topic ? '<span class="cl-comm-badge neutral">' + esc(m.topic) + '</span>' : '') +
              '<span class="cl-comm-badge" style="color:' + st.color + ';background:' + st.bg + '">' + st.label + '</span>' +
              (m.pinned ? '<span class="cl-comm-badge pin">Pinned</span>' : '') +
              (isMine ? '<span class="cl-comm-badge mine">Your post</span>' : '') +
              '</div><button type="button" class="cl-comm-vote' + (isVoted ? ' voted' : '') + '" data-vote="' + esc(m.id) + '" ' + (isVoted ? 'disabled' : '') + '>▲ <span>' + m.votes + '</span></button></div>' +
              '<div class="cl-comm-meta"><b>' + esc(m.name) + '</b><span>·</span><time>' + esc(rel(m.createdMs)) + '</time>' + (m.editedMs ? '<span class="cl-comm-edited">(edited)</span>' : '') + '</div>' +
              (isEd ? '<form class="cl-comm-edit-box" data-edit-form="' + esc(m.id) + '">' +
                '<div class="cl-comm-chips">' + CATS.map(function (c) { return '<button type="button" class="cl-comm-chip sm' + (state.editCat === c.id ? ' active' : '') + '" data-ecat="' + c.id + '">' + c.label + '</button>'; }).join('') + '</div>' +
                (topics.length ? '<div class="cl-comm-chips">' + topics.map(function (t) { return '<button type="button" class="cl-comm-chip sm' + (state.editTopic === t ? ' active' : '') + '" data-etop="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' : '') +
                '<textarea class="cl-comm-textarea sm" rows="3" maxlength="1500" id="clEditMsg">' + esc(state.editText) + '</textarea>' +
                (state.editImgs.length ? '<div class="cl-comm-previews">' + state.editImgs.map(function (src, idx) { return '<div class="cl-comm-prev"><img src="' + esc(src) + '" data-zoom="' + esc(src) + '"><button type="button" data-rm-eimg="' + idx + '">×</button></div>'; }).join('') + '</div>' : '') +
                (state.editErr ? '<div class="cl-comm-alert err">' + esc(state.editErr) + '</div>' : '') +
                '<div class="cl-comm-rform-foot"><label class="cl-comm-attach-btn"><input type="file" id="clEditImgIn" accept="image/*" multiple hidden ' + (state.editImgs.length >= 2 ? 'disabled' : '') + '><span>+ Image (' + state.editImgs.length + '/2)</span></label>' +
                '<div class="cl-comm-edit-acts"><button type="button" class="cl-comm-reply-toggle muted" data-edit-cancel="' + esc(m.id) + '" ' + (state.editSaving ? 'disabled' : '') + '>Cancel</button>' +
                '<button type="submit" class="cl-comm-btn sm" ' + (state.editSaving ? 'disabled' : '') + '>' + (state.editSaving ? 'Saving…' : 'Save changes') + '</button></div></div></form>'
              : '<div class="cl-comm-msg">' + esc(m.message) + '</div>' +
                (m.images.length ? '<div class="cl-comm-imgs">' + m.images.map(function (src) { return '<button type="button" class="cl-comm-img-btn" data-zoom="' + esc(src) + '"><img src="' + esc(src) + '" loading="lazy"></button>'; }).join('') + '</div>' : '')) +
              (thread.length ? '<div class="cl-comm-replies">' + thread.map(function (r) {
                var rDel = state.confirmDelR === r.id;
                return '<div class="cl-comm-reply' + (r.isAuthor ? ' is-author' : '') + '"><div class="cl-comm-reply-head"><span class="cl-comm-reply-who"><span class="cl-comm-dot' + (r.isAuthor ? ' author' : '') + '"></span><b>' + esc(r.isAuthor ? 'Gowtham' : r.name) + '</b>' + (r.isAuthor ? '<span class="cl-comm-author-badge">Author</span>' : '') + '</span><span class="cl-comm-reply-right"><span class="cl-comm-reply-time">' + esc(rel(r.createdMs)) + '</span>' +
                  (state.ownedR[r.id] ? (rDel ? '<button type="button" class="cl-comm-reply-toggle danger xs" data-delr-ok="' + esc(m.id) + ':' + esc(r.id) + '" ' + (state.deletingR === r.id ? 'disabled' : '') + '>' + (state.deletingR === r.id ? 'Deleting…' : 'Confirm') + '</button><button type="button" class="cl-comm-reply-toggle muted xs" data-delr-no="1">Cancel</button>' : '<button type="button" class="cl-comm-reply-toggle danger-ghost xs" data-del-rep="' + esc(r.id) + '">Delete</button>') : '') +
                  '</span></div><div class="cl-comm-reply-body">' + esc(r.message) + '</div>' +
                  (r.images.length ? '<div class="cl-comm-imgs">' + r.images.map(function (src) { return '<button type="button" class="cl-comm-img-btn" data-zoom="' + esc(src) + '"><img src="' + esc(src) + '" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>';
              }).join('') + '</div>' : m.reply ? '<div class="cl-comm-reply is-author"><div class="cl-comm-reply-head"><span class="cl-comm-reply-who"><span class="cl-comm-dot author"></span><b>Gowtham</b><span class="cl-comm-author-badge">Author</span></span><span class="cl-comm-reply-time">' + esc(m.repliedMs ? rel(m.repliedMs) : 'Official reply') + '</span></div><div class="cl-comm-reply-body">' + esc(m.reply) + '</div></div>' : '') +
              '<div class="cl-comm-foot-acts"><button type="button" class="cl-comm-reply-toggle" data-toggle-r="' + esc(m.id) + '">' + (exp ? 'Close reply box' : (totR > 0 ? 'Reply (' + totR + ')' : 'Reply')) + '</button>' +
              (canManage && !isEd ? '<div class="cl-comm-own-acts"><button type="button" class="cl-comm-reply-toggle" data-edit-msg="' + esc(m.id) + '">✎ Edit</button>' +
                (isDel ? '<button type="button" class="cl-comm-reply-toggle danger" data-del-ok="' + esc(m.id) + '" ' + (state.deleting === m.id ? 'disabled' : '') + '>' + (state.deleting === m.id ? 'Deleting…' : 'Confirm delete') + '</button><button type="button" class="cl-comm-reply-toggle muted" data-del-no="1">Cancel</button>'
                  : '<button type="button" class="cl-comm-reply-toggle danger-ghost" data-del-msg="' + esc(m.id) + '">Delete</button>') +
                '</div>' : '') + '</div>' +
              (exp ? '<form class="cl-comm-rform" data-rform="' + esc(m.id) + '">' +
                '<textarea class="cl-comm-textarea sm" rows="2" maxlength="1500" data-rtxt="' + esc(m.id) + '" placeholder="Write a reply to ' + esc(m.name) + '…">' + esc(rVals[m.id] || '') + '</textarea>' +
                (rImgs.length ? '<div class="cl-comm-previews">' + rImgs.map(function (src, idx) { return '<div class="cl-comm-prev"><img src="' + esc(src) + '" data-zoom="' + esc(src) + '"><button type="button" data-rm-rimg="' + esc(m.id) + '" data-idx="' + idx + '">×</button></div>'; }).join('') + '</div>' : '') +
                (state.rErr[m.id] ? '<div class="cl-comm-alert err">' + esc(state.rErr[m.id]) + '</div>' : '') +
                '<div class="cl-comm-rform-foot"><label class="cl-comm-attach-btn"><input type="file" accept="image/*" multiple hidden data-add-rimg="' + esc(m.id) + '" ' + (rImgs.length >= 2 ? 'disabled' : '') + '><span>Image (' + rImgs.length + '/2)</span></label>' +
                '<button type="submit" class="cl-comm-btn sm" ' + (state.rSending[m.id] ? 'disabled' : '') + '>' + (state.rSending[m.id] ? 'Sending…' : 'Send Reply') + '</button></div></form>' : '') +
              '</article>';
          }).join('') + '</div>') +
        '</section></div>' +
        (state.zoomImg ? '<div class="cl-comm-lb" id="clLb"><button type="button" class="cl-comm-lb-x" id="clLbX">×</button><img src="' + esc(state.zoomImg) + '"></div>' : '') +
        '</div>';

      wire();
    }

    function wire() {
      target.querySelectorAll('[data-fcat]').forEach(function (b) { b.onclick = function () { state.formCat = b.dataset.fcat; draw(); }; });
      target.querySelectorAll('[data-ftop]').forEach(function (b) { b.onclick = function () { state.formTopic = state.formTopic === b.dataset.ftop ? '' : b.dataset.ftop; draw(); }; });
      target.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { state.tab = b.dataset.tab; draw(); }; });
      target.querySelectorAll('[data-cat]').forEach(function (b) { b.onclick = function () { state.cat = b.dataset.cat; draw(); }; });
      var sb = target.querySelector('#clSortBtn'); if (sb) sb.onclick = function (e) { e.stopPropagation(); state.sortOpen = !state.sortOpen; draw(); };
      target.querySelectorAll('[data-sort]').forEach(function (b) { b.onclick = function () { state.sort = b.dataset.sort; state.sortOpen = false; draw(); }; });
      var msgEl = target.querySelector('#clCommMsg'), cntEl = target.querySelector('#clCommCnt');
      if (msgEl && cntEl) {
        msgEl.oninput = function () { cntEl.textContent = msgEl.value.length + '/1500'; };
        msgEl.onpaste = function (e) {
          var files = e.clipboardData && e.clipboardData.files;
          if (files && files.length) {
            Promise.all(Array.prototype.slice.call(files, 0, 2 - state.postImgs.length).map(compressImage)).then(function (imgs) {
              state.postImgs = state.postImgs.concat(imgs).slice(0, 2); draw();
            }).catch(function (err) { state.notice = { kind: 'err', text: err.message }; draw(); });
          }
        };
      }
      var pIn = target.querySelector('#clPostImgIn');
      if (pIn) pIn.onchange = function () {
        Promise.all(Array.prototype.slice.call(pIn.files || [], 0, 2 - state.postImgs.length).map(compressImage)).then(function (imgs) {
          state.postImgs = state.postImgs.concat(imgs).slice(0, 2); draw();
        }).catch(function (err) { state.notice = { kind: 'err', text: err.message }; draw(); });
      };
      target.querySelectorAll('[data-rm-pimg]').forEach(function (b) { b.onclick = function () { state.postImgs.splice(+b.dataset.rmPimg, 1); draw(); }; });
      target.querySelectorAll('[data-zoom]').forEach(function (b) { b.onclick = function () { state.zoomImg = b.dataset.zoom; draw(); }; });
      var lb = target.querySelector('#clLb'), lbx = target.querySelector('#clLbX');
      if (lb) lb.onclick = function (e) { if (e.target === lb) { state.zoomImg = ''; draw(); } };
      if (lbx) lbx.onclick = function () { state.zoomImg = ''; draw(); };

      target.querySelectorAll('[data-toggle-r]').forEach(function (b) {
        b.onclick = function () {
          var id = b.dataset.toggleR;
          state.openThreads[id] = !state.openThreads[id];
          if (state.openThreads[id] && !state.replies[id]) loadReplies(id);
          draw();
        };
      });
      target.querySelectorAll('[data-add-rimg]').forEach(function (inp) {
        inp.onchange = function () {
          var id = inp.dataset.addRimg, cur = state.rImgs[id] || [];
          Promise.all(Array.prototype.slice.call(inp.files || [], 0, 2 - cur.length).map(compressImage)).then(function (imgs) {
            state.rImgs[id] = cur.concat(imgs).slice(0, 2); draw();
          }).catch(function (err) { state.rErr[id] = err.message; draw(); });
        };
      });
      target.querySelectorAll('[data-rm-rimg]').forEach(function (b) {
        b.onclick = function () { var id = b.dataset.rmRimg; (state.rImgs[id] || []).splice(+b.dataset.idx, 1); draw(); };
      });

      var ref = target.querySelector('#clCommRef'); if (ref) ref.onclick = fetchList;
      var retry = target.querySelector('#clCommRetry'); if (retry) retry.onclick = fetchList;
      var srch = target.querySelector('#clCommSearch');
      if (srch) srch.oninput = function () {
        var pos = srch.selectionStart; state.q = srch.value; draw();
        var n = target.querySelector('#clCommSearch'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} }
      };

      target.querySelectorAll('[data-vote]').forEach(function (b) {
        b.onclick = function () {
          var id = b.dataset.vote;
          if (voted.indexOf(id) >= 0) return;
          voted.push(id); wJson('cl_comm_votes', voted);
          state.items.forEach(function (m) { if (m.id === id) m.votes++; });
          draw();
          fetch(BASE + ':commit?key=' + API_KEY, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ writes: [{ update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + id, fields: {} }, currentDocument: { exists: true }, updateTransforms: [{ fieldPath: 'votes', increment: { integerValue: '1' } }] }] }),
          }).catch(function () {});
        };
      });

      target.querySelectorAll('[data-edit-msg]').forEach(function (b) {
        b.onclick = function () {
          var m = state.items.find(function (x) { return x.id === b.dataset.editMsg; }); if (!m) return;
          state.editId = m.id; state.editCat = m.category; state.editTopic = m.topic || ''; state.editText = m.message;
          state.editImgs = (m.images || []).slice(); state.editErr = ''; state.confirmDel = ''; draw();
        };
      });
      target.querySelectorAll('[data-edit-cancel]').forEach(function (b) { b.onclick = function () { state.editId = ''; draw(); }; });
      target.querySelectorAll('[data-ecat]').forEach(function (b) { b.onclick = function () { var em = target.querySelector('#clEditMsg'); if (em) state.editText = em.value; state.editCat = b.dataset.ecat; draw(); }; });
      target.querySelectorAll('[data-etop]').forEach(function (b) { b.onclick = function () { var em = target.querySelector('#clEditMsg'); if (em) state.editText = em.value; state.editTopic = state.editTopic === b.dataset.etop ? '' : b.dataset.etop; draw(); }; });
      target.querySelectorAll('[data-rm-eimg]').forEach(function (b) { b.onclick = function () { var em = target.querySelector('#clEditMsg'); if (em) state.editText = em.value; state.editImgs.splice(+b.dataset.rmEimg, 1); draw(); }; });
      var eIn = target.querySelector('#clEditImgIn');
      if (eIn) eIn.onchange = function () {
        var em = target.querySelector('#clEditMsg'); if (em) state.editText = em.value;
        Promise.all(Array.prototype.slice.call(eIn.files || [], 0, 2 - state.editImgs.length).map(compressImage)).then(function (imgs) {
          state.editImgs = state.editImgs.concat(imgs).slice(0, 2); draw();
        }).catch(function (err) { state.editErr = err.message; draw(); });
      };
      var eForm = target.querySelector('[data-edit-form]');
      if (eForm) eForm.onsubmit = function (e) {
        e.preventDefault();
        var m = state.items.find(function (x) { return x.id === eForm.dataset.editForm; }); if (!m) return;
        var txt = (target.querySelector('#clEditMsg').value || '').trim().slice(0, 1500) || (state.editImgs.length ? 'Shared an image' : '');
        if (!txt) { state.editErr = 'Message cannot be empty.'; return draw(); }
        state.editSaving = true; state.editErr = ''; draw();
        var nextRev = (m.rev || 0) + 1;
        var myVid = ''; try { myVid = (localStorage.getItem('cl_vid') || '').slice(0, 40); } catch (er) {}
        Promise.all([m.ownerHash ? makeProof(m.id, m.rev || 0) : Promise.resolve(myVid), makeOwnerHash(m.id, nextRev)]).then(function (arr) {
          if (!arr[0] || !arr[1]) throw new Error('Browser proof unavailable.');
          return fetch(BASE + ':commit?key=' + API_KEY, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ writes: [{
              update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + m.id, fields: {
                category: { stringValue: state.editCat }, topic: { stringValue: state.editTopic.slice(0, 60) },
                message: { stringValue: txt }, images: toFsArr(state.editImgs),
                ownerHash: { stringValue: arr[1] }, rev: { integerValue: String(nextRev) }, editProof: { stringValue: arr[0] },
              } },
              updateMask: { fieldPaths: ['category', 'topic', 'message', 'images', 'ownerHash', 'rev', 'editProof'] },
              currentDocument: { exists: true }, updateTransforms: [{ fieldPath: 'editedAt', setToServerValue: 'REQUEST_TIME' }],
            }] }),
          }).then(function (r) {
            if (!r.ok) throw new Error('Could not save changes.');
            m.category = state.editCat; m.topic = state.editTopic; m.message = txt; m.images = state.editImgs.slice();
            m.ownerHash = arr[1]; m.rev = nextRev; m.editedMs = Date.now();
            state.editId = ''; state.editSaving = false; state.owned[m.id] = true; draw();
          });
        }).catch(function (err) { state.editSaving = false; state.editErr = err.message || 'Could not save changes.'; draw(); });
      };

      target.querySelectorAll('[data-del-msg]').forEach(function (b) { b.onclick = function () { state.confirmDel = b.dataset.delMsg; draw(); }; });
      target.querySelectorAll('[data-del-no]').forEach(function (b) { b.onclick = function () { state.confirmDel = ''; draw(); }; });
      target.querySelectorAll('[data-del-ok]').forEach(function (b) {
        b.onclick = function () {
          var m = state.items.find(function (x) { return x.id === b.dataset.delOk; }); if (!m) return;
          state.deleting = m.id; draw();
          var myVid = ''; try { myVid = (localStorage.getItem('cl_vid') || '').slice(0, 40); } catch (er) {}
          (m.ownerHash ? makeProof(m.id, m.rev || 0) : Promise.resolve(myVid)).then(function (proof) {
            if (!proof) throw new Error('Browser proof unavailable.');
            return fetch(BASE + ':commit?key=' + API_KEY, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ writes: [{
                update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + m.id, fields: {
                  hidden: { booleanValue: true }, deletedByOwner: { booleanValue: true }, editProof: { stringValue: proof },
                } },
                updateMask: { fieldPaths: ['hidden', 'deletedByOwner', 'editProof'] }, currentDocument: { exists: true },
              }] }),
            });
          }).then(function (r) {
            if (!r.ok) throw new Error('Could not delete message.');
            state.items = state.items.filter(function (x) { return x.id !== m.id; });
            mine = mine.filter(function (x) { return x !== m.id; }); wJson('cl_comm_mine_' + site, mine);
            state.deleting = ''; state.confirmDel = ''; draw();
          }).catch(function (err) { state.deleting = ''; state.error = err.message || 'Could not delete message.'; draw(); });
        };
      });

      target.querySelectorAll('[data-del-rep]').forEach(function (b) { b.onclick = function () { state.confirmDelR = b.dataset.delRep; draw(); }; });
      target.querySelectorAll('[data-delr-no]').forEach(function (b) { b.onclick = function () { state.confirmDelR = ''; draw(); }; });
      target.querySelectorAll('[data-delr-ok]').forEach(function (b) {
        b.onclick = function () {
          var parts = (b.dataset.delrOk || '').split(':'), msgId = parts[0], rid = parts[1];
          var r = state.replies[msgId] && state.replies[msgId].list.find(function (x) { return x.id === rid; }); if (!r) return;
          state.deletingR = rid; draw();
          makeProof(r.id, r.rev || 0).then(function (proof) {
            if (!proof) throw new Error('Browser proof unavailable.');
            return fetch(BASE + ':commit?key=' + API_KEY, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ writes: [{
                update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + msgId + '/replies/' + rid, fields: {
                  hidden: { booleanValue: true }, deletedByOwner: { booleanValue: true }, editProof: { stringValue: proof },
                } },
                updateMask: { fieldPaths: ['hidden', 'deletedByOwner', 'editProof'] }, currentDocument: { exists: true },
              }] }),
            });
          }).then(function (res) {
            if (!res.ok) throw new Error('Could not delete reply.');
            state.replies[msgId].list = state.replies[msgId].list.filter(function (x) { return x.id !== rid; });
            state.deletingR = ''; state.confirmDelR = ''; draw();
          }).catch(function (err) { state.deletingR = ''; state.rErr[msgId] = err.message || 'Could not delete reply.'; draw(); });
        };
      });

      target.querySelectorAll('[data-rform]').forEach(function (rf) {
        rf.onsubmit = function (e) {
          e.preventDefault();
          var id = rf.dataset.rform;
          var n = (target.querySelector('#clCommName').value || '').trim().slice(0, 50);
          var imgs = state.rImgs[id] || [];
          var txt = (rf.querySelector('[data-rtxt]').value || '').trim().slice(0, 1500) || (imgs.length ? 'Shared an image' : '');
          if (!n) { state.rErr[id] = 'Please enter your name in the form first.'; return draw(); }
          if (!txt && !imgs.length) { state.rErr[id] = 'Write a reply or attach an image.'; return draw(); }
          state.rErr[id] = ''; state.rSending[id] = true; draw();
          var rid = ('r_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10)).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
          var vid = ''; try { vid = (localStorage.getItem('cl_vid') || '').slice(0, 40); } catch (er) {}
          makeOwnerHash(rid, 0).then(function (ownerHash) {
            if (!ownerHash) throw new Error('Browser encryption unavailable.');
            return fetch(BASE + ':commit?key=' + API_KEY, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ writes: [
                { update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + id + '/replies/' + rid, fields: {
                  site: { stringValue: site }, name: { stringValue: n }, isAuthor: { booleanValue: false },
                  message: { stringValue: txt }, images: toFsArr(imgs), vid: { stringValue: vid },
                  ownerHash: { stringValue: ownerHash }, rev: { integerValue: '0' }, hidden: { booleanValue: false },
                } }, currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }] },
                { update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + id, fields: {} }, currentDocument: { exists: true }, updateTransforms: [{ fieldPath: 'replyCount', increment: { integerValue: '1' } }] },
              ] }),
            }).then(function (r) {
              if (!r.ok) throw new Error('Could not send reply.');
              try { localStorage.setItem('cl_comm_name', n); } catch (er) {}
              if (!state.replies[id]) state.replies[id] = { loading: false, list: [] };
              state.replies[id].list.push({ id: rid, name: n, isAuthor: false, message: txt, images: imgs, ownerHash: ownerHash, rev: 0, createdMs: Date.now() });
              state.ownedR[rid] = true;
              state.items.forEach(function (m) { if (m.id === id) m.replyCount = (m.replyCount || 0) + 1; });
              state.rImgs[id] = []; state.rSending[id] = false;
              var ta = rf.querySelector('[data-rtxt]'); if (ta) ta.value = '';
              draw();
            });
          }).catch(function (er) {
            state.rSending[id] = false; state.rErr[id] = er.message || 'Could not send reply.'; draw();
          });
        };
      });

      var form = target.querySelector('#clCommForm');
      if (form) form.onsubmit = function (e) {
        e.preventDefault();
        var n = (target.querySelector('#clCommName').value || '').trim().slice(0, 50);
        var imgs = state.postImgs;
        var txt = (target.querySelector('#clCommMsg').value || '').trim().slice(0, 1500) || (imgs.length ? 'Shared an image' : '');
        if (!n) { state.notice = { kind: 'err', text: 'Please enter your name.' }; return draw(); }
        if (txt.length < 1 && !imgs.length) { state.notice = { kind: 'err', text: 'Please write a message or attach an image.' }; return draw(); }
        var last = 0; try { last = Number(localStorage.getItem('cl_comm_last') || 0); } catch (er) {}
        if (Date.now() - last < 8000) { state.notice = { kind: 'err', text: 'Please wait a few seconds before posting again.' }; return draw(); }
        state.sending = true; state.notice = null; draw();
        var id = ('m_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10)).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
        var vid = ''; try { vid = (localStorage.getItem('cl_vid') || '').slice(0, 40); } catch (er) {}
        makeOwnerHash(id, 0).then(function (ownerHash) {
          if (!ownerHash) throw new Error('Browser encryption unavailable.');
          return fetch(BASE + ':commit?key=' + API_KEY, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ writes: [{
              update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/community/' + id, fields: {
                site: { stringValue: site }, name: { stringValue: n }, category: { stringValue: state.formCat },
                topic: { stringValue: state.formTopic.slice(0, 60) }, message: { stringValue: txt }, images: toFsArr(imgs),
                page: { stringValue: (location.pathname || '/community').slice(0, 200) }, vid: { stringValue: vid },
                ownerHash: { stringValue: ownerHash }, rev: { integerValue: '0' },
                votes: { integerValue: '0' }, replyCount: { integerValue: '0' }, hidden: { booleanValue: false }, pinned: { booleanValue: false }, status: { stringValue: 'open' },
              } },
              currentDocument: { exists: false },
              updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
            }] }),
          }).then(function (r) {
            if (!r.ok) throw new Error('Could not post message.');
            try { localStorage.setItem('cl_comm_name', n); localStorage.setItem('cl_comm_last', String(Date.now())); } catch (er) {}
            mine.unshift(id); wJson('cl_comm_mine_' + site, mine.slice(0, 50));
            state.items.unshift({ id: id, site: site, name: n, category: state.formCat, topic: state.formTopic, message: txt, images: imgs, page: location.pathname, ownerHash: ownerHash, rev: 0, votes: 0, replyCount: 0, pinned: false, status: 'open', createdMs: Date.now(), editedMs: 0, reply: '', replyBy: '', repliedMs: 0 });
            state.owned[id] = true;
            state.sending = false; state.formTopic = ''; state.postImgs = [];
            state.notice = { kind: 'ok', text: 'Posted to ' + siteName + ' Community! Anyone or Gowtham (Author) can reply right under your post.' };
            draw();
            var mbox = target.querySelector('#clCommMsg'); if (mbox) mbox.value = '';
            var cbox = target.querySelector('#clCommCnt'); if (cbox) cbox.textContent = '0/1500';
          });
        }).catch(function (er) {
          state.sending = false; state.notice = { kind: 'err', text: er.message || 'Could not send message.' }; draw();
        });
      };
    }

    function onDocClick(e) {
      if (state.sortOpen && !target.querySelector('.cl-comm-dd')?.contains(e.target)) {
        state.sortOpen = false;
        draw();
      }
    }
    document.addEventListener('click', onDocClick);
    fetchList();
    return function () { document.removeEventListener('click', onDocClick); };
  }

  root.CL_COMMUNITY = { mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
