# Web edition

The 15-page edition of *Governance Doesn't Copy* as one scrolling page, in the manner of Microsoft's long-form web reports but in the paper's own Blueprint look. A chapter strip under the title jumps to each section; once you start reading, the top bar names your section (and leads back to the chapter strip) and a page rail carries the PDF's page numbers. Each drawing and figure gets the full width under its headline, and opens full size, with a phone panning across it. Each evidence code links to its entry on page 15, including from an enlarged figure. The paper's one statement, "The promise had copied perfectly. The control had not.", sits between pages 8 and 9. It has both PDFs to download, a Catalyst section with the build's approval screen and repositories, and 20 seconds of my pitch at the Dragon's Den final on page 4.

It opens for anyone signed in with a Microsoft work account (an address ending in @microsoft.com), so colleagues need no invitation. Who reads it is still my choice: I send the link only to the people who receive the paper until the intellectual-property review clears internal sharing. Nothing here is public.

## The cover and its intro

The cover is an ink plate, like the full edition's title plate: a blueprint grid, a frame and crop marks, with the cover drawing in cyan line. Whenever the page opens at the top, a reload included, the drawing builds itself in place in about 3 seconds, while the title, the buttons and the chapter strip already work. The plate starts with only its construction lines and the words SOURCE and COPY. The source's layers settle into place one at a time from the bottom, each drafted as a dashed outline and then filled, and its approver check arrives as an outline with the guard. Then each layer is carried across: its link draws and the copy's layer is rebuilt the same way, the amber guard against self-approval last, with the copy's labels as their parts arrive. Both approver checks stay outlines, because the gap arrived too, and dim twice together while the line above the thesis draws in. The build waits until the page is drawing steadily, so its first layers do not land together behind the page's own first paint, and it ends when its last movement does. On a phone it waits until the drawing is on screen. Any click or key press finishes it. Back and forward, links to a section, readers who ask for less motion and browsers without scripts get the finished cover. Printed, the cover keeps the paper look. Nothing on the cover moves while the page loads: the chapter strip comes before the drawing in the page's source, and the stylesheet places each in its row.

## Motion inside the paper, a light touch

- Each block fades up once as it comes into view; each isometric drawing builds once, in the order the paper explains it.
- The two loops stop within five seconds: the dashed outline of the approver check that never arrived pulses twice, and the rail's dashes run four times. Both run only while on screen.
- Hero numbers with a single figure count up once; values such as "EUR 20M to 40M" stay as printed.
- On page 7 two zero-based bars grow once, to scale: standing specialists against a Flux shift, both modelled. At half a per cent of the first, the second is a sliver, which is the point.
- An enlarged drawing shows finished and still.
- Readers who ask for less motion get the finished page. Without scripts everything shows at once, and the "Enlarge" buttons, which need scripts, do not appear.

## Build

Every word comes from `../governance-doesnt-copy-short.md`, the same source as the 15-page PDF. Build the PDF first, then the site:

```powershell
cd ../build
npm ci
node build-short.mjs   # ../governance-doesnt-copy-short.pdf (Edge prints it)
node build-web.mjs     # ./dist
```

`build-web.mjs` copies the files in this folder (`site.css`, `site.js`, `js.js`, `favicon.svg`, `staticwebapp.config.json`, `robots.txt`, `denied.html`, `img/`), the excerpt, its captions and poster and the 192 px headshot from `../media/`, both PDFs and the figures, and writes `dist/index.html` and `dist/version.json` (the commit it was built from). `dist/` is a build output; rebuild it rather than editing it.

The web edition adds a few things the PDF does not have, all from the same source: `<!-- web: ... -->` sections (the Catalyst section and the statement), blocks marked `web` or `print` (page 7's bars replace two hero numbers on the web), the chapter strip, the section openers and the links from each evidence code to its entry on page 15. Every word still comes from the source.

## Hosting

| Item | Value |
|---|---|
| Resource | Azure Static Web Apps `swa-governance-doesnt-copy`, Free plan, with one managed function (the gate, Node 22) |
| Resource group | `rg-governance-doesnt-copy` (West Europe; the app's own metadata is in East US 2) |
| Subscription | the diamond demonstration subscription |
| Address | https://lively-mud-05fffaa0f.6.azurestaticapps.net/ |

## Who can see it

- **Sign-in.** A visitor who is not signed in is sent to Microsoft Entra ID, using the platform's own sign-in. Because that sign-in is Microsoft's, colleagues sign in with their work account and no admin has to approve anything. GitHub and X sign-in are switched off. Only `version.json`, `robots.txt`, `denied.html`, `site.css` and `favicon.svg` open without signing in.
- **The gate.** Every other path goes, signed in only, to one function, `api/src/gate.js`. It reads who the platform says signed in. It admits an Entra ID address in a domain listed in `access.json` (today `microsoft.com`, matched exactly) or anyone holding the invited `reviewer` role, and serves them the paper. Anyone else sees a page that names the account they used and asks them to sign in with their work account. The platform sets that identity itself and strips any copy a visitor sends, so it cannot be faked from outside.
- **Why a function.** The platform's sign-in admits any Microsoft account, personal ones included. Keeping one company's people only would otherwise mean a custom app registration and the Standard plan, and Microsoft's own tenant would most likely ask an admin to approve an app registered in my demonstration tenant. The gate checks the address instead.
- **Invitations, for anyone else.** `./invite-reviewer.ps1 -Email name@example.org` gives one person the `reviewer` role and prints a link that works once, for up to 168 hours; at most 25 people can hold it.
- **Headers.** `X-Robots-Tag: noindex, nofollow, noarchive`, no referrer, no framing, and a content security policy that allows only this site's own files. The platform adds them to the public files; the gate adds the same ones, taken from `staticwebapp.config.json`, to everything it serves.
- **Removing access.** Take a domain out of `access.json` and redeploy; `az staticwebapp users update ... --roles authenticated` takes an invited person's role away.

## Deploy

```powershell
./deploy.ps1                       # production; ./deploy.ps1 -Environment check tries a preview environment first
```

`deploy.ps1` runs `../build/package-web.mjs`, which splits `dist/` in two: `out/static` holds only the files the configuration opens to signed-out visitors, and `out/api` holds the gate, its policy and every other file of the site. It then installs the gate's one dependency, deploys both, and checks signed out that every page of the paper, both PDFs and the clip ask for sign-in, that only the public files open, and that `/version.json` names the commit you built. Then open the site signed in with your work account. The gate's tests run with `node --test` in `api/`.

## The Dragon's Den excerpt

`../media/README.md` records where the excerpt and the stills came from, the transcript and the rules for their use. In short: only shots of me and only my own words, with no passage about Morgan's approval controls and no demonstration screens; no judge, finalist or audience member is shown, named or quoted. The event team has given permission to use the stills and the excerpt; before anything goes public, release approval and the intellectual-property review must clear as well.

The excerpt plays without sound, with captions on, while at least 60% of it is on screen, and pauses below that. It never starts by itself for a reader who asks for less motion, and a reader's own pause wins.
