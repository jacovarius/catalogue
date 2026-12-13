# Alvar Jacomet · Website (draft)

The public website: home with a carousel, Work (series in a square grid), Collect, About (bio + exhibitions) and Contact.
It uses the same Google Sheet, photos, logo and font as the catalogue one folder up, so works and prices stay in one place.

## What to edit

| File | What it controls |
|---|---|
| `site-config.js` | Carousel photos, "Look closer" details to find, series order and cover photos, the Collect page texts and commission prices, exhibitions, education, newsletter |
| `../config.js` | Name, email, Instagram, bio, series descriptions, Google Sheet link |
| `../images/` | Photos, named by reference code. Bigger photos (1600 px or more) make the carousel sharper |

## Newsletter (Mailchimp)

1. In Mailchimp: **Audience → Signup forms → Embedded forms**.
2. In the code it shows, copy the address inside `action="..."` (it looks like `https://….list-manage.com/subscribe/post?u=…&id=…`).
3. Paste it in `site-config.js` after `mailchimpAction:`. A signup band appears at the bottom of every page.
4. To also show the pop-up, set `popup: true`. It shows once per visitor, after `popupAfterSeconds`.
