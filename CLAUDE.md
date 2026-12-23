# CLAUDE.md

Guidance for Claude Code in this repository. README.md is the human-facing guide.

## What this is

**LX Cheatsheet**: a 36-section Linux fundamentals, network services and Bash scripting cheatsheet plus an Alpine Linux 3.19 sandbox that runs in the browser (v86 + xterm.js). React 19 + Vite, plain JSX and CSS, same structure and design system as `alexpanmksg/PY-Cheatsheet` and `alexpanmksg/Bit-Lab`. Deployed to GitHub Pages at https://alexpanmksg.github.io/LX-Cheatsheet/ from `alexpanmksg/LX-Cheatsheet`, branch `main`.

## Commands

```bash
npm run sandbox:build    # Docker → public/alpine/ (fs.json, flat/, state.bin.zst); needs Docker + python3
npm run dev              # http://localhost:5173/LX-Cheatsheet/
npm test                 # Vitest: content shape + highlighter
npm run check:snippets   # every example's `out` vs the real sandbox (needs sandbox:build); --fix writes outputs
npm run build
```

Docker on the Mac is Colima (`colima start --vm-type vz`), binaries in `~/.local/bin`. On the Windows PC: start Docker Desktop, then `bash sandbox/build.sh` from Git Bash (`npm run sandbox:build` may pick WSL bash). `.gitattributes` forces LF: CRLF breaks the sandbox scripts and changes byte counts.

## Architecture

- `src/content/sections.js`: all content. `SECTION_GROUPS` order the sidebar; `SANDBOX` is the extra tab.
- `src/App.jsx`: hash routing (`#/<section id>`). The sandbox stays mounted (`hidden`) so the machine keeps running across tab switches. Keep it that way.
- `src/sandbox/config.js`: v86 settings shared by the browser, `build-state.mjs` and `vm.mjs`. The snapshot only restores into the same memory size and devices: change it, rebuild the sandbox.
- `src/sandbox/Sandbox.jsx`: restores `public/alpine/state.bin.zst`; serial console ↔ xterm.js. Terminal size is sent with a hidden `stty` (output suppressed until the prompt returns) only when idle at the prompt.
- `sandbox/`: Dockerfile + seed. Outputs must stay deterministic (fixed password salts, fixed file dates, seeded log generator), because the cheatsheet shows exact output.
- ACLs: v86 9p can't store xattrs ("Setxattr not supported"), so `setfacl` only works in `~/shared`, a tmpfs mounted and filled at boot by `sandbox/files/acllab` (OpenRC service `acllab`). The snapshot captures it.
- `src/components/PermCalc.jsx` + `permMath.js`: the permission calculator, shown on sections with `widget: 'permcalc'`.
- `src/components/NmapBuilder.jsx` + `nmapFlags.js` (flag catalogue) + `nmapCommand.js` (command, clashes, warnings): the nmap builder, `widget: 'nmap'`. Flags and `CLASHES` were checked against real nmap 7.94: do the same when changing them. Try it always scans `localhost`.
- `src/components/TrBuilder.jsx` + `trCommand.js`: the tr builder, `widget: 'tr'`. The live output is a JavaScript copy of GNU tr's rules (bytes, sets, what it refuses), compared with the real tr: do the same when changing it. Sample files are imported from `sandbox/files/home/`, so page and sandbox match.
- Network services (sections 23–27): sshd, vsftpd, apache2 and samba (smbd only) run in the VM and are used on `localhost`. Fixed SSH host key and grace's key pair live in `sandbox/files/services/ssh/` so known_hosts and outputs match every build; Samba's `dfree command` reports a fixed disk size. rsyslog (not busybox syslogd) writes `/var/log/auth.log`. Log lines carry times and PIDs, so examples print them through `grep -o` or `cut`.
- Scripting (sections 28–36): an example's `script: 'x.sh'` shows `sandbox/files/home/scripts/x.sh` above its command (SectionView imports the file, so page and sandbox can't differ). `noquote`, `nofi`, `nosemi`, `stacked`, `early` and `badpath` are broken on purpose: don't fix them. Seed.sh makes `~/evidence` (base64 files, zips; the locked ones use `winter26`). check:snippets types one line at a time, so loops in `code` go on one line; longer ones belong in a script file.
- Networking: v86 `fetch` backend. The guest can only reach URLs the browser can fetch (same-origin / CORS).

## Conventions

- Bit Lab rules: dark only, square corners, no shadows. Orange is only for output (the "answer"). Sage is structure and selection. Text on orange/sage is `--ink-dark`.
- Reuse Bit Lab class names (`.tab .pill .chip .lbl .cap .error .panel-header .section-intro`).
- After changing an example or the sandbox, run `npm run check:snippets`.
- Check layouts at 375×812 and 1440×900 with no horizontal overflow.
- Pushing to `main` is a production deploy: confirm with the user first.
