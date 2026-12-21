# Tuners the Editor replaced

`pnpm editor`'s **Bakes** surface does what these pages did. The three left here
each hold a preview the Editor does not have, and are kept until the author decides
they are not worth keeping.

| file | what only it does | state |
| --- | --- | --- |
| `plinth-studio.html` + `.py` | shows which rectangle of a photograph lands on the marble block before anything is rendered, caches maps per photograph, and writes the chosen stone into the Projects Panel's `tokens.css` | works, apart from its framed preview of the page |
| `plinth-tuner.html` | a GLSL preview of the procedural marble, beside the baked plates | works, apart from its framed preview; its procedural material is out of step with `build-slab.py` |
| `plate-tuner.html` | runs the corner photographs' grade in a canvas, live | broken: it looks for `plate-source.webp` and `plate-source.json` beside itself, and they are in `design/plate/` |

`plinth-studio` is its own server:

```bash
python design/legacy/plinth-studio.py
```

The other two open through `run.bat` in the repository root, at
`/design/legacy/<page>.html`. `pnpm dev` does not serve `design/`.

**Do not paste what they print.** `plate-tuner.html` and `plinth-tuner.html` still
print blocks of Python for the generators. The generators read their numbers from
`design/bake/<name>/` now, so a pasted literal would replace a lookup. Read the
pages for what they show and change the number in the Editor. The glass settings
`plinth-tuner.html` exports were for `design/glass-tuner.html`, which is deleted.
