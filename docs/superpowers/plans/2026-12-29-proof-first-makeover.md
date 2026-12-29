# Proof-first Makeover Implementation Plan

**Goal:** Rebuild the look of all 16 pages around evidence, per the approved spec.
**Architecture:** Vite multi-page build with Handlebars partials, unchanged. New SCSS replaces the old template CSS; diagrams are SVG partials.
**Tech Stack:** Vite 6, vite-plugin-handlebars, Sass, vanilla JS.
**Spec:** `docs/superpowers/specs/2026-12-29-proof-first-makeover-design.md`

## Global Constraints

- Page file names, `#skills`, `#certifications`, `#footer`, form field ids and both API URLs stay the same.
- Every number shown must appear on the Resume page (or be a stated sum of such numbers).
- No third-party requests at load, except the visitor API and Mermaid on pages that use it.

## Review Focus

- Visitor API down or slow: the counter stays hidden; no "0 visitors".
- 320 to 390px screens and long URLs or code: nothing clipped, no sideways page scroll.
- Links to `resume.html#skills` must land on Skills, not at the top of the page.
- Keyboard and touch use of the menu, including Escape and `aria-expanded`.
- Dark mode text contrast, including diagrams and the results band.

## Tasks

- [x] **1. Foundation:** font, optimized images, `src/styles/{_tokens,_base,_chrome,_home,_article,_resume}.scss`, shared head, header and footer. Check: build passes, menu works by keyboard and touch.
- [x] **2. Diagrams:** `diagram-*.hbs` partials for this site, CRUD, S3 security, employee management, and two migrations. Check: readable at 340px wide, light and dark.
- [x] **3. Homepage and `build-timeline.hbs`.** Check: every figure matches the Resume page.
- [x] **4. Resume page.** Check: every original bullet, skill, certification and award is still present.
- [x] **5. Article pages:** drop hidden template filler and the repeated link list; use the shared timeline and diagrams. Check: visible article text unchanged.
- [x] **6. Verify all 16 pages** at 1440, 768, 390 and 320px in both themes: overflow, contrast, broken links and images, counter success and failure, contact form with a mocked API. Update README and `.github/copilot.md`.
