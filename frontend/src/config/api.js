/**
 * In development, leave REACT_APP_API_URL unset so requests stay relative
 * and the CRA `proxy` in package.json forwards /api to localhost:5000.
 *
 * In production, REACT_APP_API_URL should be your deployed API origin (no trailing slash).
 */
export function getApiBaseUrl() {
  const raw = process.env.REACT_APP_API_URL;
  if (raw == null || String(raw).trim() === '') return '';
  return String(raw).trim().replace(/\/$/, '');
}
