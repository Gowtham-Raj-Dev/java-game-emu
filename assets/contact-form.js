/* Contact form for the static CodeLove sites, the same form as ContactPanel.tsx on the others.
   A message is saved to contact/{id} in Firestore (project codelove-analytics). Visitors can only add one;
   reading them needs the owner's login: admin.codelove.in -> Contact.
   CL_CONTACT.mount(element, { site, email, accent, accentInk, bugHint }) */
(function (root) {
  'use strict';
  var PROJECT = 'codelove-analytics', API_KEY = 'AIzaSyDxvgBOnJBPpUNgoYk_8Dpk85ahxMrqv5I';
  var DOCS = 'projects/' + PROJECT + '/databases/(default)/documents';
  var COMMIT_URL = 'https://firestore.googleapis.com/v1/' + DOCS + ':commit?key=' + API_KEY;
  var TOPICS = ['Question', 'Bug report', 'Feature idea', 'Business', 'Other'];
  var EMAIL_OK = /^[^@\s]+@[^@\s]+\.[^@\s]+$/; // same check as firestore.rules
  var CSS = ".clc{--clc-line:color-mix(in srgb,currentColor 24%,transparent);--clc-soft:color-mix(in srgb,currentColor 72%,transparent);--clc-bad:color-mix(in srgb,#ef4444 80%,currentColor);container-type:inline-size;width:100%;text-align:left;line-height:1.5;font-size:1rem}\n.clc *{box-sizing:border-box}\n.clc-grid{display:grid;gap:32px}\n.clc h2.clc-h{margin:0;padding:0;font-size:1.375rem;line-height:1.25;font-weight:700;color:inherit}\n.clc p.clc-p{margin:0;font-size:.9375rem;color:var(--clc-soft)}\n.clc-form{display:grid;gap:20px;margin:0}\n.clc-row{display:grid;gap:20px}\n.clc-f{display:block;min-width:0;margin:0;padding:0;border:0;font-size:.875rem;font-weight:600;color:inherit}\n.clc .clc-in{display:block;width:100%;margin:8px 0 0;padding:11px 14px;border:1px solid var(--clc-line);border-radius:10px;background:color-mix(in srgb,currentColor 4%,transparent);color:inherit;font:inherit;font-size:1rem;font-weight:400;line-height:1.5;outline:none;box-shadow:none;transition:border-color .15s}\n.clc .clc-in::placeholder{color:currentColor;opacity:.5}\n.clc .clc-in:focus{border-color:var(--clc-a);box-shadow:0 0 0 3px color-mix(in srgb,var(--clc-a) 24%,transparent)}\n.clc .clc-in[aria-invalid=true]{border-color:var(--clc-bad)}\n.clc textarea.clc-in{min-height:160px;resize:vertical}\n.clc .clc-err{display:block;margin:6px 0 0;font-size:.875rem;font-weight:400;color:var(--clc-bad)}\n.clc fieldset.clc-f{min-inline-size:0}\n.clc legend{padding:0;margin:0;font:inherit;color:inherit}\n.clc-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}\n.clc label.clc-chip{position:relative;display:inline-block;margin:0;padding:7px 14px;border:1px solid var(--clc-line);border-radius:999px;font-size:.875rem;font-weight:500;color:var(--clc-soft);cursor:pointer;transition:background-color .15s,color .15s}\n.clc label.clc-chip:hover{color:inherit}\n.clc label.clc-chip[data-on=true]{background:var(--clc-a);border-color:var(--clc-a);color:var(--clc-i)}\n.clc label.clc-chip:focus-within{outline:2px solid var(--clc-a);outline-offset:2px}\n.clc .clc-chip input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}\n.clc-hp{display:none}\n.clc-end{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px}\n.clc button.clc-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin:0;padding:10px 24px;border:1px solid var(--clc-a);border-radius:10px;background:var(--clc-a);color:var(--clc-i);font:inherit;font-size:.9375rem;font-weight:700;cursor:pointer;transition:opacity .15s}\n.clc button.clc-btn:hover{opacity:.9}\n.clc button.clc-btn:disabled{opacity:.6;cursor:default}\n.clc button.clc-btn:focus-visible,.clc a.clc-way:focus-visible{outline:2px solid var(--clc-a);outline-offset:3px}\n.clc button.clc-btn[data-plain=true]{background:transparent;border-color:var(--clc-line);color:inherit}\n.clc-note{font-size:.8125rem;color:var(--clc-soft)}\n.clc-fail{margin:0;padding:12px 14px;border:1px solid var(--clc-bad);border-radius:10px;font-size:.9375rem;color:var(--clc-bad)}\n.clc-ways{display:grid;gap:12px;align-content:start}\n.clc a.clc-way{display:block;padding:16px 18px;border:1px solid var(--clc-line);border-radius:12px;color:inherit;text-decoration:none;transition:border-color .15s}\n.clc a.clc-way:hover{border-color:var(--clc-a)}\n.clc-way b{display:block;font-size:.875rem;font-weight:600;color:var(--clc-soft)}\n.clc-way span{display:block;margin-top:2px;font-size:1rem;font-weight:600;overflow-wrap:anywhere}\n.clc-done{display:grid;gap:10px;justify-items:start}\n.clc-done svg{width:40px;height:40px;color:#10b981}\n.clc-done b{color:inherit;overflow-wrap:anywhere}\n@container (min-width:520px){.clc-row,.clc-ways{grid-template-columns:1fr 1fr}}\n@container (min-width:760px){.clc-grid[data-ways=true]{grid-template-columns:minmax(0,1fr) 260px;gap:40px}.clc-ways{grid-template-columns:1fr}}\n@container (max-width:519px){.clc button.clc-btn[type=submit]{width:100%}}\n";
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function mount(el, o) {
    var bugHint = o.bugHint || 'What happened? Add your device and browser.';
    var form = '<form class="clc-form" novalidate><h2 class="clc-h">Send a message</h2><div class="clc-row">' +
      '<label class="clc-f">Name<input class="clc-in" name="name" autocomplete="name" maxlength="60"><span class="clc-err" id="clc-name-error" hidden></span></label>' +
      '<label class="clc-f">Email<input class="clc-in" name="email" type="email" autocomplete="email" maxlength="120" placeholder="you@example.com"><span class="clc-err" id="clc-email-error" hidden></span></label></div>' +
      '<fieldset class="clc-f"><legend>What is it about?</legend><div class="clc-chips">' + TOPICS.map(function (t, i) {
        return '<label class="clc-chip" data-on="' + (i === 0) + '"><input type="radio" name="topic" value="' + t + '"' + (i === 0 ? ' checked' : '') + '>' + t + '</label>';
      }).join('') + '</div></fieldset>' +
      '<label class="clc-f">Message<textarea class="clc-in" name="message" rows="6" maxlength="3000" placeholder="Write your message"></textarea><span class="clc-err" id="clc-message-error" hidden></span></label>' +
      '<div class="clc-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>' +
      '<p class="clc-fail" role="alert" hidden></p>' +
      '<div class="clc-end"><button type="submit" class="clc-btn">Send message</button><span class="clc-note">Your email is used only to reply to you.</span></div></form>';
    var ways = '<div class="clc-ways"><a class="clc-way" href="mailto:' + esc(o.email) + '"><b>Email</b><span>' + esc(o.email) + '</span></a>' +
      '<a class="clc-way" href="https://wa.me/916369494396" target="_blank" rel="noopener noreferrer"><b>WhatsApp</b><span>Chat with us</span></a></div>';
    el.innerHTML = '<div class="clc" style="--clc-a:' + esc(o.accent) + ';--clc-i:' + esc(o.accentInk) + '"><style>' + CSS + '.clc [hidden]{display:none}</style><div class="clc-grid" data-ways="true"><div class="clc-main"></div>' + ways + '</div></div>';
    var main = el.querySelector('.clc-main');

    function done(email) {
      main.innerHTML = '<div class="clc-done" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m8 12.5 2.7 2.7L16 9.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<h2 class="clc-h">Message sent</h2><p class="clc-p">Thanks for writing. The reply will come to <b>' + esc(email) + '</b>.</p><button type="button" class="clc-btn" data-plain="true">Send another message</button></div>';
      main.querySelector('button').addEventListener('click', show);
    }
    function show() {
      main.innerHTML = form;
      var f = main.querySelector('form'), btn = f.querySelector('button'), fail = f.querySelector('.clc-fail'), sending = false;
      var val = function (k) { return String(f.elements[k].value || '').trim(); };
      var mark = function (k, text) {
        var input = f.elements[k], err = f.querySelector('#clc-' + k + '-error');
        err.textContent = text || ''; err.hidden = !text; input.setAttribute('aria-invalid', String(!!text));
        if (text) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
      };
      f.addEventListener('change', function (e) {
        if (e.target.name !== 'topic') return;
        f.querySelectorAll('.clc-chip').forEach(function (c) { c.setAttribute('data-on', String(c.contains(e.target))); });
        f.elements.message.placeholder = e.target.value === 'Bug report' ? bugHint : 'Write your message';
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (sending) return;
        var name = val('name'), email = val('email'), message = val('message');
        var bad = { name: name ? '' : 'Enter your name.', email: EMAIL_OK.test(email) ? '' : 'Enter a valid email so we can reply.', message: message.length < 5 ? 'Write a short message.' : '' };
        fail.hidden = true;
        ['name', 'email', 'message'].forEach(function (k) { mark(k, bad[k]); });
        var first = ['name', 'email', 'message'].filter(function (k) { return bad[k]; })[0];
        if (first) { f.elements[first].focus(); return; }
        if (val('website')) { done(email); return; } // hidden field: only bots fill it
        sending = true; btn.disabled = true; btn.textContent = 'Sending…';
        var text = function (v) { return { stringValue: v }; };
        new Promise(function (ok) {
          ok(fetch(COMMIT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [{
            update: { name: DOCS + '/contact/c_' + crypto.randomUUID().replace(/-/g, ''), fields: { site: text(o.site), name: text(name), email: text(email), topic: text(f.elements.topic.value), message: text(message), status: text('new') } },
            currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }] }] }) }));
        }).then(function (res) { if (!res.ok) throw new Error(String(res.status)); done(email); }).catch(function () {
          sending = false; btn.disabled = false; btn.textContent = 'Send message';
          fail.textContent = 'Your message was not sent. Try again, or email ' + o.email + '.'; fail.hidden = false;
        });
      });
    }
    show();
  }
  root.CL_CONTACT = { mount: mount };
})(window);
