const GOOGLE_ISSUER = "https://accounts.google.com";

/**
 * Authorization request parameters an authorization server needs beyond RFC 6749 to issue a refresh token.
 *
 * Google issues a refresh token only when the request asks for `access_type=offline`, and to an app the account has
 * approved before only with `prompt=consent`; it does not honour the `offline_access` scope
 * (https://developers.google.com/identity/protocols/oauth2/native-app#step-2:-send-a-request-to-googles-oauth-2.0-server).
 * Without them a Google MCP server (Gmail, Calendar, Gemini Notebook) is signed out when its one-hour token expires.
 */
export function vendorAuthorizationParams(issuer: string): Record<string, string> {
  return issuer.replace(/\/+$/u, "") === GOOGLE_ISSUER ? { access_type: "offline", prompt: "consent" } : {};
}
