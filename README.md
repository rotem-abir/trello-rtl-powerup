# trello-rtl-powerup

## RTL support for Trello

> Add a right-to-left text editor to each of your Trello cards (browser only).

#### Key features:
- Adds a separate RTL description area inside each card
- Keeps the regular Trello description untouched
- Works per-board
- Storing data via Trello Power-Up storage
- Zero tracking, no external services besides Trello's own script
- Your data is yours: 100% client-side


## Installation

1. go to > https://trello.com/power-ups/admin
2. New > New Power-Up or Integration name > `RTL Power-Up`
3. Workspace > Pick your workspace 
4. Email / Support / Author > as you like
5. iFrame connector URL > `https://trello-rtl-powerup.pages.dev/`
6. Create
7. Icon > `https://trello-rtl-powerup.pages.dev/rtl-icon.png` > Save
8. Capabilities > turn on:
    * Board buttons
    * Card back section
    * Card buttons
9. Go to your desired board
10. click "Power-Ups" (rocket icon on the top right) > Add Power-Ups
11. Custom > RTL Power-Up > Add > Add
12. Congratulations!


## How to use

(A) Once the power up is installed, a new section "RTL Text Editor" will automatically be added to every card on the board.

(B) Click "Edit" and add your Right-to-Left text

(C) "Save" (or Ctrl+Enter) stores the text in the card, "Cancel" discards your edits

(D) "Hide RTL Editor" / "Show RTL Editor" in the card menu hides or shows the section for this card

![alt text](docs/v010-m.jpg)


## Current Limitations

1. The power-up is working only on the browser (desktop and mobile).
2. No native app support but: on the app you can't see your RTL texts, yet they didn't disappear! they are still there, but visible/editable only via browser.
3. At most about 4,000 characters per card, including formatting. The editor tells you when a text is too long to save.
4. Pasting keeps the text only, not fonts, colours or links.

## Privacy

1. Your text is stored in Trello. Everybody who can see the card can see it. I cannot.
2. It saves a key-value in Trello’s Power-Up data (pluginData) store
3. If you disable the power up, you can still keep the power up data, unless you choose to delete it in the Trello dialog
4. Once you enable the power up, your data will appear on your cards
5. There is no liability for your stored data, as the power up is working properly at the time of writing this.
6. Check out the [Privacy Policy](docs/privacy.md).


## Development

### Quick workflow

**Local UI development**
- Run `run-server.bat`
- Test pages directly in the browser

**Trello testing**
- Run `deploy-dev.bat`
- Wait for Cloudflare to deploy
- Test using the dev Power-Up

**Production**
- Merge `dev` into `main`
- Run `deploy-main.bat`

### Branch workflow

| Branch | Purpose | Cloudflare URL |
|---|---|---|
| `main` | Production | `https://trello-rtl-powerup.pages.dev/` |
| `dev` | Trello dev testing | `https://dev.trello-rtl-powerup.pages.dev/` |

### Cloudflare Pages setup

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `public` |
| Production branch | `main` |
| Branch deploys | Enabled for non-production branches (or restrict to `dev`) |
| Branch subdomain / alias | Enabled (required for stable `dev.*` URL) |

Use the stable branch alias URL in Trello admin, not per-commit preview URLs.

### Trello Power-Up setup

**Production** (existing Power-Up):
- Iframe connector URL: `https://trello-rtl-powerup.pages.dev/`
- Icon: `https://trello-rtl-powerup.pages.dev/rtl-icon.png`

**Dev** (create a second Power-Up, e.g. "RTL Power-Up Dev"):
- Iframe connector URL: `https://dev.trello-rtl-powerup.pages.dev/`
- Icon: `https://dev.trello-rtl-powerup.pages.dev/rtl-icon.png`
- Capabilities: Card back section, Card buttons

Do **not** point a Trello iframe connector at `https://127.0.0.1` or `https://localhost`. A self-signed local HTTPS certificate breaks the Trello iframe handshake.

### Production workflow

1. Merge `dev` into `main` when validated
2. Push to `origin/main`
3. Cloudflare auto-deploys to `https://trello-rtl-powerup.pages.dev/`
4. Production Trello Power-Up uses the production URL above

### Dev workflow (Trello testing)

1. Work on `dev`
2. Push `dev` to origin
3. Cloudflare deploys to `https://dev.trello-rtl-powerup.pages.dev/`
4. Point the dev Trello Power-Up iframe URL at the dev Pages URL
5. Enable the dev Power-Up on a test board
6. Merge `dev` into `main` when validated

### Local-only workflow (not for Trello iframe testing)

Use this only to verify static files load in a top-level browser tab.

1. Install server dependencies locally:
```
npm install express
```

2. Create OpenSSL (self-signed) key + certificate:
```
bash

MSYS2_ARG_CONV_EXCL='*' openssl req -x509 -newkey rsa:2048 -sha256 -days 365 -nodes \
  -keyout key.pem -out cert.pem \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
```

3. Add `cert.pem` and `key.pem` to `/server` (local only, gitignored)
4. Run `run-server.bat`, or from `/server`: `node server.js`
5. Open the URL printed by the server (default: `https://127.0.0.1:8443/`)

**Warning:** self-signed HTTPS will not work inside Trello iframes. Use Cloudflare Pages dev deploys for Trello testing instead.

<br>

![alt text](docs/v010-installation.gif)

<br>

---

<br>

thanks for reading,

##### MrYelloX
