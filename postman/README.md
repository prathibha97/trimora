# Trimora API testing toolkit

33 requests for the **planned** API, generated from `docs/api-contract.md` and ADR 0003/0006. No server behavior is claimed. The scaffold's 501 responses should fail the response assertions until endpoints are implemented.

## Import into Postman

1. Import `exports/Trimora.postman_collection.json` and `exports/Trimora-Local.postman_environment.json`.
2. Select **Trimora Local**. Direct guest testing defaults to `http://127.0.0.1:8080`. Set `web_origin` to the exact trusted frontend origin.
3. Set `image_path` to your local sample image (or select File in the request Body). In Runner, ensure Postman can read that file from its working directory. Choose the same file for all replay/conflict requests; multipart boundaries are set by Postman, not a manual Content-Type header.
4. Run **01 - Service checks** after implementing P01.
5. Run **02 - Guest job creation** as one folder in Runner. The session token and job ID chain through transient `pm.variables` during that run.

For individual **Send** requests, set environment `use_vault` to `true` and allow this collection access to your local Postman Vault. Session/create/CSRF responses then store values under `trimora_guest_token`, `trimora_guest_job_id`, `trimora_account_job_id`, and `trimora_csrf_token`; the collection pre-request script loads them. Do not share or export populated credentials, cookies, OAuth codes/state, or request history. Vault scripts require compatible Postman desktop support and permission; CLI runs should leave use_vault=false and chain requests within one execution. Vault state can be replaced by later scenario sessions, so rerun folder 02 before returning to its lifecycle tests.

`guest_job_id` and `account_job_id` can also be set manually for known test jobs; Vault values override them when use_vault=true. `expired_job_id` is a separate fixture you supply. Transient Runner values disappear after the run; they are not silently persisted to the environment.

## Choose scenarios, not Run All

| Folder | How to use |
| --- | --- |
| 01 | Health/readiness/capabilities; no credentials |
| 02 | Session + upload together; creates one guest job |
| 03 | Individual lifecycle requests; poll until completed before download; cancel/delete deliberately |
| 04 | Run this isolated folder together with one identical file; checks replay and changed-settings conflict |
| 05 | Missing/malformed credentials; different-owner read/delete denial. Requires a known live job of the original owner; keep its ID/token from folder 02. Other-owner requests must follow that folder's second-owner creation in the same run. Expiry requires an owned seeded/aged expired result and a still-live owner token |
| 06 | Browser-assisted OAuth inspection and current-user/CSRF requests |
| 07 | Account jobs using cookie jar and CSRF, with no bearer header |
| 08 | Destructive signout choices; logout-all needs a fresh live login, not an already logged-out session |

The collection is an implementation toolkit, not one linear end-to-end suite. Download expects completed output; cancellation and deletion change what subsequent requests can do. Do not run all folders and treat failures as backend regressions without satisfying their prerequisites. Create a new workspace/job as needed. Same-key replay currently asserts 202, matching the current create contract; explicitly update both contract and assertion if replay gets a different specified status.

Guest requests disable the cookie jar to prevent accidental account+bearer ambiguity. Account requests intentionally use cookies and no Authorization header. Verify **Disable cookie jar** remains set on guest requests after import; the generated v3 uses `settings.disableCookies`. Do not enable a guest bearer as collection-wide auth.

## Account login needs a browser

Use the configured HTTPS same-origin `/v1/*` proxy as `base_url` for production-cookie tests. Its origin must match `web_origin`. The direct API URL is sufficient for guest testing, but is not proof that same-origin account proxying/cookies work. Secure `__Host-` cookies do not work as production cookies over plain HTTP; a separate local-dev cookie configuration is implementation work.

Login initiation returns 303; redirects are disabled to let you inspect Location and transaction cookies. Starting login in Postman does not sign a separate browser in. Complete sign-in through the real browser flow, then use supported local browser-cookie synchronization (or securely set your own session in Postman's cookie jar). Keep the browser-bound login transaction intact. The callback request is a **manual inspection template**, not an automated OAuth login: it requires a fresh code/state and matching transaction cookie from that same transaction. Codes are single-use; no provider secret belongs in this collection. No browser test or live OAuth verification has been performed.

After the account cookie is present, send **Current account**, then **Get account CSRF token**. For manual Send enable Vault chaining; in Runner keep the CSRF request and account mutations in the same execution. Account mutations send Origin and **X-CSRF-Token**, the HTTP header convention specified with this toolkit. Cookie-only authentication is not enough for unsafe requests. Login initiation checks Origin; its callback relies on one-use browser-bound state.

## Variables and credentials

- Environment: `base_url`, `web_origin`, `use_vault` (nonsecret).
- Collection defaults: sample file path, job IDs, provider, idempotency key, callback code/state placeholders (all empty except provider).
- Runtime/Vault: guest bearer, captured IDs and CSRF token. Account sessions stay in the local cookie jar.
- An empty idempotency key is generated for each new run. Set a deliberate stable key only when testing replay; increment it for a fresh submission. Folder 04 creates its own isolated key.

Clear local Vault entries/cookies after testing. Keep all populated exports, run reports, response bodies, and sample uploads out of Git; they may contain private images or authentication data. Committed files contain placeholders only.

## Git-native files and maintenance

`exports/Trimora.postman_collection.json` is the editable/importable v2.1 request source; `collections/trimora/` is its generated v3 form for CLI/Git navigation. The Markdown API contract and ADRs remain authoritative about behavior. Change requests/assertions when the contract changes, then regenerate v3 to a **new empty directory** with:

```sh
postman collection migrate postman/exports/Trimora.postman_collection.json -o /tmp/trimora-postman-v3
```

Review and replace the generated directory; preserve negative tests and saved examples. Keep both environment formats synchronized. No Postman cloud workspace is created or published. Four illustrative saved responses cover session issuance, accepted upload, unauthorized access and idempotency conflict; these are examples, not captured service responses.

From the repository root:

```sh
postman collection lint postman/collections/trimora --fail-severity warning
postman environment lint postman/environments/Local.environment.yaml --fail-severity warning
postman collection run postman/collections/trimora -e postman/environments/Local.environment.yaml -i '01 - Service checks'
postman collection run postman/collections/trimora -e postman/environments/Local.environment.yaml -i '02 - Guest job creation' --env-var image_path=/absolute/path/to/sample.png
```

The installed CLI may require local sign-in/Keychain access for execution. Migration in this session wrote the files but exited with a macOS `SecItemCopyMatching failed -50` error; independent collection/environment lint passed with zero errors/warnings. Script syntax and selected chaining/assertion behavior were checked with synthetic responses; no live API, cookie, Vault, image upload or OAuth flow was run. Structural checks do not prove endpoint correctness.
