import { members } from '../data/editorialMembers';
import { WEBINAR_DATA } from '../data/webinars';
import { getMagazines } from './magazineService';

export const SITE_URL = 'https://physiozine.co.in/';
const toUrl = (path) => path && encodeURI(SITE_URL + path.replace(/^\//, ''));

export const magazines = getMagazines().map((m) => ({
  id: `magazine-${m.id}`, type: 'Magazines', title: m.title,
  subtitle: 'Digital magazine', image: m.coverUrl, url: m.pdfUrl,
}));

// Email and postal address are deliberately left out of the app.
export const boardMembers = members.map((m) => ({
  id: `member-${m._id}`, type: 'Editorial board', title: m.name,
  subtitle: m.designation || m.education, image: toUrl(m.profile),
  group: m.type, education: m.education,
  roles: Array.isArray(m.role) ? m.role : [], // some records use "-" instead of a list
}));

export const webinars = [...WEBINAR_DATA].reverse().map((w) => ({
  id: `webinar-${w._id}`, type: 'Webinars', title: w.sTitle,
  subtitle: 'Watch on YouTube', image: toUrl(w.sImage), url: w.sLink,
}));

export const allContent = [...magazines, ...webinars, ...boardMembers];

export const findContent = (id) => allContent.find((item) => item.id === id);
export const findMany = (ids) => ids.map(findContent).filter(Boolean);
