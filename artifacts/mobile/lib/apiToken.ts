let _token: string | null = null;

export function setApiToken(token: string | null): void {
  _token = token;
}

export function getApiToken(): string | null {
  return _token;
}

/** Returns the API base URL (no trailing slash). Works in Expo and web. */
export function getApiBaseUrl(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return ""; // web: relative URLs work fine
}
