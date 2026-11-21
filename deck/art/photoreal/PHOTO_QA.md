# Photographic review | Catalyst

The first four images were shown without process information to a fresh visual reviewer. The verdict for all four was **CGI**, not a photograph. That is the correct description of the finished work too. The aim was to remove the illustration vocabulary and earn the reflections, focus and surface detail photographically, not to misrepresent a fictional laboratory as real.

| Exposure | Defect in the first proof | Change made | How to use the final |
|---|---|---|---|
| H1 — work | The six blister pockets read as silver beads; a second cap doubled the hero-vial silhouette. | Modelled the thin PET wall at its physical thickness rather than scaling its thickness with the dome. Separated the matte capsule halves from the clear pocket, moved the rear vial laterally and reduced key fill. | The capsule seam, liquid meniscus and crimp lip carry the shot. Use it for context, not as evidence of a medication or patient. |
| H2 — core | A large frontal reflection erased the lens structure; the nearest cassette obscured the mount and the plinth clipped at the frame edge. | Rotated the base 32°, backed the camera off, changed the background to graphite, narrowed the softbox, introduced negative fill and added a return linked only to the glass. | The lens and its mount separate. The orb remains a deliberately invented instrument, not a commercial product. |
| H3 — gates | The framing cropped out the architecture, leaving a flat pattern of lamps. The blind reviewer suggested opening a leaf. | **Rejected opening it.** Stepped the camera back and across the row, added background observation panes, floor joints and a physical bar to each leaf. Engaged bolt, keeper and amber state remain fixed. | The repetition still reads as a purpose-built CGI set. Use S7 when the important detail is who controls the switch. |
| H4 — cockpit | The bezel and keyboard were cropped; screen contrast read as an insert pasted into a bright room. | Reframed to include the bezel, full keyboard and base; added an actual spine opening, pen, vial context and off-axis glass reflection. The screen is the real approved capture, not a drawn mock-up. | Avoid reading body text off the oblique monitor. Switch through A3 to the actual 1080p interface. |

## Inserts and silhouettes

- The first release insert cut off the departing cassette. The matching camera was widened and the release exposure tracks focus to the displaced pod. The docked and released forms share geometry, position and lighting.
- The first receipt was too much like blank till paper. Added machine-collation marks and a discreet glass evidence ticket; neither mark nor code purports to be a real audit record. Tray repetitions were also broken with missing tubes, fill heights and collars; the rack is not a literal count of 900 items.
- The first transparent gate came out brown: the studio environment was visible *through* the glass. A proper transparent-glass film pass now lets the slide background transmit while edge highlights and the closed interlock survive. Every plain silhouette clears all four edges and has a genuine alpha channel. Every shadow variant adds distinct partial-alpha pixels outside the plain silhouette. Do not mix shadow and non-shadow series halfway through a Morph.
- Supporting images and both poses of every object were compared on a contact sheet with graphite/checker backgrounds. Inspect the `qa/release` sheets in the deck delivery.

## Motion review

- All five films first had a native 1280×720, 8 fps draft at real program duration. Final delivery is full 1920×1080p24. The gate push is camera-only. The oscillating cassette is the only reversible loop; do not loop the switch to the live interface.
- A4: the first draft let the right-front ticket almost hit the lower edge mid-morph. Raised the camera 34 mm along the middle of its arc, without moving either endpoint. Reduced cover-glass reflection over the gate text. These are four actual shape keys, not a cross-fade between before/after stills.
- A5: axial metering showed the original near and far focus points differed by less than 1 mm despite appearing far apart in the composition. Reset the near mark to the front pocket. The end remains the shoulder/label of the hero specimen vial; the camera does not zoom.
- A3: the framing equation and projection of all four active-area corners are checked in Blender. The last approach progressively transfers optical colour to the tracked ungraded capture. The final hold of the PNG sequence equals the source; H.264 is verified separately because chroma subsampling is not lossless.

## What the render checks do and do not prove

Real geometric edge breaks and thin/thick interfaces, anisotropic micro-relief, roughness breakup, guided denoise, shallow physical lens focus, a CC0 unclipped HDR environment plus softboxes. The beauty finish uses AgX, weak glare, minute dispersion, vignette and restrained grain. The widget uses a localized handling trace, not dirt across a clinical bench. Whites are neutral and lights small. The captured UI can have additional colours because it is genuine evidence, not part of the physical palette. No invented caption is embossed on the set.

- Native project check: all 452 mesh/curve set objects in the reopened gate film have no animated hardware or animated parent. Only the camera/lens changes.
- Handoff check: source-identical PNG SHA-256 `3512d10dd47164a61459b4a7871e22fb1d6f10ac67950d884f29952970dd96a7`; the decoded H.264 tail measured 1.844/255 mean absolute RGB error (35.94 dB PSNR).

- Inspected all 600 presentation frames on five full-sequence proof boards. Across 446 distinct physical poses, 442 rendered within 15 seconds. Four frames in A1 took 15.4–31.3 seconds; the 5.74 s A1 mean does not imply an absolute 15 s cap. All five H.264 finals were decoded end to end.
- All four native widget shape-key weights are 0.500 at frame 50. The finished A1 loop boundary has a mean decoded RGB step of 0.386/255.
- Final matte pass: optical finishing is applied to the beauty while the unwarped Cycles alpha is restored for clean compositing. All 44 RGBA files were checked, including the physical → real-component pairs; the narrowest plain silhouette margin is 42 pixels.

In the physical widget, **123 is the number of graph nodes in the captured Starfield**, not the number of trials or sites.

The films have no recorded audio by design and do not operate the interface. There are no real clinical outcomes, physical devices, medical decisions, approvals, external sends or connections to production systems. **Illustrative CGI render; synthetic data.**
