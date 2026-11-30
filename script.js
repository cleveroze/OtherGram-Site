/* OtherGram: только визуальные эффекты и меню. Внешних запросов и API здесь нет. */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motionOK = () => !reduced.matches;

  /* ---------- Появление блоков ---------- */
  const reveals = $$('.reveal');
  const show = (el) => {
    el.classList.add('visible');
    setTimeout(() => el.classList.add('done'), 1200);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        show(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));

    /* Пауза анимаций вне экрана: экономит батарею */
    const pause = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting));
    }, { rootMargin: '100px' });
    $$('.stage, .marquee, .card, .badges-panel, .support, .footer').forEach((el) => pause.observe(el));
  } else {
    reveals.forEach(show);
  }

  /* ---------- Меню на телефоне ---------- */
  const menuBtn = $('.menu-btn');
  const nav = $('.nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => { if (!e.target.closest('.bar')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Скользящая пилюля в меню ---------- */
  const links = $$('.nav-links a');
  const linksBox = $('.nav-links');
  const indicator = $('.nav-indicator');
  let active = null;
  const moveTo = (a) => {
    if (!a) { indicator.style.opacity = '0'; return; }
    indicator.style.width = `${a.offsetWidth}px`;
    indicator.style.transform = `translateX(${a.offsetLeft}px)`;
    indicator.style.opacity = '1';
  };
  links.forEach((a) => {
    a.addEventListener('pointerenter', () => moveTo(a));
    a.addEventListener('focus', () => moveTo(a));
  });
  linksBox.addEventListener('pointerleave', () => moveTo(active));
  linksBox.addEventListener('focusout', () => moveTo(active));
  window.addEventListener('resize', () => { moveTo(active); onScroll(); });

  /* ---------- Скролл: шапка, прогресс, активный раздел, параллакс ---------- */
  const header = $('.header');
  const progress = $('.progress');
  const layers = $$('.bg-layer');
  const sections = links.map((a) => $(a.getAttribute('href')));
  let pointerX = 0;
  let pointerY = 0;
  let ticking = false;

  function render() {
    ticking = false;
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 20);
    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;

    let current = null;
    sections.forEach((s, i) => {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.45) current = links[i];
    });
    if (max > 0 && y >= max - 4) current = links[links.length - 1];
    if (current !== active) {
      active = current;
      links.forEach((a) => a.classList.toggle('active', a === active));
      moveTo(active);
    }

    layers.forEach((layer) => {
      const d = Number(layer.dataset.depth);
      layer.style.transform = motionOK()
        ? `translate3d(${pointerX * d * 220}px, ${pointerY * d * 220 - y * d * 0.6}px, 0)`
        : '';
    });
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(render); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (!finePointer.matches || !motionOK()) return;
    pointerX = e.clientX / window.innerWidth - 0.5;
    pointerY = e.clientY / window.innerHeight - 0.5;
    onScroll();
  }, { passive: true });
  render();

  /* ---------- Наклон: большой логотип и карточки ---------- */
  const tilt = (area, target, power) => {
    area.addEventListener('pointermove', (e) => {
      if (!finePointer.matches || !motionOK()) return;
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      target.style.setProperty('--rx', `${(0.5 - y) * power}deg`);
      target.style.setProperty('--ry', `${(x - 0.5) * power}deg`);
      target.style.setProperty('--px', `${x * 100}%`);
      target.style.setProperty('--py', `${y * 100}%`);
    });
    area.addEventListener('pointerleave', () => {
      target.style.setProperty('--rx', '0deg');
      target.style.setProperty('--ry', '0deg');
    });
  };
  tilt($('.stage'), $('.stage-inner'), 18);
  $$('.card').forEach((card) => tilt(card, card, 7));

  /* ---------- Магнитные кнопки ---------- */
  $$('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (!finePointer.matches || !motionOK()) return;
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', `${(e.clientX - r.left - r.width / 2) * 0.12}px`);
      btn.style.setProperty('--my', `${(e.clientY - r.top - r.height / 2) * 0.2}px`);
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.setProperty('--mx', '0px');
      btn.style.setProperty('--my', '0px');
    });
  });

  /* ---------- Волна от нажатия ---------- */
  $$('.btn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      if (!motionOK()) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    });
  });
})();

/* ---------- GitHub: последняя версия и релизы ---------- */
(() => {
  const API = 'https://api.github.com/repos/cleveroze/OtherGram/releases';
  const CACHE_KEY = 'og_releases_v1';
  const TTL = 10 * 60 * 1000;

  const versionBox = document.getElementById('og-version');
  const versionTag = document.getElementById('og-version-tag');
  const versionMeta = document.getElementById('og-version-meta');
  const list = document.getElementById('og-releases');
  const section = document.getElementById('releases');

  const fmtDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const fmtSize = (bytes) => bytes ? (bytes / 1024 / 1024).toFixed(1) + ' МБ' : '';

  const render = (releases) => {
    if (!Array.isArray(releases) || !releases.length) return;
    const latest = releases[0];
    if (versionBox && versionTag) {
      versionTag.textContent = latest.tag_name || '';
      const apk = (latest.assets || []).find((a) => a.name.endsWith('.apk'));
      const parts = [fmtDate(latest.published_at)];
      if (apk) parts.push(fmtSize(apk.size));
      if (versionMeta) versionMeta.textContent = parts.filter(Boolean).join(' · ');
      versionBox.hidden = false;
      if (apk) {
        document.querySelectorAll('a[href*="/releases/latest"]').forEach((a) => {
          a.href = apk.browser_download_url;
        });
      }
    }
    if (list && section) {
      list.innerHTML = releases.slice(0, 4).map((r) => {
        const name = (r.name || r.tag_name || '').replace(/[<>&]/g, '');
        return '<li><a href="' + r.html_url + '" target="_blank" rel="noopener">' +
          '<strong>' + name + '</strong><span>' + fmtDate(r.published_at) + '</span></a></li>';
      }).join('');
      section.hidden = false;
    }
  };

  const load = async () => {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.at < TTL) { render(cached.data); return; }
    } catch (e) {}
    try {
      const res = await fetch(API + '?per_page=5', { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return;
      const data = await res.json();
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
      render(data);
    } catch (e) { /* остаёмся со статикой */ }
  };

  if ('requestIdleCallback' in window) requestIdleCallback(load); else setTimeout(load, 400);
})();
