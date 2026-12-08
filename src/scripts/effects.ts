/**
 * Decorative motion: cursor light, magnetic buttons, portrait tilt, counters and "decoding" labels.
 * Nothing here is needed to read or use the page; all of it is skipped when reduced motion is requested.
 */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const skipIntro = document.documentElement.classList.contains('no-intro');

/* ---------- Grid lights up around the cursor ---------- */

function cursorGlow() {
  const background = document.querySelector<HTMLElement>('.background');
  if (!background) return;

  let frame = 0;
  window.addEventListener('pointermove', (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      background.style.setProperty('--mx', `${event.clientX}px`);
      background.style.setProperty('--my', `${event.clientY}px`);
      background.classList.add('has-pointer');
    });
  });
  document.documentElement.addEventListener('pointerleave', () => background.classList.remove('has-pointer'));
}

/* ---------- Soft light inside cards, following the cursor ---------- */

function spotlight() {
  document.addEventListener('pointermove', (event) => {
    const card = (event.target as Element | null)?.closest<HTMLElement>('[data-spotlight]');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--y', `${event.clientY - rect.top}px`);
  });
}

/* ---------- Buttons lean towards the cursor ---------- */

function magnetic() {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.22;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.35;
      button.style.translate = `${x}px ${y}px`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.translate = '';
    });
  });
}

/* ---------- The portrait tilts in 3D ---------- */

function tilt() {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((panel) => {
    panel.addEventListener('pointermove', (event) => {
      const rect = panel.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      panel.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });
    panel.addEventListener('pointerleave', () => {
      panel.style.transform = '';
    });
  });
}

/* ---------- Numbers count up: "04+" goes 00+ → 04+ ---------- */

function countUp() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const node = entry.target as HTMLElement;
      const match = node.textContent?.trim().match(/^(\d+)(.*)$/);
      if (!match) return;

      const [, digits, suffix] = match;
      const target = Number(digits);
      const render = (value: number) => {
        node.textContent = String(value).padStart(digits.length, '0') + suffix;
      };

      const duration = 1400;
      const delay = skipIntro ? 0 : 900;
      render(0);

      setTimeout(() => {
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          render(Math.round(target * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay);
    });
  });

  document.querySelectorAll('[data-count]').forEach((node) => observer.observe(node));
}

/* ---------- Labels "decode" from random characters when they appear ---------- */

const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>_';
const CYRILLIC = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#%&*<>_';

function scrambleText(node: HTMLElement) {
  const original = node.textContent ?? '';
  const chars = [...original];
  const duration = 900;
  const start = performance.now();

  const randomFor = (char: string) => {
    if (/\s|\//.test(char)) return char;
    const pool = /[А-ЯЁа-яё]/.test(char) ? CYRILLIC : LATIN;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  // Keep the width steady while the letters change.
  node.style.minWidth = `${node.offsetWidth}px`;

  let last = 0;
  const step = (now: number) => {
    const progress = (now - start) / duration;
    if (now - last > 45) {
      last = now;
      const settled = Math.floor(progress * chars.length);
      node.textContent = chars.map((char, index) => (index < settled ? char : randomFor(char))).join('');
    }
    if (progress < 1) requestAnimationFrame(step);
    else {
      node.textContent = original;
      node.style.minWidth = '';
    }
  };
  requestAnimationFrame(step);
}

function scramble() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        scrambleText(entry.target as HTMLElement);
      });
    },
    { threshold: 1 },
  );

  document.querySelectorAll('[data-scramble]').forEach((node) => observer.observe(node));
}

export function initEffects() {
  if (reduceMotion) return;

  countUp();
  scramble();

  if (finePointer) {
    cursorGlow();
    spotlight();
    magnetic();
    tilt();
  }
}
