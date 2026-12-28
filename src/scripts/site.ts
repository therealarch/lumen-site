/* One small script for the whole site. Every feature no-ops if its markup is absent. */
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

const header = $('#site-header');
const onScroll = () => header?.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Fade images in as they load */
$$<HTMLImageElement>('.ph img').forEach((img) => {
  const done = () => img.classList.add('is-loaded');
  if (img.complete && img.naturalWidth) done();
  else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
});

/* YouTube background on the homepage. YouTube shows its buttons for a few seconds whenever a video starts, pauses or
   loads, so the image covers the player until it has played undisturbed, and again while the video restarts. */
const bg = $('[data-bg]');
if (bg && !matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('load', () => {
  const CLEAR_MS = 5000, END_S = 1.5;
  let timer = 0, duration = 0, restarting = false;
  const f = document.createElement('iframe');
  f.src = bg.dataset.bg!; f.allow = 'autoplay; encrypted-media'; f.tabIndex = -1; f.title = 'Background video';
  f.setAttribute('aria-hidden', 'true');
  const send = (msg: object) => f.contentWindow?.postMessage(JSON.stringify({ id: 1, ...msg }), '*');
  const cover = () => { clearTimeout(timer); f.classList.remove('on'); };
  f.addEventListener('load', () => send({ event: 'listening' }));
  addEventListener('message', (e) => {
    if (e.source !== f.contentWindow || typeof e.data !== 'string') return;
    let info: { playerState?: number; currentTime?: number; duration?: number } | undefined;
    try { info = JSON.parse(e.data).info; } catch { return; }
    if (!info) return;
    if (info.duration) duration = info.duration;
    if (info.playerState !== undefined) {
      cover();
      if (info.playerState === 1) timer = window.setTimeout(() => f.classList.add('on'), CLEAR_MS);
    }
    if (info.currentTime === undefined || !duration) return;
    if (info.currentTime < duration - END_S) restarting = false;
    else if (!restarting) {
      restarting = true;
      cover();
      setTimeout(() => {
        send({ event: 'command', func: 'seekTo', args: [0, true] });
        send({ event: 'command', func: 'playVideo', args: [] });
        timer = window.setTimeout(() => f.classList.add('on'), CLEAR_MS);
      }, 400);
    }
  });
  bg.append(f);
});

/* App video: a cover with a large play button. Without scripts the plain player shows instead. */
$$('[data-app-player]').forEach((box) => {
  const video = $<HTMLVideoElement>('video', box)!, cover = $('.app-cover', box)!, length = $('[data-length]', box)!;
  const showLength = () => {
    const s = Math.round(video.duration);
    if (s) length.textContent = s < 60 ? `${s} sec` : `${Math.round(s / 60)} min`;
  };
  if (video.readyState) showLength(); else video.addEventListener('loadedmetadata', showLength, { once: true });
  const showCover = (on: boolean) => { cover.hidden = !on; video.controls = !on; video.tabIndex = on ? -1 : 0; };
  showCover(true);
  cover.addEventListener('click', () => { showCover(false); video.focus(); void video.play(); });
  video.addEventListener('ended', () => { if (!document.fullscreenElement) showCover(true); });
});

/* Slide-in menu */
const menu = $('#menu'), openBtn = $('#menu-open');
if (menu && openBtn) {
  const closeBtn = $('#menu-close')!;
  const setOpen = (open: boolean) => {
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    (open ? closeBtn : openBtn).focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  $$('[data-menu-close]', menu).forEach((e) => e.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', (e) => {
    if (!menu.classList.contains('open')) return;
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Tab') {
      const f = $$<HTMLElement>('a, button', menu), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

/* Scroll reveal + stat counters */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const count = (el: HTMLElement) => {
  const m = (el.dataset.n ?? '').match(/^(\D*)([\d.]+)(.*)$/);
  if (!m) return;
  const n = +m[2], dec = (m[2].split('.')[1] ?? '').length, t0 = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - t0) / 1600);
    el.textContent = m[1] + (n * (1 - (1 - p) ** 3)).toFixed(dec) + m[3];
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target as HTMLElement;
  el.classList.add('in');
  if (el.dataset.n && !reduce) count(el);
  io.unobserve(el);
}), { threshold: 0.2 });
$$('.reveal, [data-n]').forEach((el) => {
  if (el.dataset.n && !reduce) el.textContent = el.dataset.n.replace(/[\d.]+/, '0');
  io.observe(el);
});

/* Carousel arrows */
$$('[data-carousel]').forEach((root) => {
  const track = $('[data-track]', root)!;
  const prev = $<HTMLButtonElement>('[data-prev]', root)!, next = $<HTMLButtonElement>('[data-next]', root)!;
  const step = () => (track.querySelector('.card')?.getBoundingClientRect().width ?? 300) + 20;
  const sync = () => {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
});

/* Archive filter (deep-linkable via ?category=slug) */
const filters = $('[data-filters]');
if (filters) {
  const buttons = $$<HTMLButtonElement>('button[data-filter]', filters);
  const cards = $$('[data-cats]'), empty = $('[data-empty]'), live = $('[data-live]');
  const apply = (slug: string, push = true) => {
    if (!buttons.some((b) => b.dataset.filter === slug)) slug = 'all';
    let shown = 0;
    cards.forEach((c) => {
      const ok = slug === 'all' || (c.dataset.cats ?? '').split(' ').includes(slug);
      c.hidden = !ok; if (ok) shown++;
    });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === slug)));
    if (empty) empty.hidden = shown > 0;
    if (live) live.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'} shown`;
    if (push) {
      const u = new URL(location.href);
      if (slug === 'all') u.searchParams.delete('category'); else u.searchParams.set('category', slug);
      history.replaceState(null, '', u);
    }
  };
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter!)));
  apply(new URLSearchParams(location.search).get('category') ?? 'all', false);
}

/* Lightbox */
const lb = $<HTMLDialogElement>('#lightbox');
if (lb) {
  const thumbs = $$<HTMLButtonElement>('[data-lb]');
  const img = $<HTMLImageElement>('img', lb)!, cap = $('[data-lb-count]', lb)!;
  let i = 0;
  const show = (n: number) => {
    i = (n + thumbs.length) % thumbs.length;
    img.src = thumbs[i].dataset.full!; img.alt = thumbs[i].dataset.alt ?? '';
    cap.textContent = `${i + 1} / ${thumbs.length}`;
  };
  thumbs.forEach((t, n) => t.addEventListener('click', () => { show(n); lb.showModal(); document.body.style.overflow = 'hidden'; }));
  $('[data-lb-prev]', lb)!.addEventListener('click', () => show(i - 1));
  $('[data-lb-next]', lb)!.addEventListener('click', () => show(i + 1));
  $('[data-lb-close]', lb)!.addEventListener('click', () => lb.close());
  lb.addEventListener('close', () => { document.body.style.overflow = ''; });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
}

/* Contact form: Web3Forms if a key is set, otherwise falls back to a mailto: action */
const form = $<HTMLFormElement>('form.contact');
if (form) {
  const status = $('.form-status', form)!, key = form.dataset.key;
  form.addEventListener('submit', async (e) => {
    const fd = new FormData(form);
    if (fd.get('botcheck')) { e.preventDefault(); return; }
    if (!key) return;
    e.preventDefault();
    const btn = $<HTMLButtonElement>('button[type=submit]', form)!;
    btn.disabled = true; status.className = 'form-status'; status.textContent = 'Sending…';
    fd.append('access_key', key); fd.append('subject', `New enquiry from ${fd.get('name')}`);
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      form.reset(); status.textContent = 'Thanks, your message is on its way. We will reply within two working days.';
    } catch {
      status.className = 'form-status err'; status.textContent = 'That did not send. Please try again or email us directly.';
    } finally { btn.disabled = false; }
  });
}


/* Click-to-load videos (YouTube / Gumlet): players on video and blog pages, and the homepage's featured video */
const videoFrame = (src: string, title = 'Video') => {
  const f = document.createElement('iframe');
  f.src = src; f.title = title; f.allowFullscreen = true;
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  return f;
};
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.embed, .feature[data-play]');
  if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return; // opening in a new tab still goes to the video's page
  e.preventDefault();
  const f = videoFrame(b.dataset.embed ?? b.dataset.play!, b.dataset.title);
  if (b.dataset.play) {
    const box = document.createElement('div');
    box.className = 'player';
    box.append(f);
    b.replaceWith(box);
  } else b.replaceWith(f);
  f.focus();
});

/* Showreel dialog (homepage button) */
const reel = $<HTMLDialogElement>('#reel');
if (reel) {
  const stage = $('.reel-stage', reel)!;
  $$('[data-reel]').forEach((btn) => btn.addEventListener('click', () => {
    stage.replaceChildren(videoFrame(btn.dataset.reel!, 'Showreel')); reel.showModal(); document.body.style.overflow = 'hidden';
  }));
  const close = () => reel.close();
  $('[data-reel-close]', reel)!.addEventListener('click', close);
  reel.addEventListener('click', (e) => { if (e.target === reel) close(); });
  reel.addEventListener('close', () => { stage.replaceChildren(); document.body.style.overflow = ''; });
}

/* HLS (.m3u8) video: native in Safari, hls.js elsewhere (loaded only when needed) */
$$<HTMLVideoElement>('video[data-hls]').forEach(async (v) => {
  const src = v.getAttribute('src');
  if (!src || v.canPlayType('application/vnd.apple.mpegurl')) return;
  const { default: Hls } = await import('hls.js');
  if (!Hls.isSupported()) return;
  const hls = new Hls(); hls.loadSource(src); hls.attachMedia(v);
});
