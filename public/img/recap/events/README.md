# Sankhya event photo library

Each scheduled event has a folder. Drop camera originals (JPG or HEIC) into it: they stay local and git-ignored. Add them to FRAMES in scripts/build_recap_photos.py (portrait shots go two or three to a frame) and run `python3 scripts/build_recap_photos.py` to write the 960 and 1600 px WebP frames.

Register chosen photographs in recap.photos in src/data.js using eventId, src, srcset, width, height and alt. Event names, days, categories and descriptions come from recap.events; they appear below the film, never over the photos.

Only registered, real photographs appear. Empty event folders do not generate placeholders or duplicate frames.

| Event | Folder | Day |
| --- | --- | --- |
| GreenScreen | greenscreen/ | Day 02 |
| SurReal | surreal/ | Day 02 |
| ResoNation | resonation/ | Day 02 |
| Crew Sync | crew-sync/ | Day 03 |
| Pulse | pulse/ | Day 03 |
| The Loud Lounge | the-loud-lounge/ | Day 02 |
| Re: Vogue | re-vogue/ | Day 03 |
| There's No Planet B | theres-no-planet-b/ | Day 02 |
| Visualising the Field | visualising-the-field/ | Day 01 |
| Waste Renaissance | waste-renaissance/ | Day 03 |
| The Carbon Inheritance | the-carbon-inheritance/ | Day 03 |
| The Showdown | the-showdown/ | Day 03 |
| Conference | conference/ | Day 01 |
| Voices Behind the Data | voices-behind-the-data/ | Day 01 |
| Loop Lapeta | loop-lapeta/ | Day 02 |
| Aftermovie Screening | aftermovie-screening/ | Day 02 |
| Stalls (mela ground, no event entry) | stalls/ | — |
