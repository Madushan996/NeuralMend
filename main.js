/* ─── NAVBAR SCROLL ─── */
const navbar = document.getElementById('navbar');
if (navbar) {
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ─── MOBILE MENU ─── */
const hamburger = document.getElementById('hamburger');
if (hamburger) {
  const mobileMenu = document.createElement('div');
  mobileMenu.className = 'mobile-menu';
  mobileMenu.innerHTML = `
    <button class="mobile-close" aria-label="Close">✕</button>
    <a href="index.html">Home</a>
    <a class="mm-sub" href="service-automation.html">Automation &amp; AI Consultation</a>
    <a class="mm-sub" href="service-amazon-agent.html">Amazon Agent Creation</a>
    <a class="mm-sub" href="service-creative.html">Creative Productions</a>
    <a href="index.html#process">Process</a>
    <a href="index.html#faq">FAQ</a>
    <a href="index.html#contact">Free Consultation</a>
  `;
  document.body.appendChild(mobileMenu);
  hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
  mobileMenu.querySelector('.mobile-close').addEventListener('click', () => mobileMenu.classList.remove('open'));
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
}

/* ─── SERVICE → CONTACT FORM PRE-FILL ─── */
// Keys used in ?service= ; values must match the contact form's datalist options.
const SERVICE_NAMES = {
  automation: 'Business Process Automation & AI Consultation',
  amazon: 'Amazon Agent Creation',
  creative: 'Creative Productions'
};

// On a service page (<body data-service="...">), make every contact link carry the service.
// It goes in the URL and in sessionStorage, because hosts with "clean URLs"
// redirect index.html -> / and can drop the ?service= part on the way.
const pageService = document.body.dataset.service;
if (SERVICE_NAMES[pageService]) {
  document.querySelectorAll('a[href="index.html#contact"]').forEach(a => {
    a.setAttribute('href', `index.html?service=${pageService}#contact`);
    a.addEventListener('click', () => {
      try { sessionStorage.setItem('nm-service', pageService); } catch (e) {}
    });
  });
}

// On the home page, fill the "Service of interest" field.
const serviceInput = document.getElementById('service');
if (serviceInput) {
  let requestedService = new URLSearchParams(window.location.search).get('service');
  try {
    requestedService = requestedService || sessionStorage.getItem('nm-service');
    sessionStorage.removeItem('nm-service');
  } catch (e) {}
  if (SERVICE_NAMES[requestedService] && !serviceInput.value) {
    serviceInput.value = SERVICE_NAMES[requestedService];
  }
}

/* ─── HERO SLIDER (home) ─── */
(function initSlider() {
  const slider = document.querySelector('.hero-slider');
  if (!slider) return;
  const slides = [...slider.querySelectorAll('.hero-slide')];
  const dotsWrap = slider.querySelector('.slider-dots');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null;

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Show slide ${i + 1}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function go(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      s.classList.toggle('active', n === current);
      s.setAttribute('aria-hidden', n === current ? 'false' : 'true');
    });
    dots.forEach((d, n) => d.classList.toggle('active', n === current));
  }
  function restart() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => go(current + 1), 6500);
  }

  slider.querySelector('.slider-arrow.prev').addEventListener('click', () => { go(current - 1); restart(); });
  slider.querySelector('.slider-arrow.next').addEventListener('click', () => { go(current + 1); restart(); });
  slider.addEventListener('mouseenter', () => clearInterval(timer));
  slider.addEventListener('mouseleave', restart);

  go(0);
  restart();
})();

/* ─── SCROLL REVEAL ─── */
(function initReveal() {
  const targets = document.querySelectorAll(
    '.svc-card, .step, .section-header, .about-media, .about-text, .faq-card, .faq-media, .contact-info, .contact-form, .feature-card, .split-text, .split-visual'
  );
  targets.forEach(el => el.classList.add('reveal'));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const siblings = [...entry.target.parentElement.children].filter(c => c.classList.contains('reveal'));
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => entry.target.classList.add('visible'), idx * 70);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(el => observer.observe(el));
})();

/* ─── CONTACT FORM (Web3Forms) ─── */
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const span = btn.querySelector('span');
    const original = span.textContent;
    btn.disabled = true;
    span.textContent = 'Sending…';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      });
      const data = await res.json();
      if (data.success) {
        form.innerHTML = `
          <div class="form-success show">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <h3>Message Received!</h3>
            <p>Thanks for reaching out — we'll be in touch within 24 hours.</p>
          </div>`;
      } else {
        throw new Error(data.message || 'Submission failed');
      }
    } catch (err) {
      btn.disabled = false;
      span.textContent = original;
      alert('Sorry, your message could not be sent. Please email us directly at hello@neuralmend.agency or message us on Instagram @neuralmend.');
      console.error('Web3Forms error:', err);
    }
  });
}
