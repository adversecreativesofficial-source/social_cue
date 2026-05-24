# Brand reference

Source-of-truth images that drive the visual language of the app.

| File                   | What it is                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `social-cue-logo.png`  | The "THE SOCIAL CUE." stamp-card logo. Six stamps over a chunky condensed wordmark. Defines the palette and the perforated-card aesthetic.                          |
| `floor-reference.jpeg` | Photo-real top-down floor plan provided by the owner. Used to inform desk-top layout: board strip on top, pool tables in the middle, PS4 private room on the right. |

The runtime logo (used in the header and login screen) is an SVG re-draw of the stamp grid, lives at `src/components/brand/Logo.tsx`, and is the only place the bitmap PNG should be needed (during initial development as a reference).
