# Boby

Funny block-style stories for the YouTube channel @BobysGang. Every story starts with "In this world" and one crazy rule. The bot does everything by itself:
it takes a story (`scripts/`, and after the last one it writes its own), records the narrator, films it in a 3D city that is drawn by code, adds music and
sounds, makes the thumbnail and posts it at its time.

- `SHOW_GUIDE.md` - the owner's rules
- `config.yaml` - how many videos, how long, when, and if posting is on
- `scripts/` - the stories: what is said, and which picture is shown
- `studio/` - the city, the people, the things and the cameras
- `engine/` - the bot

**Buttons (Actions):** "Make a Short by itself" with day `sample` and a story number saves a video in Drive to watch, and never posts it. "Check the keys" tests every login.
