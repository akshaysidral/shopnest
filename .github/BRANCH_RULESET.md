# Main branch ruleset

Create an active branch ruleset for `main` in the repository's **Settings →
Rules → Rulesets**:

- Require a pull request before merging.
- Require **0** approvals so the solo maintainer can merge their own PRs.
- Require these status checks:
  - `CI / Validate`
  - `SonarCloud / Analyze`
- Require branches to be up to date before merging.
- Block force pushes and branch deletion.
- Do not add bypass actors.

GitHub only offers status checks for selection after they have run at least
once. Configure the repository's `SONAR_ORGANIZATION` variable and
`SONAR_TOKEN` secret first, then open a test PR and select the checks above.
Do not make either check required until it is visible in the ruleset editor.

## SonarCloud repository settings

Create/import the `akshaysidral_shopnest` project in SonarCloud, then add:

- Repository variable `SONAR_ORGANIZATION`: the SonarCloud organization key.
- Repository secret `SONAR_TOKEN`: a SonarCloud token permitted to analyze the
  project.

The analysis includes the Next.js app and scans Node/NestJS and CDK TypeScript
under `services`, `packages`, and `infra` as those source files are added.
Quality-gate failures block the SonarCloud check.

## Pull request flow

Use `main` as the default branch. Push the initial repository contents to
`main` once to establish the default branch, then create feature branches and
merge subsequent changes only through pull requests after both checks pass.
