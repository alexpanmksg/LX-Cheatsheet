# LX Cheatsheet: Linux Fundamentals

**Live site:** https://alexpanmksg.github.io/LX-Cheatsheet/

A Linux cheatsheet for beginners, one page per topic, with a **real Alpine Linux 3.19 machine that runs in your browser**. It uses the [Bit Lab](https://github.com/alexpanmksg/Bit-Lab) design system and the same layout as [PY Cheatsheet](https://github.com/alexpanmksg/PY-Cheatsheet): pick a section in the left menu, read it in the main panel.

## What's in it

| # | Section | # | Section |
|---|---------|---|---------|
| 01 | Command anatomy | 11 | Special bits and ACLs |
| 02 | Who and where am I | 12 | sudo and su |
| 03 | Getting help | 13 | Installing software |
| 04 | Paths and cd | 14 | Processes |
| 05 | Listing and finding | 15 | Networking |
| 06 | Reading with cat | 16 | Logs and pipes |
| 07 | Create, copy, move | 17 | Searching with grep |
| 08 | Reading a session | 18 | Counting with wc |
| 09 | Users and accounts | 19 | head and tail |
| 10 | Permissions and chmod | 20 | awk, sort, uniq |
| | | 21 | Swapping characters with tr |
| | | 22 | Editing text with sed |
| | **Network services** | | **Decode, verify, compare** |
| 23 | Ports and services | 35 | Encoding, archives and hashes |
| 24 | SSH | 36 | Comparing lists and epoch time |
| 25 | FTP | | |
| 26 | Web servers | | |
| 27 | SMB shares | | |
| | **Bash scripting** | | |
| 28 | Writing and running scripts | | |
| 29 | Variables and input | | |
| 30 | Conditions and case | | |
| 31 | Loops | | |
| 32 | Functions | | |
| 33 | Fixing broken scripts | | |
| 34 | A log analysis script | | |
| ▶ | **Sandbox** | | |

Each section has a quick-reference table, worked examples with their output (in orange), and a "Watch out" list of common mistakes.  Section 10 also has a **permission calculator**: flip the r/w/x switches or type a number and see the `ls -l` string and the `chmod` command. Section 21 has a **tr command builder** that shows the result while you type. Section 23 has an **nmap command builder**: pick what you want to find out or switch on any of 125 flags, fill in their values, and copy the command or run it in the sandbox.

**Sandbox:** Alpine Linux 3.19 (32-bit x86) running in [v86](https://github.com/copy/v86), an x86 emulator compiled to WebAssembly, with an [xterm.js](https://xtermjs.org/) terminal.

- Everything runs in your browser tab. GitHub Pages only serves the files.
- The site restores a snapshot of an already-booted machine, so it's ready in seconds. The first visit downloads the snapshot; after that it's cached.
- You're logged in as `student`. Every lab user's password is their own name (`student`, `tc`, `diana`, `bob`, `grace`, `eve`, `linuxsec`); root's is `toor`.
- Practice files: `~` (field notes, forensics cases, the maze, `RunMe.zip`, files named `-` and `my notes.txt`), `/home/tc/3/f1…f29`, the logs in `~/logs` (`auth.log`, `auth2.log`), chmod practice files in `~/perms`, the ACL practice folder `~/shared`, folders to serve with Python in `~/webfiles`, scripts to run and repair in `~/scripts`, and files to decode, unlock and compare in `~/evidence`. All made-up data.
- Network services on `localhost`, so the SSH, FTP, web and SMB sections connect to real servers: OpenSSH on 22, vsftpd on 21, Apache on 80 (document root `/var/www/html`), Samba on 445 with four shares (Public, HR, USB, Finance). rsyslog writes logins to `/var/log/auth.log`; vsftpd logs to `/var/log/vsftpd.log`.
- GNU tools (coreutils, grep, gawk, procps, util-linux, net-tools, iproute2), `getfacl`/`setfacl`, `nmap` with its scripts, `sudo`, `man` pages, `nano`, `less`, `cmatrix`.
- Every example has a **Try it** button that types the command into the sandbox and runs it.
- **Reset** gives you a fresh machine. Nothing is saved between visits.
- On phones there's a command box with Tab, ↑ and q keys under the terminal.

Differences from the course's Kali machine:

- **Packages:** Alpine uses `apk`, not `apt`. Typing `apt` or `apt-get` explains the `apk` equivalent. The course tools are preinstalled.
- **Internet:** limited. The browser lets the machine download only files from this site (for example `wget http://alexpanmksg.github.io/LX-Cheatsheet/lab/auth.log`); `ping` and other sites won't work.
- **ACLs:** only work inside `~/shared`. The emulator's disk can't store them, so that folder is an in-memory filesystem (tmpfs) set up at boot.
- **Default permissions:** Alpine's umask is `0022`, so new files get 644. The course book says 664 (a umask of `0002`).
- **Services:** OpenRC instead of systemd. `sudo systemctl start ssh` on Kali is `sudo rc-service sshd start` here; `rc-status` lists the services. The sandbox can't reach other machines, so every service example connects to `localhost`.
- **`hostname -I`:** Alpine's `hostname` lacks `-I`, so the sandbox adds a small wrapper (`/bin/hostname`) that prints every non-loopback address, like Kali.

## Quick start

You need [Node.js](https://nodejs.org/) 22 or newer. Building the sandbox also needs Docker and Python 3. On Windows, start Docker Desktop and run `bash sandbox/build.sh` from Git Bash instead of `npm run sandbox:build`.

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
    PermCalc.jsx              Permission calculator (section 10)
    permMath.js               r/w/x ↔ octal ↔ ls -l string, tested in permMath.test.js
    NmapBuilder.jsx           nmap command builder (section 23)
    nmapFlags.js              Every nmap flag: meaning, value field, warnings
    nmapCommand.js            Flags + values → command, clashes; tested in nmapCommand.test.js
    TrBuilder.jsx             tr command builder with a live preview (section 21)
    trCommand.js              A small copy of GNU tr, plus the command, tips and goals; tested in trCommand.test.js
  sandbox/
    Sandbox.jsx               v86 + xterm.js, Reset, Try it, phone input
    config.js                 v86 settings shared with the build and check scripts
  styles/
    global.css                Bit Lab tokens and classes, then this site's additions
    mobile.css                Phone layout (≤ 760px)
sandbox/
  Dockerfile                Alpine 3.19 i386 + packages + lab seed
  files/home/scripts/       Practice scripts; the scripting sections show these same files
  files/seed.sh             Lab users, files, logs and services
  files/acllab              Mounts ~/shared (tmpfs) at boot: the only place ACLs work
  files/services/           SSH keys, vsftpd, Samba and rsyslog configs, web pages for the network services sections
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
