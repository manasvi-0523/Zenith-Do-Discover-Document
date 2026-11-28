# AURA standalone verification

Executed 2026-11-28 in the isolated development runner. Node.js v24.22.3, npm 11.19.1, Python 3.12.14. Tests exercised synthetic records and disposable data stores.

| Status | Verification | Observed result |
| --- | --- | --- |
| PASS | `npm ci --ignore-scripts --no-audit --no-fund` | Exit 0. No runtime dependencies to install. |
| PASS | `npm run check` | Exit 0. Node syntax checked every server module and the browser module. |
| PASS | `npm test` | 16 passed, 0 failed, 0 skipped. Exercised authenticated HTTP, ranking and hard constraints, dependency cycles, explicit approvals and retries, expiry, persistence across SQLite reopen, malformed input, provider fallback and stale async drafts. |
| PASS | `AURA_CHROMIUM=/tmp/chromium python3 test/browser_smoke.py` | Exit 0. Started the actual app and used Chromium at 1280×900 and 390×844. Verified goal/task and commitment creation, approval, checkpoint/resume, memory rejection and approval, lock, and persisted records in a new browser context. No page errors or mobile horizontal overflow. |
| BLOCKED | Live OpenRouter inference | The development runtime had no OpenRouter key. Adapter tests supplied fixture HTTP responses for quota exhaustion, valid and invalid output, and disabled mode. |
| NOT RUN | Hosted deployment, multiuser isolation, actual notification delivery, recommendation usefulness pilot | No public or shared deployment was performed. The application serves one local workspace and provides its recommendation in the dashboard and API. |

The system Chromium launcher on this runner lacked its browser binary and the Playwright CDN returned 403. Browser verification used a temporary Chromium executable from the npm registry. The application and repository do not depend on that package.

The HTTP/API tests import the same server components used by the entry point. The browser test starts `src/server.js` with a generated token and temporary SQLite file. Run the commands from `aura/`.
