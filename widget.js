/*!
 * VoiceAI Lead Widget  v5.0.0
 * Uses external styles.css — embed on any page:
 *   <link rel="stylesheet" href="styles.css">
 *   <script src="widget.js"></script>
 */
(function (W, D) {
  'use strict';

  /* ── CONFIG ──────────────────────────────────────────────── */
  var C = {
    BOT:     'Medha',
    COMPANY: 'Deepak Test Visas Services',
    TAG:     "India's #1 CICC Licensed Immigration Company",
    EMOJI:   '🛂',

    FORM_URL: 'https://docs.google.com/forms/d/e/PLACEHOLDER/formResponse',
    F: {
      name:'entry.111111111', age:'entry.222222222',  edu:'entry.333333333',
      exp:'entry.444444444',  occ:'entry.555555555',  visa:'entry.666666666',
      ielts:'entry.777777777',email:'entry.888888888',branch:'entry.999999999',
    },
    URL30: 'https://calendly.com/your-link/30min',
    URL60: 'https://calendly.com/your-link/60min',

    LANG: 'en-US', RATE: 1.0, PITCH: 1.05,
  };

  var KEY = { DONE:'vai_done', GONE:'vai_gone', LEAD:'vai_lead', GO:'vai_go' };
  var ST  = { lead: blank() };

  function blank() {
    return { name:'',age:'',edu:'',exp:'',occ:'',visa:'',ielts:'',email:'',branch:'' };
  }
  function skip() {
    return ls(KEY.DONE)==='1' || ls(KEY.GONE)==='1';
  }

  /* ── LOAD styles.css ─────────────────────────────────────── */
  function loadCSS() {
    if (D.getElementById('vai-stylesheet')) return;
    var base = '';
    var scripts = D.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      if (scripts[i].src && scripts[i].src.indexOf('widget.js') !== -1) {
        base = scripts[i].src.replace('widget.js', '');
        break;
      }
    }
    var link = D.createElement('link');
    link.id   = 'vai-stylesheet';
    link.rel  = 'stylesheet';
    link.href = base + 'styles.css';
    D.head.appendChild(link);
  }

  /* ── BUILD DOM ───────────────────────────────────────────── */
  function buildDOM() {
    var wrap = D.createElement('div');
    wrap.id  = 'vai-wrap';

    /* FAB */
    var fab = D.createElement('button');
    fab.id = 'vai-launcher';
    fab.setAttribute('aria-label', 'Open Voice Assessment');
    fab.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm-1 18.93A8 8 0 0 1 4 12H2a10 10 0 0 0 9 9.95V24h2v-2.05A10 10 0 0 0 22 12h-2a8 8 0 0 1-7 7.93z"/></svg>'
      + '<span class="vai-badge"></span>';

    /* Panel */
    var panel = D.createElement('div');
    panel.id = 'vai-panel';
    panel.setAttribute('role', 'dialog');
    panel.innerHTML =
      /* header */
      '<div class="vai-header">'
      + '<div class="vai-header-avatar" id="vai-avatar">' + C.EMOJI + '</div>'
      + '<div class="vai-header-info">'
      +   '<div class="vai-header-title">🎤 ' + C.BOT + ' — Virtual Assessment Officer</div>'
      +   '<div class="vai-header-subtitle"><span class="vai-status-dot"></span>' + C.COMPANY + '</div>'
      + '</div>'
      + '<button class="vai-close-btn" id="vai-close" aria-label="Close">'
      +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">'
      +   '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      + '</button>'
      + '</div>'

      /* body */
      + '<div class="vai-body" id="vai-body"></div>'

      /* footer */
      + '<div class="vai-footer">'
      +   '<div class="vai-mic-bar" id="vai-mic-bar">'
      +     '<div class="vai-mic-icon">🎙️</div>'
      +     '<div class="vai-wave"><span></span><span></span><span></span><span></span><span></span></div>'
      +     '<span class="vai-mic-text">Listening…</span>'
      +   '</div>'
      +   '<div class="vai-btn-row" id="vai-btn-row">'
      +     '<button class="vai-btn vai-btn-primary" id="vai-start">🎤 Check if I Qualify →</button>'
      +   '</div>'
      + '</div>';

    wrap.appendChild(fab);
    wrap.appendChild(panel);
    D.body.appendChild(wrap);

    fab.onclick                      = function () { openPanel(); };
    D.getElementById('vai-close').onclick = function () { closePanel(); };
    D.getElementById('vai-start').onclick = onStart;

    /* auto-open and show welcome */
    setTimeout(function () { openPanel(); showWelcome(); }, 800);
  }

  function openPanel()  { D.getElementById('vai-panel').classList.add('vai-open'); }
  function closePanel() { D.getElementById('vai-panel').classList.remove('vai-open'); }

  /* ── WELCOME ─────────────────────────────────────────────── */
  function showWelcome() {
    clearBody();
    addBubble(
      'Welcome to <strong>' + esc(C.COMPANY) + '</strong> 🇨🇦<br>'
      + '<em style="font-size:12px;opacity:.8">' + esc(C.TAG) + '</em><br><br>'
      + 'I\'m <strong>' + esc(C.BOT) + '</strong>, your virtual assessment officer.<br><br>'
      + 'I\'ll ask <strong>7–9 quick questions</strong> to evaluate your profile and connect you with the right expert.<br><br>'
      + '⏱ <em>Takes about 2 minutes.</em><br><br>'
      + '👉 Tap <strong>Check if I Qualify</strong> to begin!',
      'ai', true
    );
  }

  /* ── BUBBLES ─────────────────────────────────────────────── */
  function addBubble(content, role, isHtml, typeIt) {
    var body = D.getElementById('vai-body');
    var div  = D.createElement('div');
    div.className = 'vai-bubble ' + role;
    var lbl  = '<div class="vai-label">' + (role === 'ai' ? esc(C.BOT) : 'You') + '</div>';
    var html = isHtml ? content : esc(content);

    if (role === 'ai' && typeIt) {
      div.innerHTML = lbl + '<span class="vai-typing-cursor"></span>';
      body.appendChild(div);
      scrollBottom();
      var plain  = stripTags(html);
      var cursor = div.querySelector('.vai-typing-cursor');
      var i = 0;
      var spd = Math.max(10, Math.min(22, Math.ceil(2400 / (plain.length || 1))));
      var t = setInterval(function () {
        if (i < plain.length) {
          cursor.textContent = plain.slice(0, ++i);
          scrollBottom();
        } else {
          clearInterval(t);
          div.innerHTML = lbl + html;
          scrollBottom();
        }
      }, spd);
    } else {
      div.innerHTML = lbl + html;
      body.appendChild(div);
      scrollBottom();
    }
    return div;
  }

  function showDots() {
    if (D.getElementById('vai-dots')) return;
    var el = D.createElement('div');
    el.className = 'vai-typing'; el.id = 'vai-dots';
    el.innerHTML = '<span></span><span></span><span></span>';
    D.getElementById('vai-body').appendChild(el);
    scrollBottom();
  }
  function hideDots() {
    var el = D.getElementById('vai-dots');
    if (el) el.parentNode.removeChild(el);
  }

  function clearBody()    { D.getElementById('vai-body').innerHTML = ''; }
  function scrollBottom() { var b = D.getElementById('vai-body'); if (b) b.scrollTop = b.scrollHeight; }

  /* ── MIC + AVATAR ────────────────────────────────────────── */
  function setMic(on) {
    var bar    = D.getElementById('vai-mic-bar');
    var btns   = D.getElementById('vai-btn-row');
    var avatar = D.getElementById('vai-avatar');
    bar.classList[on ? 'add' : 'remove']('active');
    btns.style.display = on ? 'none' : '';
    if (avatar) avatar.classList[on ? 'add' : 'remove']('listening');
  }
  function disableStart(v) {
    var b = D.getElementById('vai-start'); if (b) b.disabled = v;
  }

  /* ── QUICK-REPLY CHIPS ───────────────────────────────────── */
  function showChips(opts) {
    return new Promise(function (res) {
      var body = D.getElementById('vai-body');
      var row  = D.createElement('div');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;padding:4px 0;animation:vai-bubble-in .25s ease both';
      opts.forEach(function (opt) {
        var btn = D.createElement('button');
        btn.textContent = opt;
        btn.style.cssText =
          'padding:8px 16px;border-radius:20px;border:1px solid rgba(108,99,255,.4);'
          + 'background:rgba(108,99,255,.1);color:#a29bfe;font-size:13px;font-weight:600;'
          + 'cursor:pointer;transition:background .18s,border-color .18s;font-family:inherit;';
        btn.onmouseover = function () { btn.style.background='rgba(108,99,255,.22)'; btn.style.borderColor='rgba(108,99,255,.65)'; };
        btn.onmouseout  = function () { btn.style.background='rgba(108,99,255,.1)';  btn.style.borderColor='rgba(108,99,255,.4)'; };
        btn.onclick = function () { if (row.parentNode) row.parentNode.removeChild(row); res(opt); };
        row.appendChild(btn);
      });
      body.appendChild(row);
      scrollBottom();
    });
  }

  /* ── TEXT INPUT ──────────────────────────────────────────── */
  function showInput(ph, type) {
    return new Promise(function (res) {
      var body = D.getElementById('vai-body');
      var row  = D.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;animation:vai-bubble-in .25s ease both';

      var inp = D.createElement('input');
      inp.type        = type || 'text';
      inp.placeholder = ph || 'Type here…';
      inp.style.cssText =
        'flex:1;padding:10px 13px;border-radius:10px;'
        + 'border:1.5px solid rgba(108,99,255,.3);background:rgba(255,255,255,.05);'
        + 'color:#eeeeff;font-size:13px;font-family:inherit;outline:none;'
        + 'transition:border-color .2s;';
      inp.onfocus = function () { inp.style.borderColor = '#6c63ff'; };
      inp.onblur  = function () { inp.style.borderColor = 'rgba(108,99,255,.3)'; };

      var go = D.createElement('button');
      go.textContent = '→';
      go.style.cssText =
        'padding:10px 16px;border-radius:10px;border:none;cursor:pointer;'
        + 'background:linear-gradient(135deg,#6c63ff,#4834d4);'
        + 'color:#fff;font-size:16px;font-weight:700;font-family:inherit;flex-shrink:0;';

      var submit = function () {
        var v = inp.value.trim();
        if (!v) { inp.style.borderColor = '#ff4757'; return; }
        if (row.parentNode) row.parentNode.removeChild(row);
        res(v);
      };
      go.onclick    = submit;
      inp.onkeydown = function (e) { if (e.key === 'Enter') submit(); };

      row.appendChild(inp);
      row.appendChild(go);
      body.appendChild(row);
      scrollBottom();
      setTimeout(function () { inp.focus(); }, 40);
    });
  }

  /* ── TOAST ───────────────────────────────────────────────── */
  function showToast(msg) {
    var old = D.querySelector('.vai-toast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = D.createElement('div');
    t.className = 'vai-toast'; t.textContent = msg;
    D.body.appendChild(t);
    setTimeout(function () {
      t.classList.add('vai-toast-out');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, 4000);
  }

  /* ── SPEAK ───────────────────────────────────────────────── */
  function speak(text) {
    return new Promise(function (res) {
      if (!W.speechSynthesis) { res(); return; }
      W.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = C.LANG; u.rate = C.RATE; u.pitch = C.PITCH;
      var vs = W.speechSynthesis.getVoices();
      var pv = vs.find(function (v) {
        return /Samantha|Karen|Moira|Zira|Google US English/i.test(v.name) && v.lang.startsWith('en');
      }) || vs.find(function (v) { return v.lang.startsWith('en') && v.default; }) || vs[0];
      if (pv) u.voice = pv;
      u.onend = u.onerror = function () { res(); };
      W.speechSynthesis.speak(u);
    });
  }

  /* ── ASK HELPER ──────────────────────────────────────────── */
  function ask(html, opts, inputType, ph) {
    return new Promise(function (res) {
      showDots();
      wait(460).then(function () {
        hideDots();
        addBubble(html, 'ai', true, true);
        speak(toSpeech(html));
        (opts ? showChips(opts) : showInput(ph || 'Type here…', inputType)).then(res);
      });
    });
  }

  /* ── MAIN FLOW ───────────────────────────────────────────── */
  function startFlow() {
    disableStart(true);
    sessionStorage.setItem(KEY.GO, '1');
    clearBody();
    ST.lead = blank();

    wait(280)

    /* Step 2 — confirm start */
    .then(function () { showDots(); return wait(380); })
    .then(function () {
      hideDots();
      addBubble(
        'Ok, Great! 🎉<br><br>'
        + 'Before we start — remember that <strong>your score can always be improved</strong>.<br><br>'
        + 'Let\'s begin 👇', 'ai', true, true);
      return speak("Ok great! Let's begin.");
    })

    /* Step 3 — name */
    .then(function () { return ask("What's your name?", null, 'text', 'Your full name…'); })
    .then(function (v) { ST.lead.name = v; addBubble(v, 'user'); })

    /* Step 4 — age */
    .then(function () {
      return ask('Nice to meet you, <strong>' + esc(ST.lead.name) + '</strong>! 😊<br>How old are you?',
        ['18–24', '25–34', '35–44', '45+']);
    }).then(function (v) { ST.lead.age = v; addBubble(v, 'user'); })

    /* Step 5 — education */
    .then(function () {
      return ask('What is your highest level of education?',
        ['12th / High School', 'Diploma', 'Graduation', 'Post Graduation']);
    }).then(function (v) { ST.lead.edu = v; addBubble(v, 'user'); })

    /* social proof */
    .then(function () { showDots(); return wait(480); })
    .then(function () {
      hideDots();
      addBubble(
        'We at <strong>' + esc(C.COMPANY) + '</strong> have helped <strong>1,000+ families</strong> settle in Canada 🇨🇦',
        'ai', true, true);
      return speak('We have helped over a thousand families settle in Canada.');
    })

    /* Step 6 — experience */
    .then(function () {
      return ask('How many years of work experience do you have?', ['0–1', '1–3', '3–5', '5+']);
    }).then(function (v) { ST.lead.exp = v; addBubble(v, 'user'); })

    /* Step 7 — occupation */
    .then(function () {
      return ask('What is your current occupation?', null, 'text', 'e.g. Engineer, Teacher…');
    }).then(function (v) { ST.lead.occ = v; addBubble(v, 'user'); })

    /* Step 8 — visa type */
    .then(function () {
      return ask('What visa type are you looking for?',
        ['Study Visa', 'PR (Permanent Residency)', 'Work Visa']);
    }).then(function (v) { ST.lead.visa = v; addBubble(v, 'user'); })

    /* Step 9 — IELTS */
    .then(function () { return ask('Have you appeared for IELTS?', ['Yes', 'No']); })
    .then(function (v) { ST.lead.ielts = v; addBubble(v, 'user'); })

    /* Step 10 — result */
    .then(function () { showDots(); return wait(560); })
    .then(function () {
      hideDots();
      addBubble(
        '🎉 Congrats, <strong>' + esc(ST.lead.name) + '</strong>!<br><br>'
        + 'You <strong>might qualify for Canadian Residency</strong> and we\'d love to help you.<br><br>'
        + 'We offer a <strong>FREE consultation</strong> for eligible candidates.',
        'ai', true, true);
      return speak('Congratulations ' + ST.lead.name + '! You might qualify for Canadian Residency.');
    })

    /* Step 11 — email */
    .then(function () { return ask('Please share your email address 📧', null, 'email', 'you@email.com'); })
    .then(function (v) { ST.lead.email = v; addBubble(v, 'user'); })

    /* Step 12 — branch */
    .then(function () {
      return ask('Select your nearest branch:', ['Delhi', 'Mumbai', 'Bangalore', 'Other']);
    }).then(function (v) { ST.lead.branch = v; addBubble(v, 'user'); })

    /* Step 13 — confirmation */
    .then(function () { showDots(); return wait(520); })
    .then(function () {
      hideDots();
      addBubble(
        '✅ Thank you, <strong>' + esc(ST.lead.name) + '</strong>!<br><br>'
        + 'Our team will contact you at <strong>' + esc(ST.lead.email) + '</strong> shortly.<br><br>'
        + 'Is there anything else I can help you with?',
        'ai', true, true);
      return speak('Thank you ' + ST.lead.name + '! Our team will contact you shortly.');
    })

    /* Step 14 — premium CTA */
    .then(function () { showDots(); return wait(460); })
    .then(function () {
      hideDots();
      addBubble(
        '🚀 <strong>Book a Premium Consultation:</strong><br><br>'
        + '📱 <a href="' + esc(C.URL30) + '" target="_blank" rel="noopener">30 Min Call — Book Now</a><br><br>'
        + '🎦 <a href="' + esc(C.URL60) + '" target="_blank" rel="noopener">60 Min Zoom — Book Now</a>',
        'ai', true, true);
      return speak('You can book a 30 or 60 minute premium consultation. Links are shown on screen.');
    })

    /* done */
    .then(function () {
      saveLead(); sendLead();
      ls(KEY.DONE, '1');
      sessionStorage.removeItem(KEY.GO);
      var row = D.getElementById('vai-btn-row');
      if (row) row.innerHTML =
        '<button class="vai-btn vai-btn-secondary" style="flex:1" '
        + 'onclick="document.getElementById(\'vai-panel\').classList.remove(\'vai-open\')">'
        + '✓ Done — Close</button>';
    })
    .catch(function (e) {
      console.error('[VoiceAI]', e);
      showToast('Something went wrong — please try again.');
      disableStart(false);
    });
  }

  /* ── SAVE + SEND ─────────────────────────────────────────── */
  function saveLead() {
    var lead = JSON.parse(JSON.stringify(ST.lead));
    lead.timestamp = new Date().toISOString();
    localStorage.setItem(KEY.LEAD, JSON.stringify(lead));
    console.group('%c[VoiceAI] New Lead Captured 🎉', 'color:#6c63ff;font-weight:700');
    console.table(lead);
    console.groupEnd();
  }
  function sendLead() {
    var l = ST.lead, b = new URLSearchParams();
    b.append(C.F.name, l.name); b.append(C.F.age, l.age);
    b.append(C.F.edu, l.edu);   b.append(C.F.exp, l.exp);
    b.append(C.F.occ, l.occ);   b.append(C.F.visa, l.visa);
    b.append(C.F.ielts, l.ielts); b.append(C.F.email, l.email);
    b.append(C.F.branch, l.branch);
    fetch(C.FORM_URL, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: b.toString(),
    }).catch(function () {});
  }

  /* ── RESUME POPUP ────────────────────────────────────────── */
  function showResumePopup() {
    var pop = D.createElement('div');
    pop.id  = 'vai-resume-popup';
    pop.innerHTML =
      '<div class="vai-popup-card">'
      + '<div class="vai-popup-icon">🎙️</div>'
      + '<div class="vai-popup-title">Continue your assessment?</div>'
      + '<div class="vai-popup-sub">You started an immigration assessment earlier.<br>Would you like to continue?</div>'
      + '<div class="vai-popup-btns">'
      +   '<button class="vai-btn vai-btn-primary" id="vai-pop-yes">Yes, continue</button>'
      +   '<button class="vai-btn vai-btn-secondary" id="vai-pop-no">No, dismiss</button>'
      + '</div>'
      + '</div>';
    D.body.appendChild(pop);

    D.getElementById('vai-pop-yes').onclick = function () {
      pop.parentNode.removeChild(pop);
      openPanel(); onStart();
    };
    D.getElementById('vai-pop-no').onclick = function () {
      pop.parentNode.removeChild(pop);
      ls(KEY.GONE, '1');
      var w = D.getElementById('vai-wrap');
      if (w) w.parentNode.removeChild(w);
    };
  }

  /* ── START ───────────────────────────────────────────────── */
  function onStart() {
    if (W.speechSynthesis) W.speechSynthesis.getVoices();
    startFlow();
  }

  /* ── UTILS ───────────────────────────────────────────────── */
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function ls(k, v) { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); }
  function esc(s)   { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function stripTags(s) { return String(s||'').replace(/<[^>]+>/g, ''); }
  function toSpeech(s) {
    return stripTags(s)
      .replace(/[\u{1F300}-\u{1FFFF}]/gu, '')   /* emojis */
      .replace(/[#*_~`>|\\^]/g, '')              /* markdown symbols */
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /* ── BOOT ────────────────────────────────────────────────── */
  function boot() {
    if (skip()) return;
    loadCSS();
    buildDOM();
    if (sessionStorage.getItem(KEY.GO) === '1' && ls(KEY.DONE) !== '1')
      setTimeout(showResumePopup, 500);
  }

  D.readyState === 'loading'
    ? D.addEventListener('DOMContentLoaded', boot)
    : boot();

})(window, document);
