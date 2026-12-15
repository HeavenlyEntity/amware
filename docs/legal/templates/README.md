# Legal templates

The source text the `/legal` pages are adapted from, kept here so the policies
can be checked against it without leaving the repo.

- **Source:** General Legal's `legal-templates`
  (https://github.com/General-Legal/legal-templates), commit `6d68054`
  (2026-09-22).
- **Licence:** CC0 1.0 Universal, in `LICENSE`. General Legal asks that its
  credit footnote stays on adapted documents; `LegalLayout.jsx` carries it.
- The files are copied unchanged. Do not edit or reformat them; `<mark>` tags
  are the fields the template expects to be filled in.

| Template              | Used by                                                                   |
| --------------------- | ------------------------------------------------------------------------- |
| `terms-of-use`        | `src/components/legal/TermsOfService.jsx` (Option A, JAMS arbitration)    |
| `privacy-policy-us`   | `src/components/legal/PrivacyPolicy.jsx`                                  |
| `privacy-policy-gdpr` | Not used yet. The switch if kits or guides are sold to EEA or UK buyers   |
| `cookie-notice`       | Not used yet. Needed if any non-essential cookie is confirmed on the site |

The library has no refund template. `src/components/legal/RefundPolicy.jsx` is
drafted from the refund lines the site already shows.
