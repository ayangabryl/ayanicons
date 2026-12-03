# Motion: ayanicons landing page

Signature moment: the headline. It is written with four icons inside it, each in its own colour, and one plays at a time. Press one and it plays again, on every press. It is the one idle loop on the page.

| Moves | Trigger | What moves | Duration | Easing | Explains | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| Headline icon | every 2.4s, one at a time, while the hero is on screen and the tab visible; pointing at a word; pressing it (restarts on every press) | that icon's own keyframes, once | 1400ms | the icon's own curves | every icon moves, and answers a press | off |
| Open an icon | press its cell | the icon itself travels from the cell into the sheet and grows (View Transitions); the sheet fades in around it; closing sends it back | 420ms travel, 240ms fade | cubic-bezier(0.22, 1, 0.36, 1) | the sheet is that same icon, closer | the sheet opens with no travel |
| Grid icon | hover or focus on its cell, or Loop | the icon's own keyframes | 1400ms | the icon's own curves | what you'd ship | still |
| Style or colour change | press a style or swatch | each icon fades up from 0.8 scale, 9ms apart, capped at 360ms | 360ms | cubic-bezier(0.22, 1, 0.36, 1) | every icon took the change | instant |
| Copy | press copy | a check draws itself in front of "Copied" | 280ms width, 1400ms check | cubic-bezier(0.22, 1, 0.36, 1) | it worked | label only |
| Sheet | open an icon | rises 12px and scales from 0.98 as it fades in; on phones it slides up from the bottom; leaves in 160ms | 320ms in, 160ms out | cubic-bezier(0.22, 1, 0.36, 1) in, ease-in out | it sits above the grid | instant |
| Sheet icon | as the sheet opens; pressing the icon (restarts on every press) | the icon plays once, large | 1400ms | the icon's own curves | the motion, close up | still |
| Tabs, options | press | selection fills; panel fades up 4px; press to 0.97 | 160 to 240ms; 120ms | cubic-bezier(0.22, 1, 0.36, 1) | the choice took | instant |

| Sound | the Sound switch is on, and an icon's motion starts from a hover, a press or the sheet opening | the icon's sound starts with its motion; a new press restarts it | up to 1.9s | none | the motion can be heard; every icon has its own, scored to its keyframes | off with the motion |
