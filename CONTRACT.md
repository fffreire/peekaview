# Scene contract (baby high-contrast player)

Audience: a 3-month-old baby watching a laptop/TV screen while a parent works.
The engine (engine.html) shuffles scenes, plays each for 35 s (capped at 40 s), fades through black between them.

## How to write a scene file
One plain JS file in scenes/, no imports, no modules. Register each scene:

```js
(function () {
  const B = window.BABY;
  SCENES.push({
    id: 'trex-walk',          // unique kebab-case, prefix with your group letter: 'b-trex-walk'
    name: 'T-rex walk',
    duration: 35,              // seconds, optional; default 35, capped at 40
    setup(w, h) { return { /* state, recomputed on resize */ }; },
    draw(ctx, t, w, h, s) {    // t = seconds since scene start; w,h = CSS px; ctx already scaled for DPR
      B.bg(ctx, w, h, B.WHITE);
      // ...
    },
  });
})();
```

Helpers on window.BABY: BLACK WHITE RED YELLOW BLUE, TAU, clamp, lerp, easeInOut(t),
wave(t, period) (0..1 smooth cosine), circle(ctx,x,y,r,fill), bg(ctx,w,h,color),
blink(t, every, len) (0..1 eyelid amount), eye(ctx,x,y,r,{blinkAmt,white,pupil,lookX,lookY}),
rng(seed) (deterministic random -> () => 0..1). Never use Math.random in draw (flicker); use rng in setup.

## Visual rules for a 3-month-old (MUST follow)
- Palette (REVISED for variety): B.BLACK, B.WHITE, B.RED, B.YELLOW, B.BLUE, B.GREEN, all saturated and solid.
  No gradients, greys, pastels or thin outlines. Each scene has its own assigned ground colour and accents (see LOOKS.md);
  the ground is a full-screen solid fill. Contrast pairs: on WHITE use black/red/blue/green; on BLACK use white/yellow/red;
  on YELLOW use black/red; on BLUE use white/yellow; on RED use black/white. Never black on blue or red on black for key features.
- Size: the main subject fills 55-75% of min(w,h) when it is the focus (it can enter/exit smaller or off-screen).
- Big and simple: one or two focal objects, centered or slowly moving across. Smallest meaningful
  feature >= 3% of min(w,h). Strokes >= 1.5% of min(w,h). Size everything from m = Math.min(w,h).
- Animals/dinosaurs: bold solid silhouettes built from simple shapes (ellipses, rounded rects, triangles),
  black on white or white on black, with a big high-contrast eye (faces/eyes hold attention). Cute, friendly, never scary (no teeth-baring).
- Motion: slow and smooth. Max travel speed ~ 0.12 * w per second. Rotation <= 20 deg/s. Use sine easing.
  Gentle bobbing/breathing/blinking is ideal. The scene should evolve during its 35 s (e.g. enter, do 2-3 slow actions, exit).
- NO flashing: never invert/alternate large areas of the screen faster than once every 3 s; any big
  light/dark change must be a crossfade or slide of >= 1 s. No strobing stripes moving fast (stripe motion <= 1 stripe width per second).
- No text, no numbers on screen.
- Must handle any aspect ratio (phone portrait to 21:9 TV). Recompute geometry from w,h every frame or in setup.
- Performance: < 4 ms per frame; no per-frame object allocation storms, no getImageData, no filters/shadows.
- No audio in scenes. Voice lines, background music and animal sounds are played by the engine (sounds/<scene-id>.mp3).

## Checking your work
- `node --check scenes/<file>.js` must pass.
- `python3 build.py` then open `index.html?scene=<id>&autostart` to preview one scene (pinned, no timer).
