export const ACCESS_TOKEN_KEY = "erp_access_token";
export const REFRESH_TOKEN_KEY = "erp_refresh_token";

// Este tipo deja claro que el login devuelve dos tokens.
export type AuthTokens = {
  access: string;
  refresh: string;
};

// Guardamos tokens en localStorage para mantener la sesion en el navegador.
export function saveTokens(tokens: AuthTokens) {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
}

// Esta utilidad se usa cuando el frontend necesita autenticarse ante la API.
export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

// Limpiamos ambos tokens al cerrar sesion o cuando la sesion expira.
export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}
