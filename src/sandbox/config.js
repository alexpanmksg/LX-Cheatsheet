// v86 settings shared by the browser sandbox and scripts/build-state.mjs.
// The saved state only restores into a machine with the same memory size and
// devices, so both must use exactly this config.
export const V86_CONFIG = {
  memory_size: 256 * 1024 * 1024,
  vga_memory_size: 2 * 1024 * 1024,
  bzimage_initrd_from_filesystem: true,
  cmdline:
    'rw root=host9p rootfstype=9p rootflags=trans=virtio,cache=loose modules=virtio_pci tsc=reliable init_on_free=on console=ttyS0',
  net_device: { type: 'virtio', relay_url: 'fetch' },
  disable_speaker: true,
};

/** Login prompt the sandbox waits for. */
export const PROMPT = /student@alpine.*\$ $/;
