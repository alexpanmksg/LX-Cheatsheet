# LX Cheatsheet: Linux Fundamentals

**Live site:** https://alexpanmksg.github.io/LX-Cheatsheet/

A Linux cheatsheet for beginners, one page per topic, with a **real Alpine Linux 3.19 machine that runs in your browser**. It uses the [Bit Lab](https://github.com/alexpanmksg/Bit-Lab) design system and the same layout as [PY Cheatsheet](https://github.com/alexpanmksg/PY-Cheatsheet): pick a section in the left menu, read it in the main panel.

## What's in it

| # | Section | # | Section |
|---|---------|---|---------|
| 01 | Command anatomy | 10 | Permissions and sudo |
| 02 | Who and where am I | 11 | Installing software |
| 03 | Getting help | 12 | Processes |
| 04 | Paths and cd | 13 | Networking |
| 05 | Listing and finding | 14 | Logs and pipes |
| 06 | Reading with cat | 15 | Searching with grep |
| 07 | Create, copy, move | 16 | Counting with wc |
| 08 | Reading a session | 17 | head and tail |
| 09 | Users and accounts | 18 | awk, sort, uniq |
| ▶ | **Sandbox** | | |

Each section has a quick-reference table, worked examples with their output (in orange), and a "Watch out" list of common mistakes. The content follows the NX201 Linux Fundamentals module books (Intro to Linux, Linux Commands, Text Manipulation).

**Sandbox:** Alpine Linux 3.19 (32-bit x86) running in [v86](https://github.com/copy/v86), an x86 emulator compiled to WebAssembly, with an [xterm.js](https://xtermjs.org/) terminal.

- Everything runs in your browser tab. GitHub Pages only serves the files.
- The site restores a snapshot of an already-booted machine, so it's ready in seconds. The first visit downloads the snapshot; after that it's cached.
- You're logged in as `student`. Every lab user's password is their own name (`student`, `tc`, `diana`, `bob`, `grace`, `eve`, `linuxsec`); root's is `toor`.
- Practice files: `~` (field notes, forensics cases, the maze, `RunMe.zip`, files named `-` and `my notes.txt`), `/home/tc/3/f1…f29`, and the logs in `~/logs` (`auth.log`, `auth2.log`). All made-up data.
- GNU tools (coreutils, grep, gawk, procps, util-linux, net-tools, iproute2), `sudo`, `man` pages, `nano`, `less`, `cmatrix`.
- Every example has a **Try it** button that types the command into the sandbox and runs it.
- **Reset** gives you a fresh machine. Nothing is saved between visits.
- On phones there's a command box with Tab, ↑ and q keys under the terminal.

Differences from the course's Kali machine:

- **Packages:** Alpine uses `apk`, not `apt`. Typing `apt` or `apt-get` explains the `apk` equivalent. The course tools are preinstalled.
- **Internet:** limited. The browser lets the machine download only files from this site (for example `wget http://alexpanmksg.github.io/LX-Cheatsheet/lab/auth.log`); `ping` and other sites won't work.
- **`hostname -I`:** Alpine's `hostname` lacks `-I`, so the sandbox adds a small wrapper (`/bin/hostname`) that prints every non-loopback address, like Kali.

## Quick start

You need [Node.js](https://nodejs.org/) 22 or newer. Building the sandbox also needs Docker and Python 3.

```bash
npm install
npm run sandbox:build    # Alpine image → public/alpine/ (needs Docker, a few minutes)
npm run dev              # http://localhost:5173/LX-Cheatsheet/
npm test                 # content shape tests (Vitest)
npm run check:snippets   # runs every example in the sandbox and compares the output
npm run build            # production build into dist/
npm run preview          # serve the production build
```

## Project structure

```
index.html                  Page shell, fonts, #root
vite.config.js              Vite + Vitest config (base path /LX-Cheatsheet/)
src/
  App.jsx                   Layout (sidebar + main panel), hash routing (#/grep)
  content/sections.js       ALL cheatsheet text and examples: edit this to change content
  content/sections.test.js  Shape tests for the content and the highlighter
  components/
    Sidebar.jsx               Logo, section tabs in groups, credits
    SectionView.jsx           Quick reference, examples, "Watch out"
    CodeBlock.jsx             Read-only highlighted shell commands
    shellTokens.js            The shell highlighter
    RichText.jsx              `backticks` → inline code
  sandbox/
    Sandbox.jsx               v86 + xterm.js, Reset, Try it, phone input
    config.js                 v86 settings shared with the build and check scripts
  styles/
    global.css                Bit Lab tokens and classes, then this site's additions
    mobile.css                Phone layout (≤ 760px)
sandbox/
  Dockerfile                Alpine 3.19 i386 + packages + lab seed
  files/seed.sh             Lab users, files, logs and services
  build.sh                  Docker image → v86 9p filesystem → snapshot
  tools/                    fs2json.py, copy-to-sha256.py from v86 (BSD-2-Clause)
scripts/
  gen-lab-data.mjs          Generates auth.log, auth2.log and the login history (seeded, same every run)
  build-state.mjs           Boots the image in v86 and saves public/alpine/state.bin.zst
  vm.mjs                    Runs the snapshot headless in Node
  check-snippets.mjs        Checks every example's output in the snapshot
public/
  v86/                      SeaBIOS + VGA BIOS (LGPL-3.0)
  lab/auth.log              The log the sandbox can download
  alpine/                   Built by sandbox:build (not in git)
.github/workflows/deploy.yml  Builds the sandbox and site, checks examples, publishes to Pages
```

## Editing content

Everything the cheatsheet says is in [`src/content/sections.js`](src/content/sections.js). Each example's `out` must be exactly what the sandbox prints. Run `npm run check:snippets` after an edit; `npm run check:snippets -- --fix` writes the real output in for you (read the diff). Mark examples whose output changes every run (times, PIDs, downloads, full-screen programs) with `check: false`.

To change the machine itself (packages, users, practice files), edit `sandbox/Dockerfile` or `sandbox/files/`, then `npm run sandbox:build` and `npm run check:snippets`.

## Deployment

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): tests, sandbox build, snippet check, site build, publish to GitHub Pages. In the repo settings, Pages → Source must be **GitHub Actions**.

## Credits

Built by Alex Pan. Emulator: [v86](https://github.com/copy/v86) (BSD-2-Clause). BIOS: [SeaBIOS](https://www.seabios.org/) (LGPL-3.0). Terminal: [xterm.js](https://github.com/xtermjs/xterm.js) (MIT). OS: [Alpine Linux](https://alpinelinux.org/).
