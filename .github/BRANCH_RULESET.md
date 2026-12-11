# Main branch ruleset

Create an active branch ruleset for `main` in the repository's **Settings →
Rules → Rulesets**:

- Require a pull request before merging.
- Require **0** approvals so the solo maintainer can merge their own PRs.
- Require the `CI / Validate` status check.
- Require the SonarCloud status check only after automatic analysis has
  reported it on a pull request and it is available in the ruleset editor.
- Require branches to be up to date before merging.
- Block force pushes and branch deletion.
- Do not add bypass actors.

GitHub only offers status checks for selection after they have run at least
once. Wait for SonarCloud automatic analysis to report on a pull request before
making its check required. Do not configure a CI-based SonarCloud scan for this
project while automatic analysis is enabled.

## SonarCloud repository settings

The `akshaysidral_shopnest` project is connected to GitHub and uses automatic
analysis. No `SONAR_ORGANIZATION` repository variable or `SONAR_TOKEN` secret
is needed. Keep the GitHub App installation authorized for this repository.
Analysis is configured to cover source code as it is added to the project.
Quality-gate results are reported by SonarCloud on analyzed pull requests.

## Pull request flow

Use `main` as the default branch. Push the initial repository contents to
`main` once to establish the default branch, then create feature branches and
merge subsequent changes only through pull requests after both checks pass.
