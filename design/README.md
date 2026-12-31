# design/

What makes the pictures under `portfolio/img/`. Nothing here is deployed.
`docs/agents/recapture.md` says when to run what.

| folder | makes |
| --- | --- |
| `photos/` | the strip (`photos/`), the gallery's stacks (`stacks/`) and the closing picture. `picks.json` names every photograph |
| `scene/` | St Paul's and the London Eye, cut out of their skies and lit for day and night; the moon, the stars and the grain |
| `captures/` | the apps, photographed as they run |
| `og/` | the social card |

`sources.py` finds an original by content hash in the photo vault on the author's
machine, or by camera number in the main checkout's ignored `portfolio/photos/`.
Scratch files go to `design/work/`, which is ignored. The Python needs Pillow,
numpy and OpenCV.
