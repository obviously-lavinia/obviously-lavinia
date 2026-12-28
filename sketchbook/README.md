# Sketchbook

Add each sketch to `entries.json` and place its files under `/assets/sketchbook/<entry-id>/`.
The feed is sorted newest-first and appends five entries whenever "Load more" is clicked.

## Example entry

```json
{
  "id": "2027-01-02",
  "date": "2027-01-02",
  "description": "Optional one-line description for the entire sketch.",
  "media": [
    {
      "src": "/assets/sketchbook/2027-01-02/01.webp",
      "type": "image",
      "ratio": "1/1",
      "alt": "Describe the image."
    },
    {
      "src": "/assets/sketchbook/2027-01-02/02.mp4",
      "type": "video",
      "ratio": "1/1",
      "alt": "Describe the animation."
    }
  ]
}
```

- `id`: unique, stable URL identifier; append a short suffix if posting twice on the same day.
- `date`: YYYY-MM-DD. Shown as YYYY.MM.DD.
- `description`: optional; omit or leave empty when not needed.
- `media`: one or more images or browser-compatible videos. Gallery controls appear only for multiple items.
- `ratio`: `1/1`, `3/4`, or `4/3`. Images are never cropped automatically.
- Videos: optional `poster`, `autoplay` (defaults to true when visible, muted), or `loop` (defaults to true). Native controls remain available.
- Individual sketches: `/sketchbook/?entry=2027-01-01`.
  This URL opens just the selected sketch; social preview metadata is shared by the sketchbook page.

For local testing, run `python3 -m http.server 8000` from the repository root and visit `http://localhost:8000/sketchbook/`.
