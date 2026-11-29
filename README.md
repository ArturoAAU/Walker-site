# Adaptive Smart Rollator website

A scroll-driven product site for the Stanford Longevity Design Challenge. It is plain HTML, CSS and JavaScript, so there is nothing to install and no server to keep running.

## What is in the folder

| File or folder | What it does | Do you edit it? |
|---|---|---|
| `content.js` | Every word, number, price and link on the site | **Yes, this is the only file you need** |
| `assets/` | Fonts, the 3D walker model, and folders for Elena photos and the Ibero logo | Add your images here |
| `assets/model/` | The real 3D walker (`rollator.glb`) and its fold and curb poses (`poses.json`) | Only to replace the model, see section 5 |
| `index.html`, `css/`, `js/` | The page structure, styling and animations. `js/r3d.js` is the 3D engine | No |
| `tools/make_qr.py` | Makes the QR code for your link | Run it once |
| `vercel.json` | Hosting settings | No |

## 1. Put it online (once, about 10 minutes)

1. Create a free account at github.com and click **New repository**. Name it `rollator-site`.
2. In the new repository click **Add file, then Upload files**. Drag in everything that is *inside* this folder (not the folder itself) and click **Commit changes**.
3. Go to vercel.com and sign up with your GitHub account. Click **Add New, then Project**, pick `rollator-site`, leave every setting as it is and click **Deploy**.
4. Vercel shows your link, for example `rollator-site.vercel.app`. That link is permanent.

## 2. Edit the site yourself

1. On GitHub, open `content.js` and click the pencil icon.
2. Change the text between the quotation marks, then click **Commit changes**.
3. About 30 seconds later the live site shows your change. The link and the QR code stay the same.

Only change the text inside quotation marks, and keep the commas at the end of each line. The comments in `content.js` explain each block.

## 3. Things you will swap in later

- **The walker.** The page now shows the real 3D model from your CAD files, so there is nothing to upload. A flat image in `walker.image` still works as a backup, but it turns the 3D off.
- **The companion app.** Paste its link in `app.url`. Every "Open the app" button then opens it, and it also appears inside the phone frame so the jury can test it on the page. If the app refuses to appear inside the frame, set `embed: false` and the phone shows an open button instead.
- **Photos of Elena.** Upload them to `assets/elena/` and write each path in `elena.quotes`.
- **The Ibero logo.** Upload the official file to `assets/logo/` and write its path in `footer.schoolLogo`.
- **Contact email.** Write it in `plans.contactEmail` and each plan gets an "Ask the team" button. Add it to `footer.email` to show it at the bottom too.
- **Names and taglines.** The two big lines are `brand.headline` and `brand.closing`.

## 4. The QR code

After the site is live, run this once on your computer:

```
pip install "qrcode[pil]"
python tools/make_qr.py https://your-link.vercel.app
```

It creates `qr.png` for slides and `qr.svg` for print. Print it at least 3 cm wide and test it with two or three phones before the deadline.

If you may ever change the link, buy a short custom domain (about $10 to $15 per year) and connect it in Vercel under **Settings, then Domains**. Print the QR with the custom domain and it will keep working whatever hosting sits behind it.

## 5. The 3D walker

The walker on the page is your Inventor model, converted once to a small web file (about 0.9 MB). It rolls in the hero, climbs the curb, folds in the specs, shows its insides in the "Inside" section and rolls away in the footer.

- If a phone or browser cannot show 3D, or the model fails to load, the page quietly falls back to the earlier drawn walker and hides the "Inside" section. Nothing breaks.
- The model is `assets/model/rollator.glb`. If the design changes, send the new STEP exports (open, folded, curb, X-ray) and the file is rebuilt. The path is set in `walker.model` in `content.js`.
- The Inside section names the parts by their CAD names (for example `Motor_Interior`, `Balancin`). If you rename parts in Inventor, tell us so the labels still match.

## Good to know

- Fonts are stored in the folder, so the site does not depend on any outside service and loads on weak conference Wi-Fi.
- The body font is Atkinson Hyperlegible, designed for low-vision readers. Its zero has a slash on purpose, so 0 and O never get confused.
- The page respects the "reduce motion" setting on a phone or computer: everything shows at rest and nothing is pinned.
- Colors: pine `#1F4E3D`, terracotta `#C86D51`, mist `#F3F6F4`. Buttons use a slightly deeper terracotta (`#B0563B`) so the white text stays readable. Terracotta text on light backgrounds uses `#9C4A31` for the same reason.
- The quotes from Elena are written for the design story and are labeled as illustrative on the page. Replace them if you interview real people.
