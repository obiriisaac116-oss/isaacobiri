# Putting the portfolio online (GitHub Pages, free)

The site is plain static HTML/JS/CSS — no build step. GitHub Pages hosts it
for free at `https://<your-username>.github.io`.

## One-time setup (~5 minutes)

1. Create a GitHub account (github.com) if you don't have one.
2. Create a new repository. For the classic portfolio URL, name it
   exactly `<your-username>.github.io` (e.g. `iobiri.github.io`).
   Leave it Public.
3. Authenticate git once — easiest is a Personal Access Token:
   GitHub → Settings → Developer settings → Personal access tokens →
   Generate new token (classic) → tick `repo` → copy the token.
4. In a terminal, from this folder:

   ```bash
   git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
   git push -u origin master
   ```

   When asked for a password, paste the token (username: your GitHub username).
   (Alternative: set up SSH keys instead of a token.)

5. The site is live within a minute or two at
   `https://<your-username>.github.io`. Check the repo's **Pages** tab
   (Settings → Pages) — it should say "Deployed from branch: master".

## Updating the site later

1. Edit content in `admin.html` (localhost).
2. In the admin's **Data & security** tab, click **Download site-data.js**,
   then replace `site-data.js` in this folder with the download.
   (This bakes your edits into the files so every visitor sees them.)
3. Commit and push:

   ```bash
   git add -A && git commit -m "Update content" && git push
   ```

## Important notes

- **Your documents are NOT deployed.** `documents/` is in `.gitignore`
  because your student ID and results are private data. On the hosted
  site, the Documents section's View links will 404. If you ever want
  them public, remove the line from `.gitignore` — but know that anyone
  on the internet could then read your ID.
  Recommended: instead of publishing originals, get certified scans
  you're comfortable sharing, or link the section to a Google Drive
  file shared with "anyone with the link".
- The admin page's password protection is client-side only. On a public
  host, treat admin.html as a convenience for your own browser, not a
  security boundary.
- After hosting, create a free counter at goatcounter.com and paste the
  site code into admin → Data & security → analytics to see visits.

## Using it in applications

- Put `https://<your-username>.github.io` in the "website/portfolio"
  field on LinkedIn and job applications.
- Attach the PDF: open the site → Download CV → Save as PDF.
