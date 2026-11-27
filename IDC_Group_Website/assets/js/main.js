/* IDC JAVASCRIPT EDITING GUIDE: Search for numbered SECTION labels below.
   The slideshow, mobile menu, scroll reveal, filter and contact actions are independent.
   No build tools or installation are needed. */
/* ===========================================================
   IDC GROUP — INTERACTIONS
   Pure JavaScript. No npm, React or build tools required.
   =========================================================== */
(() => {
  'use strict';

  // ----- 00. BRANDED PAGE LOADER -----
  const loaderStartedAt = performance.now();
  const pageLoader = document.createElement('div');
  pageLoader.className = 'site-loader';
  pageLoader.setAttribute('role', 'status');
  pageLoader.setAttribute('aria-live', 'polite');
  pageLoader.innerHTML = '<img class="site-loader-logo" src="assets/images/idc-logo-circular.png" alt=""><span class="site-loader-spinner" aria-hidden="true"></span><span class="site-loader-label">Investment Drive Corporation</span><span class="site-loader-caption">Preparing your experience</span>';
  document.body.prepend(pageLoader);

  let loaderDismissed = false;
  function dismissLoader() {
    if (loaderDismissed) return;
    loaderDismissed = true;
    window.clearTimeout(loaderFallback);
    pageLoader.classList.add('is-hidden');
    pageLoader.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => pageLoader.remove(), 500);
  }
  const loaderFallback = window.setTimeout(dismissLoader, 2600);
  function dismissLoaderAfterMinimum() {
    window.setTimeout(dismissLoader, Math.max(0, 650 - (performance.now() - loaderStartedAt)));
  }
  if (document.readyState === 'complete') dismissLoaderAfterMinimum();
  else window.addEventListener('load', dismissLoaderAfterMinimum, { once: true });

  // ----- 01. STICKY HEADER + MOBILE NAVIGATION -----
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const subToggle = document.querySelector('.mobile-subtoggle');
  const mobileDivisions = document.getElementById('mobileDivisions');

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function closeMenu() {
    if (!header || !menuToggle) return;
    header.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    document.body.classList.remove('menu-open');
  }
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      document.body.classList.toggle('menu-open', isOpen);
    });
  }
  if (subToggle && mobileDivisions) {
    subToggle.addEventListener('click', () => {
      const isOpen = mobileDivisions.classList.toggle('is-open');
      subToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }
  if (mobileNav) mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 820) closeMenu(); });

  // ----- 02. HERO PHOTO SLIDESHOW -----
  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('.hero-dot')];
  const currentText = document.getElementById('heroCurrent');
  const hero = document.querySelector('.hero');
  const pauseButton = document.getElementById('heroPause');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = 0;
  let intervalId = null;
  let paused = reducedMotion;

  function showSlide(index) {
    if (!slides.length) return;
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === activeIndex;
      slide.classList.toggle('is-current', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.querySelectorAll('a').forEach(link => { link.tabIndex = active ? 0 : -1; });
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIndex);
      dot.setAttribute('aria-selected', String(i === activeIndex));
    });
    if (currentText) currentText.textContent = String(activeIndex + 1).padStart(2, '0');
  }
  function stopAuto() {
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
  }
  function startAuto() {
    stopAuto();
    if (!paused && slides.length > 1) intervalId = setInterval(() => showSlide(activeIndex + 1), 7500);
  }
  if (slides.length) {
    showSlide(0);
    dots.forEach(dot => dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.slide)); startAuto();
    }));
    const prev = document.getElementById('heroPrev');
    const next = document.getElementById('heroNext');
    if (prev) prev.addEventListener('click', () => { showSlide(activeIndex - 1); startAuto(); });
    if (next) next.addEventListener('click', () => { showSlide(activeIndex + 1); startAuto(); });
    if (pauseButton) pauseButton.addEventListener('click', () => {
      paused = !paused;
      pauseButton.textContent = paused ? '▶' : 'Ⅱ';
      pauseButton.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pauseButton.setAttribute('aria-pressed', String(paused));
      startAuto();
    });
    if (hero) {
      hero.addEventListener('mouseenter', stopAuto);
      hero.addEventListener('mouseleave', startAuto);
      hero.addEventListener('focusin', stopAuto);
      hero.addEventListener('focusout', event => {
        if (!hero.contains(event.relatedTarget)) startAuto();
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAuto(); else startAuto();
    });
    startAuto();
  }

  // ----- 02. REMOVE PHOTOS ALREADY SHOWN ABOVE THE GALLERY -----
  const galleryGrids = document.querySelectorAll('.division-gallery-grid');
  if (galleryGrids.length) {
    const normalizeImageUrl = source => new URL(source, document.baseURI).href;
    const usedImages = new Set(
      [...document.images]
        .filter(image => !image.closest('.division-gallery-grid'))
        .map(image => normalizeImageUrl(image.currentSrc || image.src))
    );
    const stylesheet = document.querySelector('link[rel="stylesheet"][href*="assets/css/style.css"]');
    const pageStyleBase = stylesheet ? stylesheet.href : document.baseURI;
    document.querySelectorAll('.division-hero').forEach(section => {
      const pageImage = section.style.getPropertyValue('--page-image');
      const match = pageImage.match(/url\((['"]?)(.*?)\1\)/);
      if (match) {
        const imageUrl = new URL(match[2], pageStyleBase).href;
        section.style.setProperty('--page-image', `url("${imageUrl}")`);
        usedImages.add(imageUrl);
      }
    });
    galleryGrids.forEach(grid => {
      grid.querySelectorAll('.division-gallery-item').forEach(item => {
        const image = item.querySelector('img');
        if (!image) return;
        const imageUrl = normalizeImageUrl(image.currentSrc || image.src);
        if (usedImages.has(imageUrl)) item.remove();
        else usedImages.add(imageUrl);
      });
    });
  }

  // ----- 03. SCROLL REVEALS -----
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 30px 0px' });
    revealElements.forEach(el => observer.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // ----- 04. WORK PORTFOLIO FILTERS -----
  const filterButtons = document.querySelectorAll('.filter-btn');
  const workTiles = document.querySelectorAll('.work-tile');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const value = button.dataset.filter;
    filterButtons.forEach(btn => btn.classList.toggle('is-active', btn === button));
    workTiles.forEach(tile => {
      const show = value === 'all' || tile.dataset.category === value;
      tile.classList.toggle('is-hidden', !show);
      tile.setAttribute('aria-hidden', String(!show));
    });
  }));

  // ----- 05. CONTACT FORM: OPEN WHATSAPP WITH THE MESSAGE -----
  // Static HTML websites cannot securely save or email form messages
  // without a backend. This form sends the user to WhatsApp instead.
  const form = document.getElementById('enquiryForm');
  if (form) {
    const divisionSelect = document.getElementById('divisionSelect');
    const requestedDivision = new URLSearchParams(window.location.search).get('division');
    if (requestedDivision && divisionSelect) {
      const found = [...divisionSelect.options].find(opt => opt.value === requestedDivision);
      if (found) divisionSelect.value = requestedDivision;
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const details = new FormData(form);
      const name = String(details.get('name') || '').trim();
      const phone = String(details.get('phone') || '').trim();
      const email = String(details.get('email') || '').trim();
      const division = String(details.get('division') || '').trim();
      const message = String(details.get('message') || '').trim();
      if (!name || !phone || !division || !message) return;
      const text = [
        'Hello IDC, I would like to make an enquiry.',
        '',
        'Name: ' + name,
        'Phone: ' + phone,
        'Email: ' + (email || 'Not provided'),
        'Division: ' + division,
        '',
        'Message:',
        message
      ].join('\n');
      window.location.href = 'https://wa.me/263772572206?text=' + encodeURIComponent(text);
    });
  }

  // ----- 06. FOOTER YEAR -----
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
