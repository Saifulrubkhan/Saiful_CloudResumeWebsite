## ☁️ Cloud Resume Challenge - Saiful Rub

A production-style AWS cloud project built to demonstrate real-world DevOps, cloud architecture, and serverless engineering skills.

[Live Site](https://khansaiful.com) • [LinkedIn](https://www.linkedin.com/in/saiful-rub-29810426b/) • [Challenge](https://cloudresumechallenge.dev/docs/the-challenge/aws/)

> This repository contains the source code, architecture notes, and deployment journey for my implementation of the AWS Cloud Resume Challenge.

---

## Overview

The goal of this project is to design, secure, and deploy a personal website on AWS while documenting each phase of the build. It combines static web hosting, serverless APIs, automation, and cloud best practices into a modern resume project that reflects real production workflows.

### Included in this project

- Static website hosted on AWS
- Secure HTTPS delivery through CloudFront
- Serverless visitor counter with API integration
- CI/CD automation for continuous deployment
- Infrastructure managed with code-first principles (Terraform migration in progress)
- Cloud architecture documentation and operational practices

### Website knowledge base

The public website knowledge base is stored at [`public/data/knowledge-base.json`](public/data/knowledge-base.json). It contains concise, factual information about the profile, skills, certifications, experience, projects, FAQs, and assistant response rules.

It can support a free browser-based FAQ assistant immediately, or be read by a future API Gateway and Lambda function before sending a question to a low-cost AI provider. Keep the knowledge base limited to public portfolio information and never add credentials, private contact data, or secrets.

---

## Architecture

![Cloud Resume architecture](public/images/Cloud_Resume.png)

### Build and publish path

```mermaid
flowchart TD
  srcHtml["src/pages/*.html"] --> vite[Vite build]
  srcJs["src/js/site.js + modules"] --> vite
  srcScss["src/styles/*.scss"] --> vite
  srcPartials["src/partials/*.hbs"] --> vite
  vite --> dist["dist/ HTML + hashed CSS/JS"]
  dist --> s3cf[S3 + CloudFront]
  s3cf --> live["https://khansaiful.com"]
```

### Core AWS services used

- Amazon S3 — Static website hosting
- Amazon CloudFront — Global content delivery and HTTPS
- AWS Certificate Manager — TLS certificate management
- Amazon Route 53 — DNS configuration
- AWS Lambda — Serverless backend logic
- Amazon DynamoDB — Visitor counter storage
- Amazon API Gateway — HTTP API layer
- GitHub — Source control and CI/CD automation

---

## Build phases

This project is documented through a phased implementation, with each step reflecting a key cloud engineering milestone.

### Phase 1 — Development Environment
- Set up a structured local development workflow
- Organized project files and version control
- Established a clean Git-based delivery process

### Phase 2 — Static Website Hosting
- Built the personal resume website
- Deployed the site to Amazon S3
- Configured secure bucket access policies

### Phase 3 — Domain and DNS
- Registered and configured custom domain routing
- Integrated Amazon Route 53 with the site
- Connected DNS records to CloudFront

### Phase 4 — HTTPS and Security
- Enabled CloudFront distribution
- Secured the site with ACM certificates
- Configured Origin Access Control (OAC)

### Phase 5 — CI/CD Automation
- Connected the GitHub repository to deployment workflows
- Set up automated publishing for updates
- Improved delivery speed and consistency

### Phase 6 — Cost Monitoring
- Implemented AWS Budgets
- Added cost anomaly awareness and alerts
- Applied basic FinOps practices

### Phase 7 — Serverless Visitor Counter
- Implemented tracking with:
  - AWS Lambda (Python)
  - Amazon DynamoDB
  - Amazon API Gateway
- Integrated frontend JavaScript to display the live count

### Phase 8 — Infrastructure as Code (in progress)
- Planning and documenting the Terraform migration for existing AWS resources
- Current infra is still operated via AWS console, CLI deploy scripts, and GitHub Actions
- Next: check `.tf` into a dedicated IaC repo and manage visitor/contact APIs + hosting as code

### Phase 9 — Serverless Contact Form
- Dedicated API repo: [cloud-resume-api](https://github.com/Saifulrubkhan/cloud-resume-api)
- API Gateway HTTP API + Lambda + DynamoDB (optional SES)
- Visitor count in the header, footer and homepage through `src/js/visitor-counter.js`: one `?increment=1` request per tab session, then a read-only request every 30 seconds while the page is on screen
- Footer form wired through `src/js/contact-form.js`

---

## Local development

### Prerequisites

- Node.js 20 or newer
- npm
- AWS CLI v2 for local deployment
- An authenticated AWS CLI profile with access to the target S3 bucket and CloudFront distribution

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # production files → dist/
npm run preview  # serve dist/
```

The development server also supports the generated page paths, for example `/Project.html` and `/aws_serverless_crud.html`.

**Deploy** via GitHub Actions on push to `main` (OIDC → S3 → CloudFront), or locally after configuring the AWS CLI:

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

Pipeline steps:

1. `npm ci`
2. `npm run build`
3. `aws s3 sync dist/ s3://YOUR_BUCKET --delete`
4. CloudFront invalidation

Shared header, nav, and footer live in `src/partials/`. Page content lives in `src/pages/`. Styles live in `src/styles/`: colours and fonts in `_tokens.scss`, shared elements in `_base.scss`, header and footer in `_chrome.scss`, then one file each for the homepage, articles and resume. Architecture diagrams are SVG partials (`src/partials/diagram-*.hbs`) that follow light and dark mode. Motion lives in `src/js/motion.js` and `_motion.scss`: each diagram's `data-flow` attribute lists the routes its packets travel, a `.story` block pins one picture while its text scrolls past, content on every page rises into place as it is reached, and visitors who ask for reduced motion get the still page.

### Useful checks

```bash
npm run build
git diff --check
```

`npm run build` validates the multi-page Vite output. `git diff --check` catches trailing whitespace and malformed patch formatting before a commit.

---

## Deployment workflow

```mermaid
flowchart TD
  dev[Developer updates website code] --> push[Push to GitHub]
  push --> gha["GitHub Actions: npm ci && npm run build"]
  gha --> s3[Sync dist/ to Amazon S3]
  s3 --> cf[CloudFront invalidation]
  cf --> live[Site served globally at khansaiful.com]
```

---

## Branching strategy

```mermaid
flowchart LR
  main[main — production site] --- project[Project/blog — notes]
  main --- feature[feature/* — active work]
```

This approach keeps the workflow simple, scalable, and aligned with common team practices.

---

## Project repositories

- Frontend Website: [Saiful_CloudResumeWebsite](https://github.com/Saifulrubkhan/Saiful_CloudResumeWebsite)
- Visitor Counter Backend: [Cloud-Resume-Backend](https://github.com/Saifulrubkhan/Cloud-Resume-Backend)
- Contact Form API: [cloud-resume-api](https://github.com/Saifulrubkhan/cloud-resume-api)

---

## Why this project matters

This project demonstrates hands-on experience in:

- Cloud architecture design
- Secure web delivery on AWS
- Serverless application development
- API integration and data flow
- DevOps workflows and automation
- Infrastructure as Code concepts

It strengthens my background in DevOps and supports my transition into cloud engineering and cloud architecture roles.

---

## About me

### Saiful Rub
Senior Site Reliability Engineer | AWS | Generative AI | System Design

Location: Edmonton, Canada

### Certifications
- AWS Certified AI Practitioner
- KCNA
- CCNA

### Currently studying
- AWS Certified Solutions Architect – Associate
- CKA

### Connect
- [LinkedIn](https://www.linkedin.com/in/saiful-rub-29810426b/)
- [Website](https://khansaiful.com)
