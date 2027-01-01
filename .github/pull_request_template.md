## Summary

Describe what changed and why. Link the relevant issue or product requirement.

## Baseline and dependencies

- Base branch / stacked PR:
- Exact source commit:
- Known migration or compatibility risks:

## Verification

- [ ] npm run security:scan
- [ ] npm test
- [ ] npm run typecheck
- [ ] npx expo install --check
- [ ] Expo Doctor / native configuration check
- [ ] npm run export:android
- [ ] npm audit reviewed (report remaining findings)
- [ ] Android device testing completed, or explicitly NOT VERIFIED

## Privacy and release impact

- [ ] No keys, private emails, real user records, local databases or signing materials included
- [ ] Screenshots and fixtures contain synthetic data only
- [ ] New media has provenance and publication rights
- [ ] No unapproved hosted data/policy changes or paid services
- [ ] AURA permission boundaries and approvals preserved

## Evidence and rollback

Include CI run URL, tested workflows, remaining blockers and a rollback or migration plan. A successful JavaScript export is not an installable APK and must not be described as one.
