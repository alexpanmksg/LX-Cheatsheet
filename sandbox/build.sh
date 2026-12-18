#!/usr/bin/env bash
# Builds the browser sandbox into public/alpine/:
#
#   1. practice logs           scripts/gen-lab-data.mjs
#   2. Alpine 3.19 image       docker build sandbox/  (tag lx-cheatsheet-alpine)
#   3. v86 9p filesystem       fs.json + flat/ (one zstd file per file, loaded on demand)
#   4. booted snapshot         state.bin.zst  (scripts/build-state.mjs)
#
# Needs Docker, Python 3 and `npm install` done.   npm run sandbox:build
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=lx-cheatsheet-alpine
WORK=.sandbox-build
OUT=public/alpine

echo "==> 1/4 practice logs"
node scripts/gen-lab-data.mjs

echo "==> 2/4 docker image ($IMAGE)"
docker build sandbox --platform linux/386 --tag "$IMAGE"

echo "==> 3/4 v86 filesystem"
mkdir -p "$WORK"
# venv layout: bin/python on macOS/Linux, Scripts/python.exe on Windows (Git Bash).
venv_py() { for p in "$WORK/venv/bin/python" "$WORK/venv/Scripts/python.exe"; do [ -x "$p" ] && { echo "$p"; return; }; done; }
if [ -z "$(venv_py)" ]; then
  # On Windows `python3` can be the Microsoft Store stub, which fails; fall back to `python`.
  SYS_PY=python3
  python3 -c '' >/dev/null 2>&1 || SYS_PY=python
  "$SYS_PY" -m venv "$WORK/venv"
  "$(venv_py)" -m pip install -q zstandard
fi
PY="$(venv_py)"

docker rm -f lx-alpine-export >/dev/null 2>&1 || true
docker create --platform linux/386 --name lx-alpine-export "$IMAGE" >/dev/null
docker export lx-alpine-export -o "$WORK/rootfs-docker.tar"
docker rm lx-alpine-export >/dev/null

# docker export adds a /.dockerenv marker (OpenRC then thinks it's in Docker
# and skips hostname and networking) and empty placeholder /etc/hostname,
# /etc/hosts and /etc/resolv.conf files. Drop the marker, put our files back.
"$PY" -I -c '
import io, sys, tarfile
src, dst, etc = sys.argv[1], sys.argv[2], sys.argv[3]
replace = {
    "etc/hostname": open(etc + "/hostname", "rb").read(),
    "etc/hosts": open(etc + "/hosts", "rb").read(),
    "etc/resolv.conf": b"nameserver 192.168.86.1\n",
}
with tarfile.open(src) as i, tarfile.open(dst, "w") as o:
    for m in i:
        name = m.name[2:] if m.name.startswith("./") else m.name.lstrip("/")
        if name == ".dockerenv":
            continue
        if name in replace and m.isfile():
            data = replace[name]
            m.size = len(data)
            o.addfile(m, io.BytesIO(data))
            continue
        o.addfile(m, i.extractfile(m) if m.isfile() else None)
' "$WORK/rootfs-docker.tar" "$WORK/rootfs.tar" sandbox/etc

rm -rf "$OUT"
mkdir -p "$OUT/flat"
"$PY" -I sandbox/tools/fs2json.py --zstd --out "$OUT/fs.json" "$WORK/rootfs.tar"
"$PY" -I sandbox/tools/copy-to-sha256.py --zstd "$WORK/rootfs.tar" "$OUT/flat"

echo "==> 4/4 booted snapshot"
node scripts/build-state.mjs "$@"

du -sh "$OUT" "$OUT/flat" "$OUT/state.bin.zst"
echo "Sandbox ready in $OUT"
