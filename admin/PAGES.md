# Standalone admin deployment

This option replaces the Access routing steps in SETUP.md for a separate Pages project only. It uses browser HTTP Basic authentication over HTTPS for one administrator. It does not supply MFA or automatic logout. Use a private window and close it when finished. Do not use for client data.

Build from master-control-center with node admin/build-pages.mjs && node admin/test-pages.mjs in a clean checkout. Publish only control-dist. Bind DB to the seeded master-control D1. Set ADMIN_EMAIL and an encrypted ADMIN_PASSWORD of exactly 64 random lowercase hexadecimal characters generated in a password manager. Never use an existing account password. Missing configuration denies access. Rotate by replacing the secret and redeploying.

Associate admin.carlosolivencia.com in Pages before adding the admin CNAME at Squarespace. Leave all other records unchanged. Test 401 on the Pages hostname and anonymous requests, then test login, read, edit and audit on the custom hostname. No scheduled jobs. To disable, remove the secret and redeploy, then remove only the admin CNAME and custom hostname.
