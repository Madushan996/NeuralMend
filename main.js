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
    <a href="index.html#contact">Get Started</a>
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

/* ─── PARTICLE CANVAS ─── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const BLUE = '56,189,248';
  const COUNT = 70;

  function resize() {
    W = canvas.width = canvas.offsetWidth || window.innerWidth;
    H = canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.4 + 0.1);
      this.r = Math.random() * 1.8 + 0.5;
      this.a = Math.random() * 0.5 + 0.15;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.y < -10) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${BLUE},${this.a})`;
      ctx.fill();
    }
  }
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(46,155,230,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }
  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ─── SCROLL REVEAL ─── */
(function initReveal() {
  const targets = document.querySelectorAll(
    '.service-card, .step, .stack-item, .result-card, .why-point, .section-header, .contact-info, .contact-form, .feature-card, .split-text, .split-visual'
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
      alert('Sorry, your message could not be sent. Please email us directly at neuralmend@gmail.com or message us on Instagram @neuralmend.');
      console.error('Web3Forms error:', err);
    }
  });
}

/* ─── HERO INTRO ANIMATION ─── */
document.addEventListener('DOMContentLoaded', () => {
  const els = [
    document.querySelector('.hero-badge'),
    document.querySelector('.hero-title'),
    document.querySelector('.hero-sub'),
    document.querySelector('.hero-actions'),
    document.querySelector('.hero-metrics')
  ];
  els.forEach((el, i) => {
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    setTimeout(() => { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; }, 180 + i * 140);
  });
});
