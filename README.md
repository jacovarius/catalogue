# Alvar Jacomet · Catalogue

A simple website with two pages:

- **index.html** is the public catalogue: all works by series, with an "Ask about this work" button.
- **pdf.html** is your PDF maker: tick works, pick a layout, press **Download PDF**. It isn't linked from the catalogue, so bookmark it.

Nothing here needs Claude. It is plain files, so it works the same on GitHub Pages, Netlify, or any web host.

## Where the works come from

The **Google Sheet** is the database. The site reads its **Public** tab, which leaves out Location, Buyer, Date sold, Notes and any work marked "Show on public: No".

To connect it (one time):
1. In the Google Sheet: **File → Share → Publish to web**.
2. Choose the **Public** tab and **Comma-separated values (.csv)**, then **Publish**.
3. Copy the link, open **config.js**, and paste it between the quotes after `sheetCsvUrl:`.

After that, edits in the sheet show on the site within about 5 minutes (Google refreshes the published copy on its own schedule).
Until the link is set, the site uses the saved copy in **data.js**.

## Photos

Put each photo in the **images** folder, named after its reference code, e.g. `images/AJ-2026-009.jpg`.
On GitHub: open the images folder → **Add file → Upload files** → drag the photos in → **Commit changes**.
Works without a photo show a blank tile.

## Moving somewhere else

- **Netlify:** go to app.netlify.com/drop and drag this whole folder onto the page.
- **On your computer:** download the folder and open index.html. The catalogue works. The PDF maker needs the online address, because browsers block it from reading photos on a local file.

## Files

| File | What it is |
|---|---|
| config.js | Your settings: sheet link, name, email, bio, series descriptions |
| data.js | Saved copy of the works (fallback) |
| images/ | Photos, named by reference code |
| assets/ | Logo, font, styles and code. No need to touch |
