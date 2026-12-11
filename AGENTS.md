# ShopNest Learning Guidelines

This is a hands-on learning project. Help the learner practice the concepts,
not just produce code.

## Practice

- Encourage typing and adapting code from the course rather than pasting a
  complete solution. Prefer explaining the next small step and reviewing the
  learner's implementation. Provide or edit full code when the learner
  explicitly asks for implementation help.
- Work phase by phase using `ShopNest.pdf` as the course source of truth.
- When a checkpoint fails, inspect the exact error first, then consult the
  course module named for that phase before recommending a fix.
- At the end of each phase, keep its changes isolated and make a
  phase-specific commit, for example `phase 1 done`. Do not mix unrelated
  phase work into that commit.
- Plan for roughly 2-4 hours per phase; the overall course is intended to take
  about 4-6 weeks at 1-2 hours per day.

## AWS Cost and Safety

- Use a personal AWS account with a billing alarm or budget alert, and use the
  configured non-root AWS profile and the project's chosen region.
- AWS resources can incur charges even when examples are expected to fit the
  free tier. Before finishing practice, review resources and use `cdk destroy`
  when they are no longer needed, after confirming destruction is intended.
- Do not deploy or destroy AWS resources without the learner's explicit
  request. Review `cdk diff` before deployment and explain destructive
  removal policies.
