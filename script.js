// Script for the Move With Purpose site.
// You normally don't need to change anything here.

const nav = document.querySelector('.navlinks');
const toggle = document.querySelector('.menu-btn');
const progress = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Scroll effects (progress bar + small image parallax)
function onScroll(){
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  progress.style.setProperty('--scroll-progress', Math.min(1, scrollY / max).toFixed(4));
  document.querySelector('.header')?.classList.toggle('is-scrolled', scrollY > 15);
  if (!reduced) {
    document.querySelectorAll('.hero-visual,.feature-image').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const d = Math.max(-14, Math.min(14, (innerHeight / 2 - r.top - r.height / 2) * .025));
      el.style.setProperty('--parallax-y', d.toFixed(1) + 'px');
    });
  }
}

// ---- Registration form: sends name + email to a Google Sheet
const FORM_URL = 'https://script.google.com/macros/s/AKfycbzRSEne85fOYdQHTrna49YDzMlbo-Stg4eZQfoJkf6P9azsPLLxFoNjpQJ7RlF-h8pQBg/exec';

function initForm(){
  const form = document.getElementById('interest-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const clear = document.getElementById('clear-draft');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name.value.trim(), email = form.elements.email.value.trim();
    if (name.length < 2) { form.elements.name.focus(); status.textContent = 'Моля, въведи името си (поне 2 знака).'; return; }
    if (!form.elements.email.checkValidity()) { form.elements.email.focus(); status.textContent = 'Моля, въведи валиден имейл адрес.'; return; }
    if (!form.elements.consent.checked) { form.elements.consent.focus(); status.textContent = 'Моля, потвърди съгласието си.'; return; }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    status.textContent = 'Изпращане...';
    try {
      await fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ name, email }) });
      form.reset();
      status.textContent = 'Благодарим ти! Регистрацията е получена.';
    } catch {
      status.textContent = 'Нещо се обърка. Моля, опитай отново.';
    }
    btn.disabled = false;
  });

  clear?.addEventListener('click', () => {
    form.reset();
    status.textContent = 'Формулярът е изчистен.';
  });
}

// ---- Mobile menu
toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? '✕' : '☰';
});

// ---- Headline word animation (home page)
const hero = document.querySelector('.hero h1');
if (hero) {
  hero.innerHTML = hero.innerHTML
    .replace('Бягай', '<span class="word">Бягай</span>')
    .replace('с <span class="accent">цел.</span>', '<span class="word">с <span class="accent">цел.</span></span>');
}

// ---- Fade-in on scroll
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
  }), { threshold: .06, rootMargin: '0px 0px 45px 0px' });
  items.forEach(el => obs.observe(el));
} else {
  items.forEach(el => el.classList.add('visible'));
}

initForm();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
onScroll();
