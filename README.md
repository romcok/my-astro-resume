# My personal page

The source of [resume.romcok.com](https://resume.romcok.com), built with [Astro](https://astro.build). No UI framework, only HTML, CSS and a few small scripts.

![The example page](./assets/screenshot.png)

## Make it yours

The repository holds only an example person. Your own texts and pictures live in the folder `my`, which Git ignores, so they never end up in your public repository.

```bash
cp -r example my
```

Then change the files in `my`. The page is built from `my` when it exists, otherwise from `example`.

| File            | What it is                                                                    |
| :-------------- | :---------------------------------------------------------------------------- |
| `content.ts`    | All texts and links                                                           |
| `portrait.webp` | Your portrait, 726 x 1196 px, cut out with a transparent background           |
| `dots.webp`     | The dots around the portrait, 1035 x 1389 px, transparent                     |
| `badge.png`     | The badge in the corner                                                       |
| `title.svg`     | The big heading as a drawing, it is what gives the letters their soft corners |
| `share.jpg`     | The picture shown when somebody shares the link, 1200 x 630 px                |

The moving network behind the panels is in `src/scripts/network.js` and the chat in `src/scripts/chat.js`, its talks are part of `content.ts`. The drawings of the projects are in `src/scripts/scenes.js` and `src/components/scenes`. The glass buttons on the portrait are a WebGL shader in `src/scripts/glass.js`, browsers without WebGL 2 get a plain CSS version. Printed or saved as PDF, the page turns into a plain one page resume, see `src/styles/print.css`.

## Commands

| Command            | Action                                              |
| :----------------- | :-------------------------------------------------- |
| `pnpm install`     | Installs dependencies                               |
| `pnpm run dev`     | Starts a local server at `localhost:4321`           |
| `pnpm run build`   | Checks the types and builds the site into `./dist/` |
| `pnpm run preview` | Shows the built site locally                        |
| `pnpm run deploy`  | Builds the site and puts it on Cloudflare           |

You need Node 22.23.4 or newer.

## Deployment

The build is a plain static site, so any static hosting will do. `wrangler.jsonc` is ready for Cloudflare Workers: change `name` to your own and run `pnpm run deploy` on the computer where you have your `my` folder. A build started from the repository itself would publish the example.

## License

The code is released under the [MIT License](./LICENSE.md).
