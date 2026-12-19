import { allMagazine } from '../data/magazines';

const SITE_URL = 'https://physiozine.co.in/';

// PDF names contain spaces, so the URL must be encoded.
const toUrl = (path) => encodeURI(SITE_URL + path);

// Screens use only this function, so moving to an API later changes this file alone.
// The source lists issues oldest first; readers want the newest first.
export function getMagazines() {
  return Object.values(allMagazine)
    .flat()
    .reverse()
    .map((issue) => ({
      id: issue._id,
      title: `${issue.sMonth} ${issue.sYear}`,
      coverUrl: toUrl(issue.sImage),
      pdfUrl: toUrl(issue.eBook),
    }));
}
