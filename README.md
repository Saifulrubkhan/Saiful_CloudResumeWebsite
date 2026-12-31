# ☁️ A resume that runs on AWS

**Most resumes say "experienced with AWS". This one is served by it.** Every visit goes through CloudFront, and the visitor number at the top of the page comes from a Lambda function and a DynamoDB table I built.

### [See it live at khansaiful.com →](https://khansaiful.com)

[![Deploy to S3](https://github.com/Saifulrubkhan/Saiful_CloudResumeWebsite/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Saifulrubkhan/Saiful_CloudResumeWebsite/actions/workflows/deploy.yml)

<a href="https://khansaiful.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
    <img src="docs/images/home-light.webp" alt="Homepage of khansaiful.com: Saiful Rub, DevOps Engineer and AWS Solutions Architect, open to work" width="100%">
  </picture>
</a>

I'm **Saiful Rub**, a DevOps Engineer and AWS Solutions Architect in Edmonton, Canada, and I'm **open to work**. This is my take on the [AWS Cloud Resume Challenge](https://cloudresumechallenge.dev/docs/the-challenge/aws/), taken from a static page to a small production system, with every step written down.

## Try it in 60 seconds

1. **Watch the number.** The visit count next to my name is live. Open the site in a private window and it goes up by one.
2. **Scroll the homepage.** Each project's diagram stays in view while its story scrolls past, and requests travel along the arrows.
3. **Follow a blocked request.** In the [S3 Security Challenge](https://khansaiful.com/s3_security_challenge.html), watch public access get refused while the least-privilege role gets through.
4. **Press the moon.** Dark mode opens as a circle from the button.

![Scrolling through the projects on the homepage while requests move through each architecture diagram](docs/images/scroll-demo.gif)

## What happens when you visit

```mermaid
flowchart LR
  you(["You"]) --> cf["CloudFront<br/>HTTPS"] --> s3[("Private<br/>S3 bucket")]
  you -->|count this visit| api1["API Gateway"] --> visits["Lambda<br/>visitor counter"] --> db1[("DynamoDB<br/>visit count")]
  you -->|send a message| api2["API Gateway"] --> contact["Lambda<br/>contact form"] --> db2[("DynamoDB<br/>messages")]
```

And when I change something, one merge publishes it:

```mermaid
flowchart LR
  merge["Merge to main"] --> gha["GitHub Actions<br/>install, build"]
  gha -->|short-lived AWS role| sync["Sync to S3"]
  sync --> inv["Refresh CloudFront"] --> live(["khansaiful.com"])
```

## Decisions I'd defend in an interview

| Decision | Why |
|---|---|
| **No AWS keys stored in GitHub** | GitHub Actions takes a short-lived role through OIDC, so there is no long-lived key to leak. |
| **The S3 bucket is private** | Origin Access Control lets only CloudFront read it, so nobody can go around it to the files. |
| **The database does the counting** | DynamoDB adds one in a single atomic update. Two visitors at the same moment are both counted. |
| **No number is better than a wrong one** | If the counter API fails, the site hides the count instead of showing zero. |
| **No front-end framework** | Plain HTML, Sass and JavaScript, built with Vite. The homepage's own CSS and JavaScript come to about 12 KB compressed. |
| **Motion is optional** | Visitors who ask their device for reduced motion get the complete page, without animation. |

## How it was built

Each step has a guide with the commands, screenshots and reasoning.

| | Step | Built with | Status |
|---|---|---|---|
| 1 | [Development workflow](https://khansaiful.com/vscode.html) | VS Code, Git | ✅ Done |
| 2 | [Static hosting](https://khansaiful.com/awss3Hosting.html) | Amazon S3 | ✅ Done |
| 3 | [Domain and DNS](https://khansaiful.com/aws_route53.html) | Route 53 | ✅ Done |
| 4 | [HTTPS everywhere](https://khansaiful.com/aws-cloudfront.html) | CloudFront, ACM, OAC | ✅ Done |
| 5 | [Automatic deployment](https://khansaiful.com/github.html) | GitHub Actions, OIDC | ✅ Done |
| 6 | [Cost control](https://khansaiful.com/cost_optimization.html) | AWS Budgets, email alerts | ✅ Done |
| 7 | [Visitor counter](https://khansaiful.com/visitor_counter.html) | API Gateway, Lambda (Python), DynamoDB | ✅ Done |
| 8 | [Infrastructure as code](https://khansaiful.com/terraform.html) | Terraform | 🚧 In progress |
| 9 | [Contact form](https://khansaiful.com/contact_form.html) | API Gateway, Lambda, DynamoDB | ✅ Done |

**Next up:** the hosting and both APIs were built with the AWS console and deploy scripts. I'm bringing them under Terraform.

## Run it yourself

You need Node.js 20 or newer.

```bash
git clone https://github.com/Saifulrubkhan/Saiful_CloudResumeWebsite.git
cd Saiful_CloudResumeWebsite
npm install
npm run dev
```

Then open http://localhost:5173. The visitor count stays hidden there, because the API only answers khansaiful.com.

<details>
<summary><b>Deploying to your own AWS account</b></summary>

Pushing to `main` deploys through GitHub Actions. To deploy from your own computer you need PowerShell, AWS CLI v2, and a signed-in AWS profile with access to the S3 bucket and CloudFront distribution:

```powershell
$env:S3_BUCKET = "your-static-site-bucket"
$env:CLOUDFRONT_DISTRIBUTION_ID = "E1234567890EXAMPLE"
npm run deploy
```

These are dummy values. Replace them with your own bucket name and CloudFront distribution ID. They are resource identifiers, not credentials, but keep AWS credentials in your local AWS profile or GitHub Actions OIDC secrets rather than in this repository.

Before a local deployment, verify the active AWS identity and build the site:

```powershell
aws sts get-caller-identity
npm run build
```

The deploy script runs the build again, syncs `dist/` with `--delete`, and creates a CloudFront invalidation. Review the bucket and distribution variables carefully before running it against production.
</details>

<details>
<summary><b>How the code is organized</b></summary>

Shared header, nav, and footer live in `src/partials/`. Page content lives in `src/pages/`. Styles live in `src/styles/`: colours and fonts in `_tokens.scss`, shared elements in `_base.scss`, header and footer in `_chrome.scss`, then one file each for the homepage, articles and resume. Architecture diagrams are SVG partials (`src/partials/diagram-*.hbs`) that follow light and dark mode. Motion lives in `src/js/motion.js` and `_motion.scss`: each diagram's `data-flow` attribute lists the routes its packets travel, a `.story` block pins one picture while its text scrolls past, content on every page rises into place as it is reached, and visitors who ask for reduced motion get the still page.

The visitor count lives in `src/js/visitor-counter.js`: one `?increment=1` request for each page opened in a tab (a refresh adds nothing), then a read-only request every 30 seconds while the page is on screen. Standalone pages in `public/`, such as the LinkedIn Year Card, use `public/count-page.js` with the same rule. The contact form is in `src/js/contact-form.js`.

`main` is the live site. Work happens on `feature/*` branches and is published by merging.

**Before a commit:**

```bash
npm run build
git diff --check
```

`npm run build` validates the multi-page Vite output. `git diff --check` catches trailing whitespace and malformed patch formatting before a commit.

**Knowledge base:** [`public/data/knowledge-base.json`](public/data/knowledge-base.json) holds public facts about my skills, experience and projects, ready for a future FAQ assistant. It is published with the site, so it must never contain credentials, private contact data or secrets.
</details>

## Let's talk

I'm looking for DevOps and AWS architecture roles. If you're hiring, or you're building your own cloud resume and got stuck, say hello.

**[Send me a message](https://khansaiful.com/#footer)** · **[LinkedIn](https://www.linkedin.com/in/saiful-rub-29810426b/)** · **[Resume](https://khansaiful.com/resume.html)**

**Certified:** AWS Cloud Practitioner, AWS AI Practitioner, KCNA, CCNA<br>
**Studying for:** AWS Solutions Architect – Associate and Professional, CKA
