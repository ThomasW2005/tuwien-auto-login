# Changelog

## 1.2.0 — 2026-12-19

- Automatically open the standard login link in both the redesigned and classic TISS layouts. Skip guest login links.

## 1.1.9 — 2026-12-19

- Show the saved MFA setup secret in Settings so users can copy or replace it. Saving an unchanged secret preserves custom TOTP parameters.

## 1.1.8 — 2026-11-06

- Keep signed-in TUWEL sessions active with a request approximately every 15 minutes while a TUWEL tab is open and automatic login is enabled. Login/logout pages and anonymous sessions are skipped; expired sessions do not follow SSO redirects in the background.
- Automatically open the TISS login link and TUWEL's **TU Wien Login** link before filling the login form.
- Wait for temporary TISS loading pages to finish before processing login.
- Show brief status messages when signing in, waiting for a fresh authenticator code, or leaving a filled form for manual submission.
- Update privacy disclosures and add automated service integration tests. Existing credential handling, MFA timing, retry limits and permissions are preserved.

Session refresh cannot guarantee permanent login through tab suspension, browser shutdown or server-side session expiry. Disable **Automatic login** before logging out to stay signed out.

Earlier releases did not maintain this changelog.
