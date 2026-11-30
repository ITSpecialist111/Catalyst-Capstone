# Media: my Dragon's Den final

Stills and a 20-second excerpt of me presenting Morgan at the final of the EMEA Dragon's Den AI Agent Challenge, an internal Microsoft event judged by leaders from across EMEA. I was one of three finalists.

This file is the Markdown record of every asset in this folder, so the content survives if a binary cannot be opened.

## Source

- **Recording:** "4581_Microsoft Dragon's Den Filming_Finale_V2", version 1, 24 min 45 s, 1920 × 1080, shared with me as a Vimeo review link with downloads enabled. The recording itself is not in this repository.
- **My segment:** 12:13 to 17:47 (a to-camera interview 12:13 to 12:36, the pitch 12:36 to 16:46, questions 16:46 to 17:47).
- **What I use:** only shots in which I am alone in frame, and only my own words. No judge, other finalist or audience member is shown, named or quoted.

## Files

| File | What it is | Taken from |
|---|---|---|
| `dragons-den-clip.mp4` | 20-second excerpt, 1280 × 720, H.264 and AAC, about 3.4 MB | 13:35.72 to 13:55.30, on camera from cut to cut |
| `dragons-den-clip.vtt` | Verbatim captions for the excerpt | Word-level transcript of the same span |
| `dragons-den-poster.jpg` | Poster for the excerpt and the still on sheet 4: on stage, smiling, one hand open | 13:38.50, inside the excerpt |
| `graham-hosking-headshot.jpg` | Square headshot, warm smile, 900 × 900 | Interview, 12:28.77 |
| `graham-hosking-headshot-192.jpg` | The same headshot at 192 × 192, for the web edition | Interview, 12:28.77 |
| `graham-hosking-headshot-alt.jpg` | Alternative square headshot | Interview, 12:31.10 |
| `graham-hosking-on-stage-smile-16x9.jpg`, `-4x5.jpg` | On stage, relaxed, smiling, holding the clicker | Pitch, 12:57.61 |
| `graham-hosking-on-stage-presenting-16x9.jpg`, `-4x5.jpg` | On stage, open hands, mid-explanation | Questions, 16:58.22 |
| `graham-hosking-on-stage-warm-16x9.jpg`, `-4x5.jpg` | On stage, broad smile, hands together | Questions, 17:05.72 |

I chose the stills for a natural expression: every frame of my solo shots was scored for eyes open, mouth relaxed or smiling, head roughly towards the camera and a sharp face, and I checked the shortlist by eye. The excerpt and its poster crop the right 3.4% of the frame, where the edge of the presentation screen shows.

## The excerpt

One passage, on camera throughout. A card at the top right names me and the event from 0.6 to 4.8 seconds.

Transcript (verbatim):

> This is all just due to process drag, so we can effectively use Morgan to be in the loop and understand the entire process. We wrap, govern, and ensure that Morgan understands our process, but also work with the existing agent and our assets and our tools in order to call out for specific tasks.

Why this passage: it is the distinction sheet 4 draws, in my voice, in front of EMEA leaders. An assistant answers requests on someone's behalf; Morgan was built to understand and run a whole process, and to call on existing agents and tools for specific tasks.

## Rules for use

- **No passage about Morgan's approval controls or safeguards.** I leave out 14:20 to 14:41 ("autonomous internally, gated externally ... a human in the loop to authorise that request") and 16:16 to 16:37 ("a reusable chassis with ... the governance, the human in the loop, and all the security built in"). The paper describes the August audit of the ECIF Director fork and keeps it apart from the Dragon's Den build; a promise of those controls on camera would join the two. The second passage also calls my SDK "Microsoft CorpGen", which it is not.
- **No demonstration screens.** Morgan's screens in the recording carry an internal confidentiality marking and the names of real companies in demonstration cases.
- **Evidence.** The paper's labels do not change. E3 is the Dragon's Den submission in Morgan's repository history; E18 is my own record of the outcome and the feedback. The full recording shows the three finalists and the result, but not the feedback I record in E18, and this excerpt shows only my pitch.
- **Permission.** The event team's agreement to reuse the stills and the excerpt comes before anyone sees them; I record it here. Anything public also waits for release approval and the intellectual-property review.
- **Permission record:** given. On 30 November 2026 I confirmed that the event team has given permission to use the Dragon's Den stills and video. Keep their written confirmation with this record, and check that it covers public use before anything from the recording goes outside Microsoft.

## How the excerpt was made

`../build/make-clip.py` rebuilds the excerpt and its poster from the recording with FFmpeg: `python make-clip.py <recording.mp4> <out.mp4> [poster.jpg]`. The cut points sit on the camera cuts, and the captions come from a word-level transcript made on this machine (faster-whisper `small.en`); no audio left the machine.
