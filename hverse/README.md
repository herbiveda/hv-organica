# HVerse

HVerse is the independent editorial section of Herbiveda.

## Structure

- `index.html` — editorial home
- `consciousness/`, `spirituality/`, `yoga/`, `ayurveda/`, `science/`, `news/`, `discoveries/` — topic landing pages
- `who-are-we-beyond-the-mind-and-body/` — first sample essay
- `ashwagandha-benefits-side-effects-questions/` — Ayurveda article on public questions, evidence and safety

Shared HVerse styling and topic filtering live in `/assets/css/hverse.css` and `/assets/js/hverse.js`.

The `feature/hverse` branch is intended for review. The HVerse Preview GitHub Actions workflow attempts an isolated Cloudflare Worker Preview when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are configured as repository secrets. It does not change the production route.
