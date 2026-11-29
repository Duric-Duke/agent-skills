---
name: media-pipeline
description: Prepares photos and video for a website (web sizes, phone crops, compression, posters) and presents them well (slideshows, galleries with "show more", a full-screen viewer, video that loads only on play). Use when the owner uploads photos or videos, or asks for a slideshow, gallery, lightbox or video on the site.
---

# Media pipeline

Owners send phone photos (1–3 MB, WhatsApp-compressed, sometimes date-stamped) and phone videos (tens of MB). Visitors are often on mobile data. The job is to make every image light, sharp where it is shown, and loaded only when needed.

## 1. Look at every file first
Size and dimensions of each (`sips -g pixelWidth -g pixelHeight`, or `identify`). Read what is in the frame: banners, logos, signs, date stamps, faces. Spot near-duplicates and keep the better one. Decide where each photo serves best before converting anything (see the honest-content skill for people in photos).

## 2. Images
```bash
scripts/web-image.sh photo.png name            # writes name-1600.webp and name-800.webp
scripts/web-image.sh photo.png name 1280 800   # custom widths
```
- Two widths per photo: a large one (1280–1600) for full-width use and 800 for cards and phones. Never upscale: a 1280-wide original gets no 1600 version.
- Keep each file under about 200 KB; lower the quality setting for the rare heavy photo rather than shrinking it.
- **Full-bleed hero on phones**: wide photos stretched to a tall phone hero turn blurry. Cut a separate upright crop (about 4:5) centred on the people and serve it with `<source media="(max-width: 700px)">`.
- Crop date stamps and camera watermarks off before converting.
- Every `<img>` gets alt text describing what is shown, plus width and height; below the fold, `loading="lazy"`.

## 3. Video
```bash
swiftc -O scripts/encode-video.swift -o encode-video        # macOS, once
./encode-video input.mp4 output.mp4 850000                   # keeps the size, sets about 850 kbps
qlmanage -t -s 1280 -o . output.mp4                          # poster frame (then convert to webp)
```
- Re-encode at the original resolution with a lower bitrate; built-in presets often shrink the picture to 400 px. Elsewhere, `ffmpeg -i in.mp4 -c:v libx264 -b:v 850k -c:a aac -b:a 96k -movflags +faststart out.mp4` does the same.
- On the page, show only the poster and a play button with the length ("1 min 22 s"). Insert the `<video>` element when play is pressed, then move focus to it so keyboard users keep their place. Nothing downloads until then.
- Watch the opening frames: a title card often states the event's name and year.

## 4. Presenting many photos
- **Slideshow** (hero): fade every 5 seconds, a Pause button, no rotation under reduced motion, pause when the tab is hidden, first slide eager and the rest lazy. Check white text contrast on every slide, not just the first.
- **Gallery per event**: show the first three (one large, two small), then a "Show N more" button that reveals up to six at a time and moves focus to the first new item; hide the button when everything is shown.
- **Full-screen viewer**: a native `<dialog>` (Escape closes it and focus returns to the opener) with a counter ("2 of 4"), caption, previous/next buttons, arrow keys and swipe. Videos play inside it.
- **Adding more later**: one line per photo in the content file; galleries grow on their own.

## 5. Clean up
Delete image files nothing references any more, and check the build for broken image links (see the site-tests skill).
