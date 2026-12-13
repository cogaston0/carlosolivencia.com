# Turning on the client login

You do these once. No keys or passwords go into GitHub.

1. **Email service.** Open a Resend account (resend.com), add the domain carlosolivencia.com and add the records it shows you where your domain is managed. Create an API key.
2. **Database.** In Cloudflare, create a D1 database named client-portal. It fills itself in.
3. **Worker.** Create a Worker named client-portal and paste in worker.js.
4. **Connect the database** to the Worker with the name DB.
5. **Add to the Worker settings:**
   - Secret DATA_KEY: a long random phrase, at least 32 characters. Keep a copy somewhere safe. If it changes, everyone must set up the phone app again.
   - Secret RESEND_API_KEY: the key from step 1.
   - Variable STAFF_EMAILS: your email and your co-worker's, with a comma between.
   - Variable MAIL_FROM: for example  Carlos Olivencia <login@carlosolivencia.com>
6. **Publish the page** (client-login.html) and test it with your own email.

Anyone can create an account. It stays waiting until you or your co-worker press "Approve".

If someone loses their phone, confirm who they are, then press "Reset phone" next to their name.
If a staff member loses theirs, remove their row from the users table in the D1 database; signing in creates it again.

Before real clients use it, add this login to your written data security plan (WISP).
