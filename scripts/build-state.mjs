// Boots the Alpine image in v86 (in Node), waits for the shell prompt, and
// saves the running machine as public/alpine/state.bin.zst. The site restores
// this snapshot, so the sandbox is ready in seconds instead of booting.
//
// Run by sandbox/build.sh after the 9p filesystem has been written.
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import zlib from 'node:zlib';
import { V86 } from 'v86';
import { V86_CONFIG } from '../src/sandbox/config.js';

const ROOT = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/alpine/state.bin.zst');
const TIMEOUT_MS = 10 * 60 * 1000;
const verbose = process.argv.includes('--verbose');

// v86 picks the network card's MAC address with Math.random(). A seeded
// generator gives every build the same MAC (and the same `ip a` output); the
// site keeps it with preserve_mac_from_state_image.
let seed = 0x5eed1234;
Math.random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const emulator = new V86({
  ...V86_CONFIG,
  wasm_path: path.join(ROOT, 'node_modules/v86/build/v86.wasm'),
  bios: { url: path.join(ROOT, 'public/v86/seabios.bin') },
  vga_bios: { url: path.join(ROOT, 'public/v86/vgabios.bin') },
  filesystem: {
    baseurl: path.join(ROOT, 'public/alpine/flat'),
    basefs: path.join(ROOT, 'public/alpine/fs.json'),
  },
  autostart: true,
});

const started = Date.now();
const timer = setTimeout(() => {
  console.error('\nTimed out waiting for the shell prompt.');
  process.exit(1);
}, TIMEOUT_MS);

let text = '';
let stage = 'boot';
console.log('Booting Alpine in v86 (this takes a minute or two)...');

emulator.add_listener('serial0-output-byte', (byte) => {
  const c = String.fromCharCode(byte);
  if (verbose) process.stdout.write(c);
  text += c;
  if (text.length > 20000) text = text.slice(-10000);

  if (stage === 'boot' && /student@alpine.*\$ $/.test(text)) {
    stage = 'settle';
    console.log(`Prompt after ${((Date.now() - started) / 1000).toFixed(0)} s. Letting services start...`);
    // Give DHCP and the lab services time to come up, then free the page cache
    // (a smaller snapshot) and leave a clean screen. The leading space keeps
    // the command out of bash history.
    setTimeout(() => {
      text = '';
      stage = 'clean';
      emulator.serial0_send(
        " echo student | sudo -S -p '' sh -c 'sync; echo 3 > /proc/sys/vm/drop_caches; : > /var/log/sudo.log'; sudo -k; history -c; clear\n",
      );
    }, 20000);
  } else if (stage === 'clean' && /student@alpine.*\$ $/.test(text)) {
    stage = 'save';
    setTimeout(save, 3000);
  }
});

async function save() {
  const state = new Uint8Array(await emulator.save_state());
  const packed = zlib.zstdCompressSync(state, { params: { [zlib.constants.ZSTD_c_compressionLevel]: 19 } });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, packed);
  console.log(`Saved ${path.relative(ROOT, OUT)}: ${(state.length / 1e6).toFixed(1)} MB → ${(packed.length / 1e6).toFixed(1)} MB`);
  clearTimeout(timer);
  await emulator.destroy();
  process.exit(0);
}
