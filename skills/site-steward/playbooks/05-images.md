# Images

## Sizes and formats

- Hero: 1600 px wide desktop + 900 px phone (`<picture>` with `media="(max-width: 700px)"`), WebP around quality 72, 70–170 KB each.
- Cards: 1200 px wide, quality ~74, ~60 KB. Logos: about 3× their displayed size.
- Convert with `sips -Z <px> in.jpg --out tmp.jpg && cwebp -q 72 tmp.jpg -o out.webp`. Keep camera originals out of the site.
- Always set `width`/`height`; `loading="lazy"` below the fold; `fetchpriority="high"` on the first hero image only.
- New filenames for new images (`logo-workshop-v2.webp`) beat overwriting: no stale caches, easy rollback.
- If a CMS keeps a list of replaceable photos, add the new image keys to it.

## Logos with a solid background

`node tools/cutout.mjs in.png out.png` flood-fills the background from the edges (so white inside the artwork survives), feathers the edge, un-mixes the background colour from edge pixels, and trims to the artwork. Convert JPEG to PNG first (`sips -s format png`). Check the result zoomed in (`--force-device-scale-factor=3`) on the real header colour.

## Fitting photos to their place

- Landscape photos in a narrow upright panel become slivers; put them on top of the card in a wide frame (`aspect-ratio:16/10`) or beside the text at 45% width.
- Use `object-position` per photo to keep the subject and any **watermark** whole; a half-cut brand watermark looks like a mistake. Anchoring `100% 100%` keeps a bottom-right watermark in frame.
- Captions go where they do not cover faces.
- Hero text needs a dark gradient behind the text column that holds on every photo; outlined buttons get a translucent dark fill.
- Drop a soft or upscaled photo rather than stretch it across a hero.

## Slideshows

First slide in the HTML; the rest added by script after load (`data-slides` JSON on the container, so each page lists its own photos); fade with `opacity`; a Pause button (`aria-pressed`, label swap) placed after the headline in reading order and aligned with the text column; no rotation under `prefers-reduced-motion`; pause when the tab is hidden; inactive slides `aria-hidden`.

## Getting the owner's photos

- Google Maps photo links contain the image URL after `!6s` (URL-encoded) and the original size after `!7i<width>!8i<height>`. Request `<base>=w<width>-h<height>-k-no` for full size (`tools/gmaps-photo.py`). Download only links the person gives you, one by one.
- Better: the owner downloads originals from their Google Business Profile.
- Street View imagery belongs to Google and stays off the site; customer-uploaded photos belong to the customers. The owner's watermarked photos are theirs to use.
- Name files by what they show (`workshop-07-spray-painting.jpg`) and make a contact sheet so the person can choose.
