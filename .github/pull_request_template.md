Because peekaview is made for babies, the maintainer reviews and approves every pull request before it merges, for safety and privacy.

## What this changes

## Checklist

- [ ] Follows the visual rules in CONTRACT.md (palette, size, slow motion)
- [ ] No flashing: no large light/dark switches faster than once every 3 s
- [ ] No network requests, tracking, cookies or storage added
- [ ] Previewed the scene with `index.html?scene=<id>&autostart`
- [ ] Ran `python3 build.py` and committed the rebuilt `index.html`
