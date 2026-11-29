# Web edition

The 15-page edition of *Governance Doesn't Copy* as one scrolling page. Each section reveals and animates as it comes into view, the hero numbers count up, and a page rail and progress bar show where you are. It has both PDFs to download, a Catalyst section with the build's approval screen and repositories, and 20 seconds of my pitch at the Dragon's Den final on page 4.

It is for invited reviewers only while the paper's intellectual-property review is open. Nothing here is public.

## Build

Every word comes from `../governance-doesnt-copy-short.md`, the same source as the 15-page PDF. Build the PDF first, then the site:

```powershell
cd ../build
npm ci
node build-short.mjs   # ../governance-doesnt-copy-short.pdf (Edge prints it)
node build-web.mjs     # ./dist
```

`build-web.mjs` copies the files in this folder (`site.css`, `site.js`, `staticwebapp.config.json`, `robots.txt`, `denied.html`, `img/`), the excerpt, its captions and poster and the headshot from `../media/`, both PDFs and the figures, and writes `dist/index.html` and `dist/version.json` (the commit it was built from). `dist/` is a build output; rebuild it rather than editing it.

## Hosting

| Item | Value |
|---|---|
| Resource | Azure Static Web Apps `swa-governance-doesnt-copy`, Free plan |
| Resource group | `rg-governance-doesnt-copy` (West Europe; the app's own metadata is in East US 2) |
| Subscription | the diamond demonstration subscription |
| Address | https://lively-mud-05fffaa0f.6.azurestaticapps.net/ |

## Who can see it

- **Sign-in.** Every path except `version.json`, `robots.txt`, `denied.html` and `site.css` needs the custom `reviewer` role. A visitor who is not signed in is sent to Microsoft Entra ID; a signed-in visitor without the role sees `denied.html`. GitHub and X sign-in are switched off.
- **Invitations.** `./invite-reviewer.ps1 -Email name@microsoft.com` gives one person the role and prints a link that works once, for up to 168 hours. I have to invite myself too.
- **Headers.** `X-Robots-Tag: noindex, nofollow, noarchive`, no referrer, no framing, and a content security policy that allows only this site's own files.
- **Removing access.** `az staticwebapp users update ... --roles authenticated` takes the role away.

## Deploy

```powershell
$token = az staticwebapp secrets list -n swa-governance-doesnt-copy -g rg-governance-doesnt-copy --query properties.apiKey -o tsv
npx @azure/static-web-apps-cli deploy ./dist --deployment-token $token --env production
```

Then check, signed out: `/` and both PDFs answer 302 to `/.auth/login/aad`, and `/version.json` answers 200 with the commit you built.

## The Dragon's Den excerpt

`../media/README.md` records where the excerpt and the stills came from, the transcript and the rules for their use. In short: only shots of me and only my own words, with no passage about Morgan's approval controls and no demonstration screens; no judge, finalist or audience member is shown, named or quoted. Before I invite anyone, the event team must agree to the reuse; before anything goes public, the intellectual-property review must clear as well.

The excerpt plays without sound, with captions on, while at least 60% of it is on screen, and pauses below that. It never starts by itself for a reader who asks for less motion, and a reader's own pause wins.
