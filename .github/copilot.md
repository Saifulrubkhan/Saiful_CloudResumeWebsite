# Copilot Instructions – Cloud Resume Website

## Project Context

**Purpose**: Demonstrate AWS cloud skills through a serverless resume website (Cloud Resume Challenge).  
**Live**: https://khansaiful.com  
**Architecture**: Vite static build → S3 → CloudFront → Route 53; Lambda/API Gateway/DynamoDB in sibling repos.  
**Theme**: Custom SCSS (white, navy, burgundy; Schibsted Grotesk) with shared Handlebars partials and vanilla JS (no jQuery).

## Source layout

| Path | Role |
|------|------|
| `src/pages/*.html` | Page bodies + `{{> partial}}` includes |
| `src/partials/` | Shared `head`, `header`, `footer`, `build-steps`, `build-timeline`, `diagram-*` (inline SVG) |
| `src/js/` | Menus, theme, visitor counter, contact form, Mermaid |
| `src/styles/` | `main.scss` loads `_tokens`, `_base`, `_chrome`, `_home`, `_article`, `_resume` |
| `public/` | Static assets (`images/`, webfonts, Font Awesome, documents) |
| `dist/` | **Deploy this folder to S3** (`npm run build`) |

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Conventions

- Edit shared chrome only in `src/partials/` — never paste nav/footer into pages.
- Use the colour tokens in `src/styles/_tokens.scss` so light and dark mode both work.
- Do not reintroduce jQuery or Dropotron; nav is `src/js/main.js`.
- CloudFront page: `aws-cloudfront.html`. Results on the homepage must match `resume.html`.
- Mark the current page in shared links with `{{{current "page.html"}}}` (helper in `vite.config.js`).
- Domain in docs/content: `khansaiful.com`.
- CI/CD: GitHub Actions OIDC (`.github/workflows/deploy.yml`).

## Adding a page

1. Add `src/pages/your-page.html` with `{{> head}}`, `{{> header}}`, content, `{{> footer}}`.
2. Link it from `src/partials/header.hbs`.
3. `npm run build` and confirm `dist/your-page.html`.
