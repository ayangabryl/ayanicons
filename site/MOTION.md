# Motion: Ayan Icons gallery

Signature moment: the stage. One icon loops in all six styles at once, then hands over to the next icon, so the first screen shows the whole idea before anything is touched.

| Moves | Trigger | What moves | Duration | Easing | Explains | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| Stage icons | always, on load | each icon's own keyframes, looping | 1400ms per loop | cubic-bezier(0.6, 0, 0.22, 1) | every style carries the same motion | still icons, no rotation |
| Stage hand-over | every 3.6s, paused while pointed at | icons fade and shrink to 0.9, the next fades in | 260ms out, 360ms in | cubic-bezier(0.22, 1, 0.36, 1) | there are many icons, not one | off |
| Grid icon | hover or focus on its cell, or Loop | the icon's own keyframes, once | 1400ms | cubic-bezier(0.6, 0, 0.22, 1) | what you'd ship | still |
| Grid cell | hover; press | background fades in; icon presses to 0.94 | 200ms; 200ms | cubic-bezier(0.22, 1, 0.36, 1) | it opens | instant |
| Sheet | click a cell | rises 12px and scales from 0.98 as it fades in; backdrop fades | 320ms; 240ms | cubic-bezier(0.22, 1, 0.36, 1) | it sits above the grid | instant |
| Segments, tabs, copy | press | selection fills; press to 0.97 | 160ms; 120ms | ease-out | the choice took | instant |
