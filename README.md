# Teon Static Website

A responsive, privacy-first static corporate website for Teon. It is built with plain HTML, CSS, and JavaScript and can be deployed directly to GitHub Pages without a build step.

## Included

- Responsive single-page corporate site
- Teon logo assets and favicon set
- Privacy Policy, Cookie and Storage Policy, and Website Terms
- GDPR-oriented privacy notice and preference panel
- No third-party fonts, analytics, advertising pixels, or embedded media
- Keyboard-accessible navigation and preference controls
- GitHub Pages deployment workflow
- Custom 404 page

## Required edits before publication

Open `assets/js/site-config.js` and replace these placeholders:

```js
contactEmail: "hello@teon.example",
privacyEmail: "privacy@teon.example",
siteUrl: "https://example.github.io/teon/",
```

Also review the legal pages against Teon's actual business practices, service providers, company contact details, retention procedures, and applicable law. The included notices are a practical starting point, not a substitute for legal review.

## Preview locally

From the website directory, run:

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

## Deploy to GitHub Pages using the included workflow

1. Create a new GitHub repository.
2. Copy all files in this directory into the repository root, including `.github` and `.nojekyll`.
3. Commit and push the files to the `main` branch.
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, select **GitHub Actions** as the source.
6. Open the **Actions** tab and confirm the `Deploy static site to GitHub Pages` workflow completes.
7. GitHub will display the published URL in the workflow and Pages settings.

The included workflow publishes every push to `main`.

## Deploy from a branch instead

The site also works with GitHub's **Deploy from a branch** option:

1. Open **Settings → Pages**.
2. Select **Deploy from a branch**.
3. Select `main` and `/ (root)`.
4. Save.

You may delete `.github/workflows/pages.yml` if you use branch deployment.

## Custom domain

Add the custom domain under **Settings → Pages → Custom domain**, then configure the required DNS records with the domain provider. GitHub can create a `CNAME` file when branch deployment is used.

Update `siteUrl` in `assets/js/site-config.js` after the final URL is known. Also update or add absolute canonical and Open Graph URLs if search and social sharing are priorities.

## Privacy preference behavior

The site ships with:

```js
analyticsEnabled: false
```

In this mode:

- no analytics or marketing script runs;
- the notice explains that the site uses only essential browser storage;
- `teon_consent_v1` is stored locally to remember the visitor's choice;
- the preference expires after 180 days.

If analytics is added later:

1. Set `analyticsEnabled: true`.
2. Update `privacy.html` and `cookies.html` with the provider, purposes, data, retention, transfers, and lawful basis.
3. Load the analytics script only after the `teon:consent` event reports `analytics: true`.
4. Verify that rejecting and withdrawing consent prevents further optional tracking.

Example hook:

```js
window.addEventListener("teon:consent", (event) => {
  if (event.detail.analytics) {
    // Load the approved analytics provider here.
  }
});
```

Do not place an analytics script directly in the HTML `<head>` unless it is technically blocked until consent.

## Main files

```text
index.html                  Main website
privacy.html                Privacy Policy
cookies.html                Cookie and Storage Policy
terms.html                  Website Terms
404.html                    GitHub Pages 404 page
assets/css/styles.css       Visual design and responsive layout
assets/js/site-config.js    Company and privacy configuration
assets/js/main.js           Navigation and interface behavior
assets/js/consent.js        Privacy notice and preference controls
.github/workflows/pages.yml GitHub Pages deployment
```

## Content notes

The public language intentionally avoids absolute promises such as "undetectable," "anonymous," or "completely secure." Review the stated `10M+` annual end-user figure and all other claims before publication to ensure they remain supportable.
