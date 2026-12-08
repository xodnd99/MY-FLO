import { initEffects } from './effects';
import { initTerminal } from './terminal';

const LANG_KEY = 'portfolio-lang';

/* ---------- Language: remember the visitor's choice ---------- */

document.querySelectorAll<HTMLAnchorElement>('[data-lang-link]').forEach((link) => {
  link.addEventListener('click', () => {
    try {
      localStorage.setItem(LANG_KEY, link.dataset.langLink ?? 'ru');
    } catch {
      // Storage can be unavailable (private mode); the link still works.
    }
  });
});

/* ---------- Feedback modal ---------- */

const modal = document.getElementById('feedbackModal');
const openButton = document.getElementById('openFeedbackModal');
const closeButton = document.getElementById('closeFeedbackModal');
const backdrop = document.getElementById('feedbackBackdrop');

function openModal() {
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true });
}

function closeModal() {
  if (!modal?.classList.contains('is-open')) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  openButton?.focus({ preventScroll: true });
}

openButton?.addEventListener('click', openModal);
closeButton?.addEventListener('click', closeModal);
backdrop?.addEventListener('click', closeModal);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

/* ---------- Feedback form: send without leaving the page ---------- */

const form = document.getElementById('feedbackForm') as HTMLFormElement | null;
const statusMessage = document.getElementById('feedbackStatus');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const label = form.querySelector<HTMLElement>('[data-submit-label]');
  const idleLabel = label?.textContent ?? '';

  const setStatus = (text: string, state: 'success' | 'error' | '') => {
    if (!statusMessage) return;
    statusMessage.textContent = text;
    statusMessage.dataset.state = state;
  };

  if (submit) submit.disabled = true;
  if (label) label.textContent = form.dataset.sending ?? '';
  setStatus('', '');

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    form.reset();
    setStatus(form.dataset.success ?? '', 'success');
  } catch {
    setStatus(form.dataset.error ?? '', 'error');
  } finally {
    if (submit) submit.disabled = false;
    if (label) label.textContent = idleLabel;
  }
});

/* ---------- Reveal sections on scroll ---------- */

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 },
);

document.querySelectorAll('.section, .experience-row, .project, [data-stagger]').forEach((element) => {
  element.classList.add('reveal');
  revealObserver.observe(element);
});

/* ---------- Highlight the menu item of the section on screen ---------- */

const navLinks = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>('.nav a[href^="#"]').forEach((link) => {
  navLinks.set(link.hash.slice(1), link);
});

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link, id) => {
        const active = id === entry.target.id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  },
  // A section counts as current when it crosses a line ~40% from the top of the screen.
  { rootMargin: '-40% 0px -55% 0px' },
);

// The hero (#top) has no menu item: reaching it clears the highlight.
['top', ...navLinks.keys()].forEach((id) => {
  const section = document.getElementById(id);
  if (section) navObserver.observe(section);
});

/* ---------- Terminal and decorative effects ---------- */

initTerminal();
initEffects();
