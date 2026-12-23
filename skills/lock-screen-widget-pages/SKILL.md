---
name: lock-screen-widget-pages
description: Prepare a web page's icon and name for Tikli's Lock Screen widgets on iPhone, which show only those two. Use when someone wants their web app on the Lock Screen, or asks why its icon looks like a gray blob, its name is cut off, or no page content shows. Not for native WidgetKit code.
---

# Web apps on the Lock Screen

Tikli's Lock Screen widgets show the app's **icon and name, never the page**, because a page can be private. A tap opens the app in Tikli. The icon and the name are all there is to design.

Facts below come from Tikli's source code, December 2026.

## What the widgets draw

| Widget | Shows |
|---|---|
| Circular | The website's icon at 44 pt, or a symbol or letter at 30 pt |
| Rectangular | The icon at 28 pt and the name, up to two lines |

iOS draws Lock Screen widgets in one color. A colorful icon turns into shades of gray.

## The icon

Tikli takes, in this order: `apple-touch-icon`, the largest `rel="icon"`, then `/favicon.ico`. It skips SVG files. Without an icon it shows the first letter of the name.

```html
<link rel="apple-touch-icon" href="/icon-180.png">
```

- One shape on a plain ground, 180 x 180 px, PNG, no transparency.
- Strong difference between light and dark: at least 3:1 between shape and ground **in gray**. Red on green often fails, white on dark blue works.
- No words, thin lines or small details. At 28 pt a line under 1/14 of the width disappears.
- Fill the square to its edges. Tikli rounds the corners.
- HTML pasted into Tikli has no website, so give the icon as a full `https://` address, or leave it out and let Tikli show a letter.

## The name

- Tikli suggests the page's `<title>`. People can change it.
- Use one or two short words. "Parked" beats "Parked: car park helper".
- Put the word that tells apps apart first.

## Check

- [ ] Turn the icon gray and scale it to 28 x 28. Is it still the same thing?
- [ ] It differs from the icons next to it when they are gray too.
- [ ] The name fits in two lines next to the icon.
- [ ] On an iPhone: add both widgets and look at them on a light and a dark wallpaper.
- [ ] The report says what was not tested on a real iPhone.
