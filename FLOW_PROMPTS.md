# One Google Flow prompt for the scroll story

Generate **one 8-second video** in Google Flow. The site plays it frame by frame as you scroll: forward when you scroll down, backward when you scroll up.
The headlines ("1. Soft starts here.", "It all comes together.") are added by the website, so the video has **no text**.
The background must stay the page's cream (`#f7f1e8`) the whole time so the frames blend into the page with no cut-out step.

## The prompt (Flow → Text to Video, Veo, 16:9, 8 s)

> Soft, dreamy premium baby-brand commercial, one continuous shot with no cuts, locked-off camera that never moves or zooms, 50mm lens, straight-on, subject always centred and filling about 40% of the frame width, top third of the frame always empty background. Seamless matte warm cream studio background (#f7f1e8) that never changes colour, soft diffused window light from the upper left, very gentle shadows, pastel colours: powder blue, blush pink, sage green, oat. Slow-motion feel, calm and airy. No text, no logos, no hands, no people, no babies.
>
> **0–2 s:** In the centre, a single fluffy white cotton boll on a short dry stem slowly opens in slow motion; soft wisps of cotton fluff lift off and float upward like a small cloud.
>
> **2–4 s:** The floating cotton fluff twists and spins into one continuous strand of soft blush-pink and powder-blue yarn that loops gracefully through the air in slow spirals.
>
> **4–6 s:** The yarn knits itself, row by row, into a tiny short-sleeved powder-blue organic cotton baby onesie with three small snap buttons, floating upright in the centre of the frame.
>
> **6–8 s:** The onesie settles onto a small natural wooden hanger. A sage-green knit baby bonnet floats down and lands to its left and a pair of soft oat-coloured knit booties lands to its right, all hanging still at the same height. A few cotton wisps drift past. The final frame holds still.

### If you want more control (optional)
- **More consistent look:** generate a first image (the cotton boll) and a last image (onesie, bonnet and booties on the cream background). Use **Frames to Video** with them as start and end frames and paste the same prompt.
- **Missed or rushed beats:** generate 3–4 takes and keep the best, or use **Extend** in Scenebuilder to continue from the last good moment with only the remaining part of the prompt.
- **Background drifts away from cream:** add "the background colour is identical in every frame" to the first paragraph.

## From video to scroll frames

Save the video as `story.mp4` in this folder, then:

```bash
mkdir -p assets/frames && ffmpeg -i story.mp4 -an -vf "fps=24,scale=1600:-1" -c:v libwebp -quality 75 assets/frames/%04d.webp
```

```bash
echo "{\"count\": $(ls assets/frames/*.webp | wc -l), \"ext\": \"webp\"}" > assets/frames/manifest.json
```

Reload the page: the canvas story replaces the drawn fallback. If a headline sits on the wrong moment, change the `data-to` values on the `.beat` elements in `index.html` (each is the scroll point, 0–1, where that headline ends).
