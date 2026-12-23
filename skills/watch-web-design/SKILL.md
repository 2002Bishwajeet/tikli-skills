---
name: watch-web-design
description: Design, adapt or review a web page or small web app so it works on Apple Watch inside a WebKit view (such as the Tikli app). Use when someone wants a counter, timer, list, form, dashboard or existing website on their wrist, mentions watch viewport, disabled-adaptations, Digital Crown scrolling or 162 to 208 px wide layouts, or asks why their page looks tiny, clipped or slow to tap on a watch. Not for native SwiftUI watch apps or for pages in desktop or phone browsers only.
---

# Web pages on Apple Watch

A watch page answers one question or takes one action in a few seconds, with one finger, often while the wearer is moving. Pick that one job before you work on the layout.

Starting from nothing: copy `assets/starter.html` and replace its colors, text and logic. Its look is neutral on purpose: use the app's own.
Finished pages to learn from, each one HTML file: https://gettikli.app/examples
Adapting a site: follow "Adapt an existing page".
Always finish with `scripts/check.mjs` and the checklist.

How sure each fact is:
- **[Apple]** Apple's documentation, SDK headers or WWDC talk.
- **[WebKit]** default in WebKit's public source, read in December 2026.
- **[Sim]** seen in a watchOS simulator with the Tikli app.
- **[Desktop]** seen only in desktop WebKit at watch sizes.
- **[Unproven]** expected, not confirmed on a real watch. Say so when you rely on it.

Confirmed on a physical watch so far (Series 9, December 2026): taps react at once, and saved data stays. Everything else still needs that check.

## 1. Required setup

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="disabled-adaptations" content="watch">
```

Without the second tag, watchOS lays the page out 320 px wide and shrinks it, and media queries see 320 too [Apple, Sim]. Other browsers ignore the tag.

| Test size (CSS px) | Usable below the clock |
|---|---|
| 162 x 197 (40 mm) | about 146 x 153 |
| 184 x 224 | about 166 x 180 |
| 208 x 248 (46 mm) | about 187 x 204 |

- The page fills the screen. The app's back button sits top left and the clock top right, over the page. Start content at `max(44px, env(safe-area-inset-top))` [Sim for 44 px; the inset value is Unproven].
- On the left the button reaches lower: at 208 x 248 it covers 15 to 50 px across and 18 to 53 px down [Sim]. So start text on the left, and cards as wide as the page, at about 56 on that size. At 162 x 197 it ends at 40, so 44 is enough there [Sim]. We haven't measured 184 x 224.
- Once the page scrolls, its text passes behind the clock and the back button, and watchOS 26 blurs it there. A page can't turn that off [Sim]. Use a black ground: the blur hardly shows and the white clock stays readable. On a light page the clock is hard to read.
- If everything fits on one screen, nothing scrolls and nothing blurs. Aim for that first.
- Don't cover the top with a `position: fixed` or `sticky` bar. In our test, scrolled by script, neither stayed in place [Sim].
- Use side padding of `max(8px, 5vw)`. If the page scrolls, leave about 32 px at its end so the last control clears the round corners. If it fits on one screen, 8 to 10 px will do when the last control is rounded like the screen.
- Never let the page scroll sideways.

## 2. What belongs on the wrist

Sort every feature of the app into three groups:

1. **First screen:** the current value or item, and its main action. Leave out menus, welcomes and logos.
2. **Below it, by scrolling:** correcting a mistake, the next items, one or two settings.
3. **Not on the watch:** history, charts with axes, editing long text, account and admin pages. Leave them out instead of shrinking them.

| App | First screen | Below |
|---|---|---|
| Counter | Number, Add | Undo, Reset, step |
| Timer | Time left, Start or Pause | Presets, Reset |
| Timer you never pause (tea, parking) | Presets that start on one tap, then time left and Stop | Undo stop |
| List | Next open item, Done | Other items; tap one to bring it up |
| Dashboard | The one number that prompts action, and its age | Two to four more numbers |
| Form | One question with 2 to 4 answer buttons | Back, skip |

Open straight into the current item. Decide it from the date, saved state or last use, not with a menu.

## 3. Layout and type

- One column. A pair of buttons side by side is the most that fits.
- Main action: full width, 44 px tall or more, 48 to 54 where it fits. It must be whole on the first screen at 162 x 197 with the longest real text.
- Let the next element show a little under the main action where there is room. It is the only hint that the page scrolls.
- Main number 32 to 60 px, title 16 to 22 px, body 16 px, labels at least 12 px. Prefer `clamp()` with `vw`.
- **Web fonts don't load on watchOS.** Apple said so in 2018, and a 2023 WebKit bug about lockdown mode treats it as the rule [Apple]. Design with `system-ui`. If the site uses a condensed font, the fallback is much wider: test with fonts blocked. `check.mjs` blocks them.
- Always dark: a near-black ground and light text, at least 4.5:1. Never carry meaning by color alone.
- Use `font-variant-numeric: tabular-nums` for changing numbers, `text-wrap: balance` for two-line titles.
- Allow two lines for names. Don't cut off the word that tells items apart.

## 4. Touch, Crown and motion

```css
button { min-height: 44px; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
button:active { transform: scale(.97); }
```

- `touch-action: manipulation` matters more here than on a phone: without it, two quick taps count as one double-tap [Sim]. Setting it once on `html` also works, except inside an inner scroll area [WebKit].
- A small visible chip can have a larger target through a `::before` with negative `inset`, if nothing else sits under it.
- **The Digital Crown scrolls the document** [Sim]. Let the page itself scroll. Avoid `overflow: hidden` on `body`, inner scroll areas, and dialogs fixed over the page: put a dialog in the normal flow and hide the rest. No Crown event is known to reach JavaScript, so don't plan a control around turning it.
- Avoid sideways swipes: they can clash with the system's back gesture.
- `:hover` styles can stick after a tap. Reset them, especially if hover changes a button's colors [Desktop].
- **A double tap must not hit the next item.** If an action replaces the screen, a second tap lands on the new button. The same happens when a screen changes by itself, such as Stop turning into Done when the time is up. Ignore taps for about a second after such a change, and repeats on actions that commit something. Don't block plus and minus buttons.
- Keep motion under 200 ms and only to show that something changed. Honor `prefers-reduced-motion`.

## 5. Text entry

Tapping a field opens watchOS's own full-screen entry [Apple, Sim], so typing is slow. In order of preference:

1. Remember it, or work it out.
2. Offer 2 to 4 buttons, or plus and minus with a sensible step.
3. Ask for it on the phone, before the page reaches the watch.
4. One field at a time, with the right `type` and an `aria-label`: the entry screen covers the page, and the field's label appears there [Sim].

Show a value that is rarely edited as text, not as an input, so a stray tap doesn't open the keyboard. Let people see the page before they sign in. Don't put passwords in a web address without the owner's agreement.

## 6. What works and what doesn't

| Works in Tikli | Doesn't |
|---|---|
| Touch, canvas, WebGL, workers [Sim] | WebAssembly, service workers [Sim] |
| `fetch`, and `localStorage`, for pasted HTML too [Sim] | Web fonts [Apple] |
| WebSocket, only because the host turns it on [WebKit, Sim] | Video playback [Apple, 2018] |
| `http://` pages [Sim] | `datalist`, color input, Web Share, text selection [WebKit] |

- `alert()`, `confirm()` and `prompt()` show nothing unless the host app implements them. `confirm()` then returns `false` [Apple], so a delete behind it never runs. Tikli doesn't implement them. Use Undo, or a second button in the page.
- `target="_blank"` and `window.open()` are cancelled unless the host handles them [Apple].
- No service worker means no offline launch for a hosted page. Pasted HTML has no such problem, but must be one file: inline its CSS and scripts, and use full addresses.
- There is no known way for a page to tap the wrist, run in the background or send a notification. So show when something will be ready ("Ready at 9:38"), and make the finished state look different at a glance.

**The page can stop at any moment**, when the wrist drops or the app closes [Unproven in detail]. So:
- Save after each action, not on a long delay or only on `pagehide`.
- If the server has newer data (often a 409), reload it, apply the unsaved changes again and save. Never drop them. So write a change as "mark item 3 done", not "toggle item 3".
- Time from the clock, never by counting ticks: `left = end - Date.now()`.
- On `visibilitychange`, refresh the values and show how old they are.
- Expect a slow or missing connection. Say "Not saved" in words near the action, keep the data, and offer Retry. `localStorage` can fail too: catch it and say so.
- Load little: no analytics, icon packs or data for views the watch doesn't show.

## 7. Adapt an existing page

Put everything in one block at the end of the stylesheet. No phone is this narrow:

```css
@media (max-width: 240px) { /* watch */ }
```

1. Take reference screenshots of the phone and desktop pages, with fixed data and a fixed clock.
2. Add the `disabled-adaptations` tag.
3. If the site already has a dark theme in a media query, extend the query instead of copying the colors: `@media (prefers-color-scheme: dark), (max-width: 240px)`.
4. Hide what stays on the phone. Bring the current item to the top with `order`, `display: contents` or a class, reusing the existing markup and handlers.
5. Use JavaScript only for what CSS can't do: which item is current, and where to open. Test the size when you need it, because the view can start at zero width:
   ```js
   const watch = matchMedia('(max-width: 240px)');
   if (watch.matches) openCurrentItem();
   ```
6. Compare the phone and desktop screenshots again. They must match pixel for pixel.

Flex items obey `z-index` even when `position: static`, so a reordered bar can cover a button. Test with real taps, not `element.click()`.

## 8. Test

```sh
npm i playwright && npx playwright install webkit
node <this skill's folder>/scripts/check.mjs <url-or-file> [out-dir] [setup.js]
```

Run both lines in the same folder, outside the skill: the script uses the `playwright` installed there. It takes screenshots at all three sizes with approximate corners, back button and clock, and lists sideways scroll, small targets, small text, missing tags and controls under the clock. The corners, button and clock are only on the pictures without `-full` in their name. Look at every image: the script can't judge clarity.

The script sees one screen per run. To check the others (running, finished, not saved), pass a `setup.js`. It runs before the page, so it can put saved data in `localStorage`.

Then:
- Test first use, normal, longest text, finished, empty, failed load and failed save.
- Do the main task with touch taps, including a double tap on the main button.
- Stub the server. Never test against someone's live data.
- Desktop WebKit is not a watch. Check scrolling with the Crown, text entry and speed in a watchOS simulator, then sleep, sunlight and sweat on a real watch. Report which of these you did.

## 9. Review checklist

- [ ] The job is clear within two seconds, without scrolling.
- [ ] The main action is whole on the first screen at 162 x 197, with the longest real text.
- [ ] Nothing important is in the top 44 px or a bottom corner.
- [ ] The ground is black, and the clock is readable with the page scrolled.
- [ ] Both meta tags are present, with no sideways scroll at any size.
- [ ] Targets are 44 px or more, with `touch-action: manipulation`.
- [ ] It fits in the system font, with web fonts blocked.
- [ ] Body text is 16 px, nothing is under 12 px, and contrast is at least 4.5:1.
- [ ] The whole page scrolls with the Crown, and nothing scrolls inside it.
- [ ] No typing is needed for the main task.
- [ ] No `alert`, `confirm`, `prompt` or new windows.
- [ ] A double tap can't commit two things, and mistakes can be undone.
- [ ] Every action saves at once, and a failure is said in words.
- [ ] Timers survive a pause.
- [ ] Icon-only buttons have labels, and custom buttons have a button role.
- [ ] Phone and desktop are unchanged, if the page serves them too.
- [ ] The report says what was not tested on a real watch.

## Sources

- Apple, WWDC18 session 239: layout at 320 px, `disabled-adaptations`, form controls, unsupported features. Read as a transcript at nonstrict.eu/wwdcindex/wwdc2018/239.
- Apple, `WKUIDelegate.h` in the iOS SDK: what happens to JavaScript dialogs and new windows without a delegate.
- WebKit, `UnifiedWebPreferences.yaml`: watchOS defaults. Bug 259791: web fonts on watchOS.
- Tikli's own UI tests: simulator results.
