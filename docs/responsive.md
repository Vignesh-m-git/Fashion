# Responsive Implementation

## Breakpoints

| Name | Width | Changes |
| --- | --- | --- |
| Base (mobile) | < 720 px | Nav becomes a drawer, single column everywhere, cards 1-up, footer 1-up, hero skip moves to bottom-right |
| Tablet | 720–1024 px | Cards 2-up at ≤ 1024 px, sticky explorer info column released, two-column footer |
| Laptop / desktop | > 1024 px | Full asymmetric grids: collections 7/5 then 4/4/4, editorial 7/5 then 4/4/4, two-column story, craft, explorer and enquiry |

These are the only media queries. Type and spacing use `clamp()` so they scale between breakpoints without extra rules.

## Mobile is a designed experience, not a reduced desktop

- **Nav**: the desktop link row is replaced by a 44 px toggle that opens a right-side drawer (`min(82vw, 360px)`). The drawer is closed by Esc or by selecting a link.
- **Hero**: the camera moves back (`z = 12.5` in portrait) so the whole fabric fits. The headline wraps by word. The skip control moves above the scroll cue to avoid overlap.
- **Explorer**: the stage keeps 4:5 and the view tabs wrap. Hover zoom is replaced by a tap-to-zoom button, because `pointermove` on touch is ignored by design. The specs grid becomes one column.
- **Editorial**: all tiles stack. Each tile keeps a minimum height so the photo has room.
- **Enquiry**: form rows become one column. Inputs are 16 px font to avoid iOS zoom on focus.
- **Touch targets**: buttons are at least 44 px high, and view tabs have padding of 8×13 px.

## Low-power devices

From `detectCapabilities()`:

| Condition | Effect |
| --- | --- |
| Save-Data on, ≤ 2 GB RAM, ≤ 2 cores, or no WebGL2 | `tier: low`. Hero uses 48×29 segments, `maxDpr 1`. The craft scene is skipped. The CSS fallback stays. |
| Coarse pointer or ≤ 4 GB RAM / ≤ 4 cores | `tier: mid`. `maxDpr 1.5`. |
| Sustained FPS < 45 (2 s window) | Render scale drops to 70%. |

No particle systems are used, so "reduce particle counts" is not applicable. Static image sequences are not needed because the fabric is one shader plane.

## Testing status

- Layout was reviewed from the CSS rules and breakpoints. It was not rendered in a browser in this sandbox.
- Mobile performance on real devices has **not** been tested. This is a launch blocker. See `performance-report.md`.
