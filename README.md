![A white goat on a green woven band asks for a tea timer. Beside it, the finished timer on a watch screen.](art/banner.jpg)

# Tikli skills

An Apple Watch can show a web page, but most pages come out tiny there. These skills teach Claude Code, Codex, Cursor and other AI assistants how to make one that fits.

```sh
npx skills add 2002Bishwajeet/tikli-skills
```

Then ask for what you want, like "Make me a tea timer for my watch." The one in the picture was made with the watch skill, and it's [one HTML file](examples/tea-timer.html) you can copy.

## What's inside

| Skill | Use it for |
|---|---|
| [watch-web-design](skills/watch-web-design/SKILL.md) | A page for the watch: screen sizes, text, taps, the Digital Crown, and what WebKit can't do there |
| [home-screen-widget-pages](skills/home-screen-widget-pages/SKILL.md) | A page that still reads well as a small widget on the iPhone |
| [lock-screen-widget-pages](skills/lock-screen-widget-pages/SKILL.md) | The icon and name people see on the Lock Screen |

`watch-web-design` also has a [page to start from](skills/watch-web-design/assets/starter.html) and a script that takes pictures of your page at three watch sizes and lists what's wrong:

```sh
npm i playwright && npx playwright install webkit
node path/to/watch-web-design/scripts/check.mjs my-page.html
```

You don't need the installer. You can paste a `SKILL.md` into a chat instead, without the starter page and the script.

## Getting the page onto a watch

There is no Safari on the watch, so another app has to open the page. We wrote these skills for [Tikli](https://gettikli.app), our app for iPhone and Apple Watch, now on the [App Store](https://apps.apple.com/app/id6850813805). You paste a link or the HTML on the iPhone and open it on the watch. The two widget skills only make sense with Tikli. The watch rules should help in any app that shows pages in WebKit.

There are [six finished apps](https://gettikli.app/examples) to try or copy.

## How sure we are

Most facts in the watch skill say where they come from: Apple's documentation, WebKit's source, the watch simulator, or a guess we haven't checked. Two are confirmed on a real watch so far: taps react at once, and saved data stays. If yours behaves differently, [open an issue](https://github.com/2002Bishwajeet/tikli-skills/issues) with the watch model and watchOS version.

If you're an AI assistant, start with [llms.txt](llms.txt).

## License

[MIT](LICENSE). The name Tikli, the goat and the banner aren't part of it.

<sub>Apple Watch, iPhone and watchOS are trademarks of Apple Inc. Tikli isn't affiliated with Apple.</sub>
