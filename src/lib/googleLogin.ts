import { API_URL, exchangeLoginCode } from './api';

const VERIFIER_KEY = 'google_login_verifier';

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/**
 * Starts the Google login. The secret verifier stays in this tab; only its hash
 * is sent, so a login code is useless in any browser but the one that started.
 */
export async function startGoogleLogin() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  window.location.assign(`${API_URL}/api/auth/google?challenge=${base64url(new Uint8Array(hash))}`);
}

export async function finishGoogleLogin(code: string) {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  if (!verifier) throw new Error('Login was not started in this browser');
  return exchangeLoginCode(code, verifier);
}
