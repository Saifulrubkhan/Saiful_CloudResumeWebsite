# Proof-first makeover: design

Status: approved by Saiful on 2026-12-29 ("Build proof-first design").

## Intent

Hiring managers and recruiters should see the strongest evidence of senior
work within a few seconds of landing: real results, real architecture, real
screenshots. The previous homepage led with "10+ challenge builds" while the
$700K and $1.2M yearly savings were only on the Resume page.

## Goals

- Homepage: name, role, one sentence and portrait; a results strip; three Wood
  Mackenzie case studies (problem, what I did, result); a still project grid
  with matching diagrams; this site's own architecture and build timeline.
- Resume: full-width experience timeline with certifications, awards and
  skills alongside.
- One visual system on all 16 pages: white, navy, one accent, one typeface, a
  simpler menu, a matching dark mode.
- No clipped content on phones, smaller images, and no "0 visitors" when the
  counter cannot load.

## Non-goals

- No change to page addresses, the contact form API, the visitor API or AWS.
- No rewriting of the articles or resume bullets. New homepage text only
  restates facts already on the Resume page.

## Approaches considered

1. **Proof-first (chosen).** Most convincing for senior roles; less visual drama.
2. **Photo-led.** More striking at first glance; slower and easier to mistake
   for a template.

## Visual system

- Palette from the portrait (navy suit, white shirt, burgundy tie):
  paper `#ffffff`, surface `#f3f6fa`, line `#d5dde7`, muted `#4a5b71`,
  navy `#0b1f3a`, burgundy `#8c1d3f`. Dark mode inverts onto deep navy and
  lifts the accent to `#f29ab3`.
- Schibsted Grotesk, self-hosted, for everything except code.
- The memorable element is the set of before/after migration diagrams. The rest
  stays quiet: no stock photos, no moving carousels, no scroll effects.

## Builder's calls

- The old template stylesheets are replaced, not patched, because three layers
  of overrides are what made the pages inconsistent.
- Diagrams are inline SVG partials so they follow light and dark mode.
- Skills are plain text lists; about 45 third-party logo downloads go away.
