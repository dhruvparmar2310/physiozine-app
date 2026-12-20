import { SITE } from '../data/site';

// Upload a small version.json to this address on your website (see physiozine-version.json).
// The app reads it every time it opens, so it always learns about the newest release only.
export const UPDATE_CHECK_URL = `${SITE}/app/version.json`;

// Set to false to switch the forced-update popup off.
export const FORCE_UPDATE_ENABLED = true;
