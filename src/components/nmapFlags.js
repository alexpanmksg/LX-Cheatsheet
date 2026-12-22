// Every nmap 7.94 option, for the command builder (NmapBuilder.jsx).
// Which flags clash and which need root was checked against real nmap.
//
// [flag, meaning, options]. Options:
//   field   type of value: see FIELD_TYPES in nmapCommand.js
//   value   what the field starts with      hint   example shown under it
//   join    '' = value touches the flag (-T4); default is a space
//   optional the value may be left empty
//   root    needs sudo to work              raw    ignored by a connect scan (-sT)
//   set     only one flag of a set can be on
//   needs   does nothing unless one of these flags is on
//   warn    caution shown while the flag is on
//   alone   runs by itself, with no target

const scan = { root: true, set: 'tcp' };
const raw = { root: true, raw: true };
const THIRD_PARTY = 'This involves someone else’s machine. Get their permission too.';

const GROUPS = [
  ['target', 'More targets', [
    ['-iL', 'Read the targets from a file, one per line', { field: 'file', value: 'targets.txt' }],
    ['-iR', 'Pick this many random internet addresses', { field: 'int', value: '10', warn: 'This scans strangers’ machines, which you don’t have permission to do.' }],
    ['--exclude', 'Leave these machines out', { field: 'list', value: '192.168.1.1', hint: '192.168.1.1,192.168.1.5' }],
    ['--excludefile', 'Leave out the machines listed in a file', { field: 'file', value: 'exclude.txt' }],
    ['--unique', 'Scan each address once, even if it’s listed twice'],
  ]],
  ['discovery', 'Finding machines', [
    ['-sn', 'Only find out which machines are up. No port scan', { set: 'hostonly' }],
    ['-sL', 'Only list the targets. Sends nothing to them', { set: 'hostonly' }],
    ['-Pn', 'Skip the “is it up?” check and scan anyway'],
    ['-PS', 'Check it’s up with TCP SYN to these ports', { field: 'ports', value: '22,80,443', join: '', optional: true }],
    ['-PA', 'Check it’s up with TCP ACK to these ports', { field: 'ports', value: '80', join: '', optional: true }],
    ['-PU', 'Check it’s up with UDP to these ports', { field: 'ports', value: '53', join: '', optional: true, root: true }],
    ['-PY', 'Check it’s up with SCTP to these ports', { field: 'ports', value: '80', join: '', optional: true, root: true }],
    ['-PE', 'Check it’s up with an ICMP echo, like ping', { root: true }],
    ['-PP', 'Check it’s up with an ICMP timestamp request', { root: true }],
    ['-PM', 'Check it’s up with an ICMP netmask request', { root: true }],
    ['-PO', 'Check it’s up with these IP protocol numbers', { field: 'ports', value: '1,2,4', join: '', optional: true, root: true, hint: '1 = ICMP, 6 = TCP, 17 = UDP' }],
    ['--disable-arp-ping', 'Don’t use ARP to find machines on the local network'],
    ['--discovery-ignore-rst', 'Don’t count a TCP reset as proof the machine is up'],
    ['--traceroute', 'Show the route to each machine', { root: true }],
    ['-n', 'Never look up names. Faster', { set: 'dns' }],
    ['-R', 'Always look up names', { set: 'dns' }],
    ['--dns-servers', 'Look names up on these DNS servers', { field: 'list', value: '1.1.1.1', hint: '1.1.1.1,8.8.8.8' }],
    ['--system-dns', 'Look names up the way this system does'],
  ]],
  ['scan', 'Scan type', [
    ['-sS', 'SYN scan: starts each connection, never completes it. The default with sudo', scan],
    ['-sT', 'Connect scan: completes a normal connection. The default without sudo', { set: 'tcp' }],
    ['-sU', 'UDP scan. Slow. Add -sS to scan TCP as well', { root: true }],
    ['-sA', 'ACK scan: shows which ports a firewall filters, not which are open', scan],
    ['-sW', 'Window scan: like ACK, but can tell open from closed on some systems', scan],
    ['-sM', 'Maimon scan: FIN and ACK together', scan],
    ['-sN', 'Null scan: no TCP flags set', scan],
    ['-sF', 'FIN scan: only the FIN flag', scan],
    ['-sX', 'Xmas scan: FIN, PSH and URG', scan],
    ['--scanflags', 'Choose the TCP flags yourself', { field: 'flags', value: 'SYNFIN', hint: 'Any of URG ACK PSH RST SYN FIN, run together', ...raw }],
    ['-sY', 'SCTP INIT scan', { root: true, set: 'sctp' }],
    ['-sZ', 'SCTP COOKIE-ECHO scan', { root: true, set: 'sctp' }],
    ['-sO', 'Find which IP protocols are supported, not which ports', { root: true }],
    ['-sI', 'Idle scan: bounces the scan off a “zombie” machine', { field: 'host', value: '192.168.1.50', hint: 'zombie, or zombie:port', warn: THIRD_PARTY, ...scan }],
    ['-b', 'Bounce the scan through an FTP server', { field: 'text', value: '192.168.1.60', hint: 'user:password@server:port', set: 'tcp', warn: THIRD_PARTY }],
  ]],
  ['ports', 'Ports', [
    ['-p', 'Only these ports', { field: 'ports', value: '22,80,443', hint: '22,80,8000-8100 or U:53,T:80', set: 'ports' }],
    ['-p-', 'Every port from 1 to 65535. Slow', { set: 'ports' }],
    ['-F', 'The 100 most common ports instead of 1,000', { set: 'ports' }],
    ['--top-ports', 'This many of the most common ports', { field: 'int', value: '20', set: 'popular' }],
    ['--port-ratio', 'Ports at least this common, from 0 to 1', { field: 'ratio', value: '0.1', set: 'popular' }],
    ['--exclude-ports', 'Leave these ports out', { field: 'ports', value: '9100' }],
    ['-r', 'Go through the ports in order, not shuffled'],
  ]],
  ['service', 'Software and versions', [
    ['-sV', 'Ask each open port which software and version it runs'],
    ['--version-intensity', 'How hard to try, 0 (light) to 9 (everything)', { field: 'int', value: '7', max: 9, min: 0, set: 'vers', needs: ['-sV', '-A'] }],
    ['--version-light', 'Only the likeliest checks. Faster (level 2)', { set: 'vers', needs: ['-sV', '-A'] }],
    ['--version-all', 'Every check there is. Slower (level 9)', { set: 'vers', needs: ['-sV', '-A'] }],
    ['--version-trace', 'Show what the version check is doing', { needs: ['-sV', '-A'] }],
    ['--allports', 'Check versions on every port, even the ones usually skipped', { needs: ['-sV', '-A'] }],
  ]],
  ['script', 'Scripts (NSE)', [
    ['-sC', 'Run the default scripts'],
    ['--script', 'Run these scripts or categories', { field: 'text', value: 'default,safe', hint: 'http-title, "http-*", safe, vuln', warn: 'Some categories (brute, dos, exploit, intrusive) can disrupt or break the target.' }],
    ['--script-args', 'Settings for the scripts', { field: 'text', value: 'user=admin', hint: 'name=value,name=value', needs: ['--script', '-sC', '-A'] }],
    ['--script-args-file', 'Read the script settings from a file', { field: 'path', value: '/tmp/args.txt', needs: ['--script', '-sC', '-A'] }],
    ['--script-timeout', 'Stop any script that runs longer than this', { field: 'time', value: '30s', needs: ['--script', '-sC', '-A'] }],
    ['--script-trace', 'Show everything the scripts send and receive', { needs: ['--script', '-sC', '-A'] }],
    ['--script-help', 'Explain a script. Doesn’t scan', { field: 'text', value: 'http-title', alone: true }],
    ['--script-updatedb', 'Rebuild the script list. Doesn’t scan', { alone: true, root: true }],
  ]],
  ['os', 'Operating system', [
    ['-O', 'Guess the operating system from how it replies', { root: true }],
    ['--osscan-limit', 'Only try when there’s enough to go on', { needs: ['-O', '-A'] }],
    ['--osscan-guess', 'Guess harder when there’s no exact match', { needs: ['-O', '-A'] }],
    ['--max-os-tries', 'How many times to try each machine', { field: 'int', value: '2', needs: ['-O', '-A'] }],
    ['-A', 'All together: -O, -sV, -sC and --traceroute', { root: true }],
  ]],
  ['timing', 'Speed', [
    ['-T', 'Overall speed, 0 (slowest) to 5 (fastest)', { field: 'choice', value: '4', join: '', choices: [['0', '0 paranoid'], ['1', '1 sneaky'], ['2', '2 polite'], ['3', '3 normal'], ['4', '4 aggressive'], ['5', '5 insane']] }],
    ['--min-rate', 'Send at least this many packets a second', { field: 'number', value: '100' }],
    ['--max-rate', 'Send at most this many packets a second', { field: 'number', value: '1000' }],
    ['--max-retries', 'Ask each port again at most this many times', { field: 'int', value: '2', min: 0 }],
    ['--host-timeout', 'Give up on a machine after this long', { field: 'time', value: '30m' }],
    ['--scan-delay', 'Wait this long between packets', { field: 'time', value: '1s' }],
    ['--max-scan-delay', 'Never wait longer than this between packets', { field: 'time', value: '10s' }],
    ['--min-hostgroup', 'Scan at least this many machines at once', { field: 'int', value: '16' }],
    ['--max-hostgroup', 'Scan at most this many machines at once', { field: 'int', value: '64' }],
    ['--min-parallelism', 'At least this many checks in flight', { field: 'int', value: '10' }],
    ['--max-parallelism', 'At most this many checks in flight', { field: 'int', value: '100' }],
    ['--min-rtt-timeout', 'Wait at least this long for a reply', { field: 'time', value: '100ms' }],
    ['--max-rtt-timeout', 'Wait at most this long for a reply', { field: 'time', value: '1s' }],
    ['--initial-rtt-timeout', 'How long to wait for the first reply', { field: 'time', value: '500ms' }],
    ['--defeat-rst-ratelimit', 'Don’t slow down for systems that limit resets', { root: true, needs: ['-sS'] }],
    ['--defeat-icmp-ratelimit', 'Don’t slow down for systems that limit ICMP errors', { root: true, needs: ['-sU'] }],
    ['--nsock-engine', 'Which system call nmap waits on', { field: 'choice', value: 'epoll', choices: [['epoll', 'epoll'], ['poll', 'poll'], ['select', 'select']] }],
  ]],
  ['evasion', 'Firewalls and packet details', [
    ['-f', 'Split packets into tiny fragments', { set: 'frag', ...raw }],
    ['--mtu', 'Split packets into fragments of this size', { field: 'int', value: '24', multiple: 8, set: 'frag', hint: 'A multiple of 8', ...raw }],
    ['-D', 'Hide among fake source addresses', { field: 'list', value: 'RND:5,ME', hint: '10.0.0.8,10.0.0.9,ME or RND:5', warn: THIRD_PARTY, ...raw }],
    ['-S', 'Send from this source address', { field: 'host', value: '192.168.1.20', warn: 'Replies go to that address, not to you. Usually needs -e and -Pn.', ...raw }],
    ['-e', 'Use this network interface', { field: 'word', value: 'eth0' }],
    ['--source-port', 'Send from this port (short form: -g)', { field: 'int', value: '53', max: 65535, ...raw }],
    ['--proxies', 'Go through these HTTP or SOCKS4 proxies', { field: 'text', value: 'socks4://127.0.0.1:9050', hint: 'http://host:port,socks4://host:port' }],
    ['--data', 'Add these bytes to each packet, in hex', { field: 'hex', value: '0xdeadbeef', set: 'data', ...raw }],
    ['--data-string', 'Add this text to each packet', { field: 'text', value: 'Scan by the lab team', set: 'data', ...raw }],
    ['--data-length', 'Add this many random bytes to each packet', { field: 'int', value: '25', min: 0, max: 1400, set: 'data', ...raw }],
    ['--ip-options', 'Set IP options, such as recording the route', { field: 'text', value: 'R', hint: 'R, T, U, "L 10.0.0.1", "S 10.0.0.1"', ...raw }],
    ['--ttl', 'How many hops a packet can make', { field: 'int', value: '64', min: 0, max: 255, ...raw }],
    ['--spoof-mac', 'Use a different MAC address', { field: 'text', value: '0', hint: '0 = random, a full address, or a brand such as Apple', ...raw }],
    ['--badsum', 'Send a wrong checksum. Only a firewall would answer', raw],
    ['--adler32', 'Use the old Adler32 checksum for SCTP', { needs: ['-sY', '-sZ', '-PY'] }],
  ]],
  ['output', 'Output and saving', [
    ['-oN', 'Save the normal output', { field: 'file', value: 'scan.txt' }],
    ['-oX', 'Save as XML, for other tools', { field: 'file', value: 'scan.xml' }],
    ['-oG', 'Save one line per machine, for grep', { field: 'file', value: 'scan.gnmap' }],
    ['-oS', 'Save in “script kiddie” spelling. A joke', { field: 'file', value: 'scan.skid' }],
    ['-oA', 'Save normal, XML and grep files with this name', { field: 'file', value: 'scan' }],
    ['-v', 'Show more detail while it runs', { field: 'choice', value: '1', repeat: true, choices: [['1', '-v'], ['2', '-vv'], ['3', '-vvv']] }],
    ['-d', 'Show debugging detail', { field: 'choice', value: '1', repeat: true, choices: [['1', '-d'], ['2', '-dd'], ['3', '-ddd']] }],
    ['--open', 'Only list ports that are open'],
    ['--reason', 'Show why nmap reached each result'],
    ['--stats-every', 'Print progress this often', { field: 'time', value: '10s' }],
    ['--packet-trace', 'Show every packet sent and received'],
    ['--append-output', 'Add to the output files instead of replacing them', { needs: ['-oN', '-oX', '-oG', '-oS', '-oA'] }],
    ['--noninteractive', 'Ignore key presses while it runs'],
    ['--stylesheet', 'Style the XML report with this file or URL', { field: 'text', value: 'nmap.xsl', set: 'xsl', needs: ['-oX', '-oA'] }],
    ['--webxml', 'Style the XML report from nmap.org', { set: 'xsl', needs: ['-oX', '-oA'] }],
    ['--no-stylesheet', 'Leave the style out of the XML report', { set: 'xsl', needs: ['-oX', '-oA'] }],
    ['--resume', 'Carry on a scan that was interrupted, from its output file', { field: 'file', value: 'scan.txt', alone: true }],
  ]],
  ['misc', 'Everything else', [
    ['-6', 'Scan IPv6 addresses'],
    ['--datadir', 'Read nmap’s data files from this folder', { field: 'file', value: './nmap-data' }],
    ['--servicedb', 'Use this list of port names', { field: 'file', value: './nmap-services' }],
    ['--versiondb', 'Use this file of version checks', { field: 'file', value: './nmap-service-probes' }],
    ['--send-eth', 'Send raw Ethernet frames', { set: 'send' }],
    ['--send-ip', 'Send raw IP packets', { set: 'send' }],
    ['--privileged', 'Act as if you have full privileges', { set: 'priv' }],
    ['--unprivileged', 'Act as if you don’t have root', { set: 'priv' }],
    ['--release-memory', 'Free all memory before quitting. For debugging'],
    ['--iflist', 'List this machine’s interfaces and routes. Doesn’t scan', { alone: true }],
    ['-V', 'Print nmap’s version. Doesn’t scan', { alone: true }],
    ['-h', 'Print the short help. Doesn’t scan', { alone: true }],
  ]],
];

export const FLAG_GROUPS = GROUPS.map(([id, title, flags]) => ({
  id,
  title,
  flags: flags.map(([flag, text, options]) => ({ id: flag, text, group: id, ...options })),
}));

export const FLAGS = FLAG_GROUPS.flatMap((g) => g.flags);
export const FLAG = Object.fromEntries(FLAGS.map((f) => [f.id, f]));

/** Common jobs. Each one switches on a flag, so they can be combined. */
export const GOALS = [
  ['-sn', 'Find the machines on a network'],
  ['-F', 'Get a quick first look'],
  ['-p', 'Check specific ports'],
  ['-p-', 'Check every port'],
  ['-sV', 'Identify the software and version'],
  ['-O', 'Guess the operating system'],
  ['-sU', 'Check UDP services'],
  ['-sC', 'Run the default scripts'],
  ['-Pn', 'Scan a machine that ignores ping'],
  ['--open', 'List only the open ports'],
  ['-oN', 'Save the results'],
  ['-A', 'Get everything at once'],
];
