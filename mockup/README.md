# Catalyst Mission Control: offline mock-up

One HTML file that shows every screen of Catalyst Mission Control with no server, no sign-in and no network. It is **not a working prototype**: it is a set of snapshots of the real interface, on synthetic data, that you can move between.

**To open it, download [`catalyst-mission-control-mockup.html`](catalyst-mission-control-mockup.html) and open it in a browser.** GitHub shows an HTML file as source, not as a page, so viewing it on the website will not work. The file is about 6 MB and was checked in Chrome. Screenshots of it are in [`previews/`](previews) and in the [README gallery](../README.md#gallery).

## What is in it

27 screens, listed with the address each opens at in [`SCREENS.md`](SCREENS.md):

| Group | Screens |
|---|---|
| **Catalyst lens** | Overview, Flux, Gates, Work, Impact, Cost, Mind, Network (the Starfield), Voice, Profile |
| **Operations lens** | Portfolio, Studies and sites, Signals, Regulatory, Systems, People, Digest |
| **Drill-downs** | The Teams card preview in Gates, the unfolded figure in Impact, the specialist workers' detail drawer in Cost, and the list twin of the Starfield |
| **Avatar page and accessibility modes** | The avatar page as it opens, with Large text, with Extra large text and High contrast, in Accessible mode, and with the "Catalyst is working" cue |
| **Design system** | The living style guide |

## How to use it

- Move with the left rail, the **Catalyst / Operations** lens switch, or the **Offline mock-up** pill, which opens a menu of every screen (Enter opens it, Esc closes it). Any screen can be opened directly, for example `catalyst-mission-control-mockup.html#/catalyst/cost`.
- The product's own toggles that open a captured state work between screens: **Preview the Teams card**, **Show how the figure is built**, **Open the detail**, and **View as graph** and **View as list**. A drawer's close button, or Esc, returns to the screen it came from.
- Every other control is inert and says so. Approve, decline, send, start and every other action on the screen do nothing here.

## What is real, and what is not

- **The screens are the product's own markup and CSS.** The builder opens each screen of a running Catalyst development server, waits for it to settle, and saves the page's own DOM, with the stylesheet, fonts and portraits inlined. Nothing is redrawn.
- **The data is synthetic, and so are the people.** The portraits are AI-generated illustrations of fictional people. The server was a local development build, which fakes the signed-in person, so no real person or token is on any screen. The screens do show resource names the product itself displays, such as the worker gateway's host name.
- **The run behind it was real.** Before the capture the server ran two live BE-01 pressure shifts on the Diamond worker plane (each is five specialist workers on short-lived Container Apps Job executions, synthetic data in real Azure services): one started as a person starts it from the Flux panel, and one started by the avatar when the second question of a four-question conversation asked for it. That conversation went through the voice proxy to the real Voice Live service. The Flux, Cost, Mind, Gates and Voice screens show what the runs left behind. Dollars on them are priced from measured usage; they are not a bill.
- **The avatar page screens are staged.** They are the page's own markup with its own functions driven by the recorded exchange and the accessibility settings; no avatar session was running. The "Catalyst is working" screen shows the cue, not a live tool call.
- **Nothing is live.** The product's scripts are not copied. There is no network call, no storage, and nothing that sends, records or decides.
- **It looks like the product because it is the product's page.** Each screen was rendered from the finished file at 1440 by 900 and compared with the live page it was taken from. The mean difference is under 2 of 255 on every screen, and under 0.5 on 23 of the 27. Where they differ, it is in how Chrome smooths the edges of letters (greyscale in the live capture, sub-pixel colour in the mock-up) and in faint noise where a canvas, such as the avatar's stage, is stored as a quality-0.9 WebP image. I zoomed into one transcript line to check, and the glyph shapes and positions match; layout and colours match throughout.

A capture is a moment. It was taken from build `05c0ae6` of the product on 24 November 2026. Flux receipts expire after 15 minutes on the server, which is why the builder prepares the activity and captures in one run.

## Rebuild it

You need the product checkout (Catalyst-Capstone-Mission-Control, branch `integrate`) built and running as a **development** server, started fresh from an empty folder (it fakes the signed-in person, so never expose it), Chrome, and `npm --prefix deck ci` for Playwright and sharp.

```powershell
node mockup/build-mockup.cjs                 # seed the server, run a live shift and the voice exchange (which starts a second), snapshot every screen, write the HTML and SCREENS.md
node mockup/build-mockup.cjs --previews --verify   # also write previews/*.png and compare each screen with the live page it came from
node mockup/build-mockup.cjs --no-prepare    # the server already holds the activity (receipts expire after 15 minutes)
node mockup/build-mockup.cjs --only catalyst/cost,page/avatar   # just those screens, for testing (this writes a smaller HTML file)
node mockup/build-mockup.cjs --list          # the screen ids
```

By default it expects the server at `http://localhost:4470` (`--base` or `BASE` changes it) and the product checkout in a sibling folder called `Catalyst-Integrate` (`CATALYST_DECK_WORKTREE` changes it). A full run starts two live shifts, each about a minute and priced at US$0.016 to US$0.018, so about US$0.03 to US$0.04 in all. The preparation starts them through the product's API and the voice proxy; the capture itself only reads and navigates. Its four clicks are read-only toggles, and it refuses to click anything that approves, declines, sends or starts work.

| File | What it is |
|---|---|
| [`build-mockup.cjs`](build-mockup.cjs) | The builder |
| [`mockup-runtime.js`](mockup-runtime.js), [`mockup-runtime.css`](mockup-runtime.css) | The small runtime and the styles of its pill, menu and toast. The runtime only switches between the captured screens |
| [`catalyst-mission-control-mockup.html`](catalyst-mission-control-mockup.html) | The output |
| [`SCREENS.md`](SCREENS.md) | The Markdown index of the screens |
| [`previews/`](previews) | Screenshots of each screen, made from the finished file with its pill showing |

## Notices

The file embeds the Geist and Geist Mono fonts, which are licensed under the SIL Open Font License 1.1.
