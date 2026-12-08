/** Contacts and other data that does not depend on the language. */
export const site = {
  name: 'Yesbol Zholdasbay',
  jobTitle: 'System Administrator · DevOps Engineer',
  email: 'esbolyegizekov@gmail.com',
  phone: '+77772702274',
  phoneDisplay: '+7 777 270 22 74',
  github: 'https://github.com/xodnd99',
  githubDisplay: 'github.com/xodnd99',
  linkedin: 'https://www.linkedin.com/in/esbol-zholdasbai-008abb221/',
  telegram: 'https://t.me/Xodnd99',
  telegramDisplay: '@Xodnd99',
  whatsapp: 'https://wa.me/77772702274',
  formEndpoint: 'https://formspree.io/f/mzbnnrnk',
  cvPath: 'cv/Yesbol-Zholdasbay-CV.pdf',
  ogImagePath: 'og-image.png',
} as const;

/** The key technologies: shown first in the stack section, in the running line and in the terminal. */
export const coreStack = [
  'Linux',
  'Kubernetes',
  'Docker',
  'Ansible',
  'Bash',
  'Python',
  'GitLab CI/CD',
  'PostgreSQL',
  'Oracle Database',
  'Zabbix',
  'Prometheus',
  'Grafana',
  'VMware vSphere',
  'Proxmox VE',
  'Nginx',
  'Windows Server',
] as const;

/** Builds a URL inside the site, respecting the `base` from astro.config. */
export function withBase(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + path.replace(/^\//, '');
}
