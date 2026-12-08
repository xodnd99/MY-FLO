/**
 * The terminal in the hero: types its intro once it is on screen, then accepts commands.
 * Its texts come from the JSON block rendered by Hero.astro (#terminalData).
 */

interface TerminalData {
  lang: 'ru' | 'en';
  name: string;
  role: string;
  about: string;
  stack: string[];
  experience: { period: string; company: string; role: string }[];
  projects: { title: string; desc: string }[];
  contacts: [label: string, value: string, href: string][];
  cvUrl: string;
  otherLangUrl: string;
  otherLang: string;
  help: [command: string, description: string][];
  notFound: string;
  sudo: string;
  cv: string;
  switching: string;
}

type Part = string | Node;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const el = (tag: string, text: string, attrs: Record<string, string> = {}) => {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
};
const bold = (text: string) => el('b', text);
const dim = (text: string) => el('i', text);
const link = (text: string, href: string) =>
  el('a', text, href.startsWith('http') ? { href, target: '_blank', rel: 'noreferrer' } : { href });

export function initTerminal() {
  const root = document.getElementById('terminal');
  const log = document.getElementById('terminalLog');
  const form = document.getElementById('terminalForm') as HTMLFormElement | null;
  const input = document.getElementById('terminalInput') as HTMLInputElement | null;
  const dataNode = document.getElementById('terminalData');
  if (!root || !log || !form || !input || !dataNode?.textContent) return;

  const data = JSON.parse(dataNode.textContent) as TerminalData;

  /* ---------- output ---------- */

  const scrollDown = () => {
    log.scrollTop = log.scrollHeight;
  };

  const print = (parts: Part[], className = 'terminal-out') => {
    const line = document.createElement('p');
    line.className = className;
    line.append(...parts);
    log.append(line);
    scrollDown();
  };

  /* ---------- commands ---------- */

  const files: Record<string, string> = {
    'about.txt': 'about',
    'stack.txt': 'stack',
    'contact.txt': 'contact',
    'experience/': 'experience',
    'projects/': 'projects',
  };

  const commands: Record<string, (args: string[]) => void> = {
    help: () => {
      for (const [command, description] of data.help) print([bold(command.padEnd(12)), dim(description)]);
    },
    whoami: () => print([bold(data.name), ` — ${data.role}`]),
    about: () => print([data.about]),
    stack: () => print([data.stack.join(' · ')]),
    experience: () => {
      for (const job of data.experience) print([dim(job.period), '\n', bold(job.company), ` — ${job.role}`]);
    },
    projects: () => {
      for (const project of data.projects) print([bold(project.title), '\n', project.desc]);
    },
    contact: () => {
      for (const [label, value, href] of data.contacts) print([dim(label.padEnd(10)), link(value, href)]);
    },
    cv: () => {
      print([data.cv]);
      const download = el('a', '', { href: data.cvUrl, download: '' });
      download.click();
    },
    lang: () => {
      print([data.switching]);
      try {
        localStorage.setItem('portfolio-lang', data.otherLang);
      } catch {}
      setTimeout(() => location.assign(data.otherLangUrl), 450);
    },
    clear: () => log.replaceChildren(),
    ls: () => print([Object.keys(files).join('  ') + '  cv.pdf']),
    cat: ([file]) => {
      if (file === 'cv.pdf') return commands.cv([]);
      const target = files[file ?? ''];
      if (target) commands[target]([]);
      else print([`cat: ${file ?? ''}: No such file`], 'terminal-out is-error');
    },
    pwd: () => print(['/home/yesbol']),
    date: () => print([new Date().toLocaleString(data.lang === 'ru' ? 'ru-RU' : 'en-US')]),
    echo: (args) => print([args.join(' ')]),
    sudo: () => print([data.sudo], 'terminal-out is-error'),
  };

  const aliases: Record<string, string> = {
    skills: 'stack',
    exp: 'experience',
    contacts: 'contact',
    resume: 'cv',
    cls: 'clear',
    dir: 'ls',
    '?': 'help',
  };

  const run = (raw: string) => {
    const line = raw.trim();
    print([`$ ${line}`], 'terminal-out terminal-echo');
    if (!line) return;

    const [name, ...args] = line.split(/\s+/);
    const key = name.toLowerCase();
    const command = commands[aliases[key] ?? key];

    if (command) command(args);
    else print([data.notFound.replace('{cmd}', name)], 'terminal-out is-error');
  };

  /* ---------- input: history and Tab completion ---------- */

  const history: string[] = [];
  let historyIndex = 0;
  const names = [...Object.keys(commands), ...Object.keys(aliases)];

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value;
    if (value.trim()) history.push(value);
    historyIndex = history.length;
    input.value = '';
    run(value);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' && historyIndex > 0) {
      event.preventDefault();
      input.value = history[--historyIndex];
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      historyIndex = Math.min(historyIndex + 1, history.length);
      input.value = history[historyIndex] ?? '';
    } else if (event.key === 'Tab' && input.value.trim()) {
      const match = names.find((name) => name.startsWith(input.value.trim().toLowerCase()));
      if (match) {
        event.preventDefault();
        input.value = match + ' ';
      }
    }
  });

  // A click anywhere in the terminal puts the cursor in the prompt, unless the visitor is selecting text or following a link.
  root.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a, input')) return;
    if (window.getSelection()?.toString()) return;
    input.focus({ preventScroll: true });
  });

  /* ---------- intro: type "$ whoami", then the rows appear one by one ---------- */

  const skipIntro =
    document.documentElement.classList.contains('no-intro') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (skipIntro) return;

  const lines = [...log.children] as HTMLElement[];
  const [commandLine, ...rest] = lines;
  const commandText = commandLine.textContent ?? '';

  for (const line of [...lines, form]) line.classList.add('is-pending');

  const boot = async () => {
    await sleep(500);
    commandLine.textContent = '';
    commandLine.classList.remove('is-pending');
    commandLine.classList.add('is-typing');

    for (const char of commandText) {
      commandLine.textContent += char;
      await sleep(70 + Math.random() * 60);
    }

    await sleep(250);
    commandLine.classList.remove('is-typing');

    for (const line of rest) {
      line.classList.remove('is-pending');
      await sleep(110);
    }

    form.classList.remove('is-pending');
  };

  // Start when the terminal is actually on screen (on phones it sits below the first screen).
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        boot();
      }
    },
    { threshold: 0.4 },
  );
  observer.observe(root);
}
