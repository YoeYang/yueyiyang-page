/* ==========================================================================
   Yueyi Yang · site interactions
   Theme toggle, mobile menu, scroll spy, news list, publication filters,
   BibTeX boxes and the email link. No dependencies.
   ========================================================================== */
(() => {
  const root = document.documentElement;

  /* ── Theme ─────────────────────────────────────────────────────────────── */
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: keep it for this visit only */ }
  });

  /* ── Mobile menu ───────────────────────────────────────────────────────── */
  const nav = document.getElementById('site-nav');
  const navBtn = document.getElementById('nav-toggle');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    navBtn.setAttribute('aria-expanded', String(open));
  };
  navBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ── Scroll spy: highlight the nav link of the section in view ─────────── */
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const hash = '#' + entry.target.id;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === hash));
    }
  }, { rootMargin: '-35% 0px -60% 0px' });
  navLinks.forEach((a) => {
    const section = document.querySelector(a.getAttribute('href'));
    if (section) spy.observe(section);
  });

  /* ── News: automatic "new" badges and the show-all toggle ──────────────── */
  const NEWS_VISIBLE = 6;
  const NEW_FOR_DAYS = 31;   // only news from the last month gets a "new" badge
  const newsList = document.getElementById('news-list');
  const newsItems = [...newsList.children];
  newsItems.forEach((li, i) => {
    const time = li.querySelector('time');
    const ageDays = (Date.now() - new Date(time.getAttribute('datetime'))) / 864e5;
    if (ageDays <= NEW_FOR_DAYS) {
      li.classList.add('is-new');
      li.querySelector('.news-text').insertAdjacentHTML('beforeend', '<span class="badge-new">new</span>');
    }
    if (i >= NEWS_VISIBLE) li.classList.add('is-extra');
  });

  const moreBtn = document.getElementById('news-more');
  if (newsItems.length > NEWS_VISIBLE) {
    const render = () => {
      const expanded = newsList.classList.contains('expanded');
      moreBtn.textContent = expanded ? 'Show fewer ↑' : `Show all ${newsItems.length} news items ↓`;
      moreBtn.setAttribute('aria-expanded', String(expanded));
    };
    moreBtn.addEventListener('click', () => { newsList.classList.toggle('expanded'); render(); });
    render();
    moreBtn.hidden = false;
  }

  /* ── Publications: filter buttons with live counts ─────────────────────── */
  const pubs = [...document.querySelectorAll('.pub')];
  const tagsOf = (pub) => pub.dataset.tags.split(/\s+/);
  const filterBar = document.getElementById('pub-filters');
  const filterBtns = [...filterBar.querySelectorAll('.filter')];
  filterBtns.forEach((btn) => {
    const f = btn.dataset.filter;
    const n = f === 'all' ? pubs.length : pubs.filter((p) => tagsOf(p).includes(f)).length;
    if (n === 0) { btn.hidden = true; return; }
    btn.insertAdjacentHTML('beforeend', `<span class="count">${n}</span>`);
  });
  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    const f = btn.dataset.filter;
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    pubs.forEach((p) => p.classList.toggle('is-hidden', f !== 'all' && !tagsOf(p).includes(f)));
  });
  filterBar.hidden = false;

  /* ── BibTeX: toggle and copy ───────────────────────────────────────────── */
  document.querySelectorAll('.bib-btn').forEach((btn) => {
    const box = btn.closest('.pub').querySelector('.bib');
    btn.addEventListener('click', () => {
      box.hidden = !box.hidden;
      btn.setAttribute('aria-expanded', String(!box.hidden));
    });
  });
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.parentElement.querySelector('pre').textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied!';
      } catch (e) {
        btn.textContent = 'Copy failed';
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
    });
  });

  /* ── Email: build the mailto link at runtime (keeps the address out of the HTML) */
  document.querySelectorAll('[data-email-user]').forEach((a) => {
    a.href = `mailto:${a.dataset.emailUser}@${a.dataset.emailDomain}`;
  });
})();
