# The profile README's picture

`github.com/chrisJuresh/chrisJuresh` screenshots `chrisj.uk/portfolio` in light and dark
and shows the result on the author's profile. It lives in that repository, runs only when
asked, and fails there if this page is not the shape it crops. The `readme` Check takes
the same readings here, so a change that would break it fails before it lands.

## What it needs

| it reads | for |
| --- | --- |
| `.front-screen__col` | the text column, and the gutter either side of it |
| `.front-screen__slide` and the gap of `.front-screen__photos` | one photograph, a gap and three quarters of the next |
| the first `.front-screen__listing`, its `__heading` and second `__entry` | where the picture ends |
| `.fx > *` | the grain, which it turns off by emptying `data-fx` |
| `--paper`, `--paper-ink`, `--paper-ink-soft` | GitHub's own colours, put over the theme's |
| `localStorage["portfolio-theme"]` | the theme |

`2 * (1.75 * photograph + gap) - column` has to be **exactly 592**, which makes the
picture a whole number of device pixels per page pixel. Today that is a 432px column,
288px photographs and an 8px gap, and all four gutters come out at 80. Changing any of
them means changing the capture too.

It runs on Windows and checks that Georgia is installed.

## Taking it again

After a change to the first screen is live on `main`:

```bash
gh workflow run refresh-portfolio-preview.yml --repo chrisJuresh/chrisJuresh
```

It photographs the live site, so work that is only on `development` is not in it. That
command writes to another repository and its README: run it when the author asks.
