# Master Control Center

Development-only initial implementation. The public site and existing voice files are unchanged. Registry includes 131 source and logical component records. Status is initially unverified, not a claim of operation.

## Deployment gate
1. Review code and run JS syntax checks plus browser tests. Use a separate D1 database named master-control; run schema.sql and bind it as DB. Do not use client records.
2. Create a Cloudflare Worker from admin/worker.js (bundle registry.json with Wrangler). Add environment values ACCESS_TEAM_DOMAIN (team.cloudflareaccess.com), ACCESS_AUD (application audience), ADMIN_EMAILS (explicit administrator email allowlist). Never commit tokens or secrets.
3. Set up Cloudflare Access with administrator-only policies for /admin.html and /admin-api/* on carlosolivencia.com. Verify DNS/proxy compatibility with GitHub Pages before switching anything. Route /admin-api/* to the new worker; protect the static admin shell too. Keep the worker's public workers.dev endpoint disabled. Do not merge until access protection is tested; use a protected staging host first and update the fixed site origin accordingly.
4. Verify missing/forged/expired tokens, non-admin access, wrong origin, valid admin access, status editing, export and audit rows. Test public pages before enabling scheduled checks. Configure a daily cron (e.g. 0 12 * * *) only after seeding. Public page checks validate HTTP responses only; not functional browser tests.
5. Merge reviewed changes only after verification. Roll back by removing the worker route/cron and reverting the merge. Export registry data separately before deleting any database.

## Remaining integrations
- Add service-specific authenticated health endpoints to existing workers; keep tests read-only and avoid paid calls unless enabled. Do not expose secrets or test with client data.
- AI/voice/avatar management: introduce versioned configuration with validation and rollback. Existing public/agent.js and checklist voice code remain untouched for now.
- Client administration: use the existing portal with its own authentication; do not expose client PII in this register.
- ProConnect, price estimate, secure uploads and return tracking require separate implementation and privacy review.
- GitHub history and PR links are read-only navigation. Publishing automation requires scoped credentials, approvals and rollback; not enabled.
- Add audit log viewer, monitoring alerts, cost tracking and backup/restore after baseline deployment.

## Additional modules
Audit viewer shows latest 100 actions without actor emails. JSON export includes register records, not client data or audit log; it is a manual backup, not automated recovery. Optional daily availability alerts require RESEND_API_KEY, ALERT_FROM and ALERT_TO; verify provider acceptance and recipient. Only HTTP availability is tested. Assistant assignments are read-only; editing requires reviewed changes to existing source. No automatic publishing, paid API probes, self-filing or direct ProConnect synchronization enabled. Review concurrent changes before merging.
