# Catalyst personal tab

Installable artifact: **[Catalyst-personal.zip](./Catalyst-personal.zip)**. Once the parent deploys the handler, the identical [ZIP download is available from the Catalyst host](https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io/teams/Catalyst-personal.zip). The package points to the existing Catalyst HTTPS host; it does **not** deploy the handler or change any tenant. Install only after that host serves the new tab.

The board shows the five items in the checked-in BE-01 pressure example, including the four awaiting a person. Counts, owners, summaries and states come from `public/sample.json` (built from an offline `workday` by `scripts/make-panel-sample.cjs`), not operator history or Graph. Viewing it cannot run a shift, sign off work, send messages or query a tenant. The only operator action is **Open Mission Control in browser**. It passes a clean HTTPS URL, not a token, run ID or Teams context. The host/browser policy decides which external browser handles a link; if the host declines, use the normal new-window link or copy its address. No operator sign-in takes place within the tab.

## Wire into the existing host (parent)

In `src/live-host.cjs` import:

```js
const {handleTeamsTab} = require('./teams-tab.cjs');
```

In the request callback, **inside `try`, after the default response headers and before GET routing or bearer checks**:

```js
if (handleTeamsTab(req, res)) return;
```

This synchronous handler returns `false` without changing unrelated responses. It accepts only GET on `/teams`, `/teams/`, the named JS/CSS/license assets, `/teams/Catalyst-personal.zip`, `/teams/privacy` and `/teams/terms`. Unknown paths within the namespace return 404; non-GET returns 405. Only the two successful HTML paths replace `X-Frame-Options: DENY` and `frame-ancestors 'none'` with the commercial Teams/M365 ancestors documented by Microsoft. No form, child frame, login authority, or same-origin API connection is allowed. Leave the existing operator pages, API authorization, and defaults unchanged; do not strip security headers globally in ingress.

The current Docker context uses a default deny-list (`**`). Keep the existing `!public/`, `!public/sample.json`, `!src/` and `!src/*.cjs`. Add these allowlist entries **after `**`**, including the parent directory:

```dockerignore
!public/teams/
!public/teams/theme.js
!public/teams/board.js
!public/teams/board.css
!public/teams/MicrosoftTeams-2.59.0.min.js
!public/teams/TeamsJS-LICENSE.txt
!public/teams/Catalyst-personal.zip
```

Existing `COPY public/` and `COPY src/` are sufficient with those entries. `teams/` (package sources, ZIP and instructions) is **not** required in the image. No new runtime dependency or app-registration setting is needed.

## Build and verify locally

From the CapStone v3 root (Node 20+; Python 3 standard library for packaging):

```powershell
python teams\build.py
python teams\build.py --check
node --test test\teams-tab.test.cjs
```

The reproducible ZIP contains exactly `manifest.json`, `color.png` (192×192, full bleed, centered mark), and `outline.png` (32×32, white mark on transparency) at its root. **Keep the app GUID `4c5925d8-ec3b-46c0-a0db-9d25a8a72844` and tab entity ID `catalyst-site-board` stable.** These identify this package and its page; they are not Entra client, tenant or catalogue IDs. Bump `version` before distributing a manifest update. `validDomains` contains only the exact Catalyst site host. `contentUrl` is the synthetic board; `websiteUrl` is the external operator destination.

TeamsJS is the unmodified `package/dist/umd/MicrosoftTeams.min.js` from Microsoft's [`@microsoft/teams-js@2.59.0`](https://registry.npmjs.org/@microsoft/teams-js/-/teams-js-2.59.0.tgz). The npm tarball integrity is `sha512-XoJkSWWcLE/HwunD+eFm8jq7Uv3AF2XCrjbb3e8VD2FRkoMs0F+AJHdTCJ+cjBQj0TZhqggRlAIFroH40y/zbQ==`; the served bundle SHA-256 is `d79998fe885b803b631de8c56bd48321cdf8da7e7fb44b105f459140f455a160`. Its MIT license accompanies the bundle. Keep vendor bytes unchanged (script integrity is checked in the HTML); don't copy an unpinned CDN loader. The SDK initializes its host bridge and signals readiness. Its only allowed network metadata lookup is the SDK's public `https://res.cdn.office.net/teams-js/validDomains/json/validDomains.json`; it also ships a fallback list. Board rendering needs neither that fetch nor a tenant. Host theme is a display hint, never an identity.

## Authorized user-only installation

**Prerequisites:** the named host must first serve these assets over trusted HTTPS, accessible from the target client's network without an operator login, proxy sign-in or iframe-blocking gateway. Verify a **GET**, not a HEAD: `/teams` must return the receipt HTML with the scoped CSP; `/mission-control` must still return `X-Frame-Options: DENY` and `frame-ancestors 'none'`. Confirm your commercial Teams work/school account and desktop or web client are authorized for the target tenant. Organization **Let users interact with custom apps in preview**, the signed-in user's effective app setup policy **Upload custom apps**, and applicable app-availability policy must already permit personal custom upload/use. Team-owner rights are not required for personal scope. No Graph scopes, bot identity, delegated token, administrator credentials or Entra SSO registration are required by the app.

1. In that account's **Teams → Apps → Manage your apps → Upload an app**, choose **Upload a custom app**, not *Submit an app to your org*.
2. Select `Catalyst-personal.zip` → **Add** for **you/personal** → **Open**. If the personal upload option is missing, a policy blocks it, or a request for broader consent/publishing appears, **stop**. Do not change tenant policies, publish to a catalogue, request Graph permissions, or add to a team/chat.
3. Check **Site work board** shows “Synthetic sample”, five work items and four human handoffs. Click the operator link: it should leave the tab for an external browser; the operator's own existing authentication policy still applies. No operator sign-in or authenticated action is required to verify the tab.
4. To remove, **Apps → Manage your apps → Catalyst → personal scope → Remove**. In supported Outlook/M365 clients the same personal app may appear after propagation; availability depends on host, account and policy. This is not a bot, message/approval channel, Teams Phone bridge or production parity claim.

No tenant-side installation, catalogue submission or authenticated operator flow is part of the local test. The tests use loopback HTTP and the real pinned SDK talking to an in-memory host stand-in.

## References

- Microsoft Learn: [Tab prerequisites: HTTPS, frame ancestors and initialization](https://learn.microsoft.com/en-us/microsoftteams/platform/tabs/how-to/tab-requirements); [extend a personal tab across Microsoft 365](https://learn.microsoft.com/en-us/microsoftteams/platform/m365-apps/extend-m365-teams-personal-tab).
- [Tab lifecycle/loading indicator](https://learn.microsoft.com/en-us/microsoftteams/platform/tabs/how-to/create-tab-pages/content-page#show-a-native-loading-indicator); [TeamsJS `app.openLink`](https://learn.microsoft.com/en-us/javascript/api/@microsoft/teams-js/app#@microsoft-teams-js-app-openlink).
- [Teams app package](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/apps-package); [icon specifications](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/design/design-teams-app-icon-store-appbar); [manifest v1.20 schema](https://developer.microsoft.com/json-schemas/teams/v1.20/MicrosoftTeams.schema.json).
- [User upload and removal](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/deploy-and-publish/apps-upload); [how org and per-user policies interact](https://learn.microsoft.com/en-us/microsoftteams/teams-custom-app-policies-and-settings#understand-how-all-the-custom-app-settings-work-together).
- Retained Microsoft 365 Agents Toolkit skill: `experts/bridge/ui-app-home-personal-tab-ts.md`, `experts/bridge/app-distribution-packaging-ts.md`, and `test-teams/test-teams.md` (static tab, package and sideload guidance; no provisioning workflow used).
