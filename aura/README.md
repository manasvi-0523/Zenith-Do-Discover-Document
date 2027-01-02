# AURA

A standalone, single-user personal intelligence engine. AURA chooses one feasible next action from your goals and tasks using your available time, energy, deadlines, dependencies, obstacles, existing commitments and approved preferences. Its web dashboard and `/api/v1` run from the same process.

## Start

Requires Node.js 24.14 or newer in the 24.x series. There are no runtime npm dependencies.

```sh
cd aura
npm ci
export AURA_TOKEN="$(node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))")"
npm start
```

On PowerShell, replace the `export` line with:

```powershell
$env:AURA_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173) and enter the generated token. Run `printf '%s\n' "$AURA_TOKEN"` in the same shell when you need to copy it, or use `$env:AURA_TOKEN` in PowerShell. Keep the token private. Use the same token after restarting if you want existing clients to stay authorized.

| Variable | Purpose |
| --- | --- |
| `AURA_TOKEN` | Required bearer token for the one workspace. Use a generated secret. |
| `AURA_PORT` | Local port, default `4173`. |
| `AURA_DB` | SQLite path, default `data/aura.sqlite` relative to the working directory. |
| `OPENROUTER_API_KEY` | Optional server-side key for drafting. |
| `AURA_MODEL_IDS` | Optional comma-separated list of up to three configured OpenRouter model IDs ending in `:free`, in fallback order. |

## Try it

1. Add a goal such as **Prepare a demo**. Add a 10-minute low-energy task whose next step is **Outline the opening slide**.
2. Set availability to 30 minutes at medium energy. Add a confirmed commitment that starts at least 15 minutes ahead. The dashboard shows the next commitment and a feasible action.
3. Select **Review session**. Review the proposed action and select **Approve** to start it. Enter **Add the example** as a checkpoint and pause. AURA can recommend that checkpoint when it still fits your context.
4. Open **Suggest a memory**, review a 5-minute focus limit and approve it. The 10-minute task stops fitting. Edit or remove the preference to see the recommendation change.
5. A finished session is recorded in history. Use **Mark complete** separately when you have completed the task.

The optional **Draft a task with AI** screen sends only the explicitly acknowledged synthetic intention. The model returns a draft you can review. Approval creates the task. A provider failure leaves the manual workflow available. Consult the [OpenRouter free model catalog](https://openrouter.ai/collections/free-models/) for current IDs.

## Run in a development environment

Start one process with a persistent, owner-only directory for `AURA_DB`. Set secrets through the runtime. The service binds to loopback. For an authorized remote dev host, bind a local SSH tunnel to the service and open that local endpoint.

```sh
ssh -N -L 4173:127.0.0.1:4173 dev-host
```

Stop the process before copying the database for a backup. Restore to a separate path first and start AURA against it to verify the backup. The SQLite file contains private records in plaintext and relies on filesystem access controls. Keep the service behind local access or a private tunnel. A shared production deployment would require real identity, per-user isolation, transport security and data lifecycle controls.

## Validate

```sh
npm run check
npm test
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test/browser_smoke.py
```

Playwright is an optional test dependency. Set `AURA_CHROMIUM` to a compatible Chromium executable to use an existing installation. See the [API contract](API.md), [architecture decision](../docs/adr/aura-independent-engine.md), and [verification record](../docs/testing/aura-independent-engine.md).
