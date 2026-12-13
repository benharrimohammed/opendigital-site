# Higgsfield assets

Drop renders here using the slot ids from `src/data/higgsfieldAssets.ts`.
Missing files fall back automatically (video → poster → animated placeholder).

```
video/<slot-id>.webm     preferred (VP9 / AV1)
video/<slot-id>.mp4      H.264 fallback (Safari / iOS)
posters/<slot-id>.jpg    still frame, shown while loading, on reduced motion and on data saver
```

| Slot id              | Mode  | Aspect | Section            |
| -------------------- | ----- | ------ | ------------------ |
| hero-core            | loop  | 16:9   | Hero background    |
| hero-depth           | scrub | 16:9   | Hero scroll descent|
| mission-signal       | loop  | 4:5    | Mission figure     |
| work-atlas-pay       | loop  | 16:10  | Work · P-01        |
| work-souk-ai         | loop  | 16:10  | Work · P-02        |
| work-nova-launch     | scrub | 16:10  | Work · P-03        |
| work-tanja-mobility  | loop  | 16:10  | Work · P-04        |
| contact-beacon       | loop  | 1:1    | Contact info panel |

## Encoding tips (ffmpeg)

Loops, small and silent:

```
ffmpeg -i in.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 34 -vf scale=1600:-2 video/hero-core.webm
ffmpeg -i in.mp4 -an -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart -vf scale=1600:-2 video/hero-core.mp4
```

Scrub clips need frequent keyframes or seeking will stutter:

```
ffmpeg -i in.mp4 -an -c:v libx264 -crf 22 -g 1 -pix_fmt yuv420p -movflags +faststart -vf scale=1600:-2 video/hero-depth.mp4
```

Poster from the first frame:

```
ffmpeg -i video/hero-core.mp4 -frames:v 1 -q:v 3 posters/hero-core.jpg
```
