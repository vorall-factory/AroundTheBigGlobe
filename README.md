# Around the Big Globe (engine on DFZ-Supercharged)

Educational travel channel: the cheapest and best places to retire, live or move abroad, hidden tribes and cultures,
and things people don't know about the world.

**Every day:** a 10-15 minute video at 5:00 AM New York + a Short 2 hours later, made the evening before (8:47 PM).

## How a video is made
1. **Topic** - searches YouTube for travel videos with **1,000,000+ views** and picks a similar subject (never a copy, never a repeat).
2. **Facts** - only facts the writer is sure of; money as rounded ranges and "prices change" (Google Search research is off: free Gemini plan).
3. **Script** - warm American narrator (Kokoro "am_michael"), easy words, honest pros and cons, every people told with dignity.
4. **Pictures** - every scene tries, in order: Pixabay video clip of the place -> Pixabay photo -> Flux picture
   (own Cloudflare account) -> map / number card / globe drawn by code. A video is never stopped for a missing picture.
   No clip or photo is used in two videos. Pixabay results must be tagged with the right place.
   **Relevance guardrail:** before any clip or photo is used, Gemini LOOKS at the top results next to what the narrator
   is saying and accepts only footage that clearly fits (same subject, right place) - never random animals, a dump,
   an unrelated street or another country. If nothing fits, the scene gets a Flux picture made for it, or a map.
   If Gemini can't look, a strict rule applies: tags must name the place AND the subject.
5. **Thumbnail** - big Pixabay photo of the place (checked by Gemini too) -> Flux -> best picture from the video -> map.

## Secrets (Settings -> Secrets and variables -> Actions)
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (DFZ-Supercharged), DRIVE_REFRESH_TOKEN, YT_REFRESH_TOKEN (Around the Big Globe
channel), GEMINI_API_KEY, PIXABAY_API_KEY, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN (the channel's own Cloudflare account).

## Buttons (Actions -> Around the Big Globe daily video -> Run workflow)
test (preview, no upload) - check (test every login) - publish_now - normal - remake.
