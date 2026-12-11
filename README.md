# ShopNest

ShopNest is a real-time online store built with Next.js, NestJS, and AWS. This
repository is the working monorepo for building the application phase by phase.

## 1. What You Will Build

ShopNest lets shoppers browse and search products, sign up, manage a cart, check
out, review orders, and follow order status changes live. Administrators manage
products and their images.

| Area | What it includes |
| --- | --- |
| Storefront | Home page, searchable and filterable product list, product details, and SEO pages |
| Shopper account | Cognito sign-up and login, cart, checkout, order history, and live tracking |
| Administration | Product management and image uploads |
| Backend | NestJS API, DynamoDB persistence, order events, and email notifications |
| Platform | AWS CDK infrastructure, observability, tests, CI/CD, and deployment |

| Layer | Technology |
| --- | --- |
| Front end | Next.js App Router, React, TypeScript, and Tailwind CSS |
| API | NestJS on Node.js and Lambda behind API Gateway HTTP API |
| Authentication | Amazon Cognito with OAuth 2.0 authorization code flow and PKCE |
| Data and files | DynamoDB and S3, with CloudFront for image delivery |
| Events | EventBridge or SQS, Lambda consumers, and SES email |
| Real-time updates | Server-Sent Events through a Next.js Route Handler |
| Infrastructure | AWS CDK in TypeScript |
| Testing and observability | Vitest, Playwright, CDK assertions, CloudWatch, and Lambda Powertools |

## 2. Architecture at a Glance

The browser talks to the Next.js application. Next.js acts as the backend for
frontend (BFF): it keeps the user's access token in an HttpOnly cookie and calls
the NestJS API, so frontend JavaScript does not handle that token directly.

```mermaid
flowchart LR
    Browser[Browser] <--> Next[Next.js App Router and BFF]
    Next -->|Access token| Gateway[API Gateway HTTP API]
    Gateway --> Api[NestJS API on Lambda]
    Api --> Data[(DynamoDB)]
    Api -->|Order events| Events[EventBridge or SQS]
    Events --> Worker[Order processor Lambda]
    Worker --> Mail[Amazon SES]
    Browser -->|Signed image upload| S3[(Amazon S3)]
    S3 --> CDN[Amazon CloudFront]
    CDN --> Browser
```

In the diagram, the signed upload is issued by the application before the
browser sends an image to S3. Order events are processed asynchronously, while
the storefront receives live order updates through Server-Sent Events.

## 3. How to Use This Guide

Work through the phases in order. Each phase defines:

1. **Goal** — what should exist when the phase is complete.
2. **Concepts** — the Next.js and AWS ideas being practiced.
3. **Steps** — an ordered set of implementation tasks.
4. **Checkpoint** — a way to verify the result before continuing.

Write and adapt the code as you work through the examples. Commit at the end of
each phase so you can review or roll back changes. If a checkpoint fails,
diagnose the error before moving forward.

Plan roughly two to four hours per phase. Use an AWS account with a monthly
budget alert, and remove temporary resources when they are no longer needed.

## 4. Repository Layout

The target layout separates deployable applications, the API, shared code, and
infrastructure:

```text
shopnest/
├── apps/
│   └── web/          # Next.js storefront and BFF
├── services/
│   └── api/          # NestJS API (TypeScript)
├── packages/
│   └── shared/       # Shared schemas and types
├── infra/            # AWS CDK application
└── package.json      # npm workspaces and root scripts
```

The Next.js server is the browser-facing backend for frontend. Server
Components, Server Actions, and Route Handlers call the API so that auth tokens
stay out of browser-side JavaScript.

## Phase 0: Environment setup

### Prerequisites

- Node.js 20.9 or newer and npm
- Git
- AWS CLI v2
- VS Code

### Run the web app locally

From the repository root:

```sh
npm install
npm run dev
```

Open <http://localhost:3000> to verify the Next.js starter app is running.
`npm run build`, `npm run lint`, and `npm test` run the corresponding scripts
across configured npm workspaces when present.

## CI, SonarCloud, and pull requests

GitHub Actions runs workspace lint, build, and test scripts and synthesizes the
CDK app when `infra/cdk.json` exists. SonarCloud analyzes the web, backend, and
infrastructure TypeScript and waits for the quality gate.

Before requiring the SonarCloud check in the `main` branch ruleset, create the
SonarCloud project and set the `SONAR_ORGANIZATION` repository variable and
`SONAR_TOKEN` repository secret. See
[.github/BRANCH_RULESET.md](./.github/BRANCH_RULESET.md) for the branch ruleset
and pull request setup.

### AWS account setup

Use an IAM Identity Center user rather than the AWS root user. Configure and
verify an AWS CLI profile:

```sh
aws configure sso
aws sso login
aws sts get-caller-identity
```

Before creating AWS resources, set a monthly budget alert in AWS Budgets. Choose
one AWS region for the project and use it consistently. After confirming the
profile, budget, account, and region, bootstrap CDK once with:

```sh
npx cdk bootstrap aws://<ACCOUNT_ID>/<REGION>
```

CDK bootstrap changes the selected AWS account, so it is intentionally not run
as part of local setup.
