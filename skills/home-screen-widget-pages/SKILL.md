---
name: home-screen-widget-pages
description: Design or adapt a web page so it reads well as a small Home Screen widget in the Tikli app on iPhone. Use when someone wants their web app, list or dashboard on the Home Screen, or asks why their Tikli widget is cut off, old, empty or gray. Not for native WidgetKit code.
---

# Web pages as a Home Screen widget

Tikli's small Home Screen widget shows a **saved picture** of the page. iOS doesn't run web pages inside widgets, so nothing in the picture moves, updates or reacts. A tap opens the page in Tikli.

Facts below come from Tikli's source code, December 2026.

## What the widget draws

1. The page as it looked when it was last open in Tikli on the iPhone, laid out at the size of the watch: up to 208 x 248 CSS px.
2. The top 44 px are cut off. On the watch, the back button and the clock sit there.
3. The rest is scaled to fit above a strip 28 pt high, on black.
4. The strip shows the app's name and when the picture was taken: the time today, the date after that.

Without a picture yet, the widget shows the icon and the name.

With a tinted or clear Home Screen, iOS removes the background and Tikli shows the picture in gray.

## Rules

- **Start with the watch page.** The widget is the watch page's first screen, so follow the `watch-web-design` skill first: both meta tags, one column, no sideways scroll.
- **Put the answer in the first 204 px under the top 44.** What is further down never shows, unless the person scrolled there before leaving the page.
- **Keep the top 44 px empty.** A heading there is cut in half.
- **Assume the page is seen at about 60% of its size.** On a widget 158 pt wide the scale is about 0.64: 16 px text looks like 10. Set the one thing that matters at 28 px or more.
- **Black ground, `#000`.** The picture sits on black, so any other ground shows as a box.
- **Write times that stay true.** The picture can be days old. "Watered on Monday" stays right; "2 h ago", "in 4 min" and "today" don't.
- **Don't rely on color.** It has to read in gray too.
- **Render from saved data at once.** If the person leaves while a spinner turns, the spinner is the picture.
- **Nothing private.** Anyone who sees the Home Screen can read it. Offer a page without the private part.

## Name and icon

- The strip has one line for the name and the time. Up to about 14 characters fit.
- Link a PNG icon, 180 x 180: `<link rel="apple-touch-icon" href="/icon-180.png">`. Tikli prefers it, then the largest `rel="icon"`, then `/favicon.ico`. It skips SVG files.

## Check

- [ ] Take a screenshot at 208 x 248, cut off the top 44 px and scale it to 133 x 130. Can you read the answer at arm's length?
- [ ] The same picture in gray still makes sense.
- [ ] It is still true if it is read tomorrow.
- [ ] The page draws its content before any request finishes.
- [ ] On an iPhone: open the page in Tikli, go back, look at the widget.
- [ ] The report says what was not tested on a real iPhone.
