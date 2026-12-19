// Facts taken from https://physiozine.co.in so the app and the site tell one story.
export const SITE = 'https://physiozine.co.in';

export const links = {
  subscribe: `${SITE}/subscribe`,
  about: `${SITE}/aboutUs`,
  contact: `${SITE}/contact`,
  conferences: `${SITE}/conferences`,
  support: `${SITE}/supportUs`,
  privacy: `${SITE}/policy/privacyPolicy`,
  terms: `${SITE}/terms-and-conditions`,
  review: 'https://g.page/r/CRcCHyCfyySeEBE/review',
  email: 'mailto:info.physiozine@gmail.com',
  phone: 'tel:+917984377793',
};

export const socials = [
  { id: 'instagram', icon: 'logo-instagram', url: 'https://www.instagram.com/physiozineofficial/' },
  { id: 'youtube', icon: 'logo-youtube', url: 'https://www.youtube.com/@physiozine' },
  { id: 'linkedin', icon: 'logo-linkedin', url: 'https://www.linkedin.com/company/physiozine/' },
  { id: 'whatsapp', icon: 'logo-whatsapp', url: 'https://chat.whatsapp.com/JDCR6lerXr95qfKZKzexoV' },
];

export const stats = [
  { id: 'readers', value: '1.3L+', label: 'Readers' },
  { id: 'countries', value: '14+', label: 'Countries' },
  { id: 'editions', value: '6', label: 'Editions / yr' },
];

export const journals = [
  {
    id: 'ijopt', short: 'IJOPT', name: 'Indian Journal of Physical Therapy',
    url: 'https://ijopt.co.in', icon: 'flask-outline',
  },
  {
    id: 'ijmahp', short: 'IJMAHP', name: 'International Journal of Medical & Allied Health Professions',
    url: 'https://ijmahp.co.in', icon: 'medkit-outline',
  },
];

export const announcements = [
  {
    id: 'blog', ref: 'COMP-01', title: '2nd National Physiotherapy Blog Competition, 2026',
    detail: 'National-level scientific & clinical writing showcase', status: 'Results declared', live: false,
  },
  {
    id: 'quiz', ref: 'COMP-02', title: 'National Quiz Competition, 2026',
    detail: 'Inter-collegiate physiotherapy knowledge championship', status: 'Results declared', live: false,
  },
  {
    id: 'poster', ref: 'COMP-03', title: 'National E-Poster Competition, 2026',
    detail: 'Digital research poster presentation for students & clinicians', status: 'Coming soon', live: true,
  },
];

export const institutions = [
  'JG University', 'Swaminarayan University', 'Madhav University', 'Silver Oak University',
  'Jain University', 'Marwadi University', 'LJ University', 'Mahalaxmi College', 'FEPPA',
];

export const highlights = [
  { id: 'peer', icon: 'ribbon-outline', title: 'Peer reviewed', text: 'DOI-indexed, open-access content' },
  { id: 'cpe', icon: 'school-outline', title: 'CPE / CME', text: 'Verifiable participation certificates' },
  { id: 'global', icon: 'earth-outline', title: 'Global reach', text: 'Read in 14+ countries' },
];
