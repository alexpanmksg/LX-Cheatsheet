#!/bin/bash
# Seeds the sandbox: users, practice files, logs, services.
# Runs once inside the Docker build (see ../Dockerfile). Everything here is
# made-up practice data modelled on the NX201 exercises.
set -euo pipefail
LAB=/tmp/lab

# Docker on Windows copies every build file in as 755. Reset the lab files to
# 644 (the scripts that should run are chmod-ed back below), so a build on
# Windows makes the same machine as one on macOS or Linux.
find "$LAB" -type f -exec chmod 644 {} +

# ---------------------------------------------------------------- system
# /etc/hostname and /etc/hosts are copied in by the Dockerfile (they're
# read-only during RUN steps).
cp "$LAB/motd" /etc/motd
cp "$LAB/profile.sh" /etc/profile.d/lx.sh
# Non-login shells (su diana, sudo -s) read bashrc, not profile. Alpine's
# /etc/bash/bashrc sources /etc/bash/*.sh, so the same settings go there too.
mkdir -p /etc/bash
cp "$LAB/profile.sh" /etc/bash/lx.sh

# bash for everyone, like Kali; ash stays available at /bin/ash.
sed -i 's#^root:\(.*\):/bin/ash$#root:\1:/bin/bash#' /etc/passwd

# ---------------------------------------------------------------- groups and users
addgroup -S sudo 2>/dev/null || true
addgroup -g 1500 labusers
addgroup -g 1501 analysts
addgroup -g 1502 auditors

mkuser() { # name uid groups
  useradd -m -u "$2" -s /bin/bash -U "$1"
  [ -n "${3:-}" ] && usermod -aG "$3" "$1"
  return 0
}
mkuser student  1000 sudo,labusers
mkuser tc       1001 labusers
mkuser diana    1002 labusers,analysts
mkuser bob      1003 labusers
mkuser grace    1004 analysts,auditors
mkuser linuxsec 1005 sudo
mkuser eve      1006 ""

# Passwords: each user's password is their own name; root's is toor.
# Different hash algorithms on purpose, so /etc/shadow shows several prefixes.
# Fixed salts and a fixed "last changed" day keep /etc/shadow identical on every
# build, so the cheatsheet's example output always matches the sandbox.
apk add --no-cache --virtual .seed-tools openssl >/dev/null
setpw() { # user algo(1|5|6) password salt
  usermod -p "$(openssl passwd "-$2" -salt "$4" "$3")" "$1"
}
setpw root     6 toor     r00tSalt
setpw student  6 student  Lx7stu01
setpw tc       6 tc       Lx7tc002
setpw diana    6 diana    Lx7dia03
setpw bob      6 bob      Lx7bob04
setpw linuxsec 6 linuxsec Lx7lsc05
setpw grace    5 grace    Lx7gra06
setpw eve      1 eve      Lx7eve07
apk del .seed-tools >/dev/null
# Day 20423 = 2025-12-01.
sed -i -E 's/^([^:]*:[^:]*:)[0-9]+:/\120423:/' /etc/shadow

echo '%sudo ALL=(ALL:ALL) ALL' > /etc/sudoers.d/sudo-group
chmod 440 /etc/sudoers.d/sudo-group
# sudo logs to /var/log/sudo.log so the Module 3 sudo lines can be seen live too.
echo 'Defaults logfile=/var/log/sudo.log' > /etc/sudoers.d/logfile
chmod 440 /etc/sudoers.d/logfile

# ---------------------------------------------------------------- /home/student
H=/home/student
cd "$H"
cp -r "$LAB/home/." "$H/"
mkdir -p Desktop Documents Downloads
printf '\xff\xd8\xff\xe0JFIF practice image\n' > photo_001.jpg
printf '\xff\xd8\xff\xe0JFIF lab screenshot, nothing to see\n' > screenshot_lab.jpg
printf '\xff\xd8\xff\xe0JFIF whiteboard photo\n' > field_notes/whiteboard.jpg

# A file literally named "-" and one with spaces in its name.
echo 'You read a file named "-". Use ./- so cat does not read the keyboard.' > ./-
echo 'Spaces in a filename need quotes or backslashes.' > "my notes.txt"

# Folder "1": cat * prints these back to back.
mkdir -p 1
printf 'Ok, ' > 1/a
printf 'that was ' > 1/b
printf 'easy\n' > 1/c

# Folder "2": find practice. Lots of decoy folders, two real targets.
mkdir -p 2
for i in $(seq 400 620); do mkdir -p "2/x$i"; done
for i in 405 433 512 577; do echo "decoy" > "2/x$i/a.txt"; done
echo 'found o.txt: the find command searched every folder for you' > 2/x599/o.txt
echo 'found x.lst: same search, different name' > 2/x411/x.lst

# The maze: a deep folder chain with a flag at the bottom.
mkdir -p maze/left/dead_end maze/right/door/stairs/basement
echo 'Nothing here. Go back with cd ..' > maze/left/dead_end/note.txt
echo 'FLAG{you_walked_the_whole_maze}' > maze/right/door/stairs/basement/flag.txt

# RunMe.zip: a program that needs chmod +x and ./ to run.
mkdir -p /tmp/runme && cp "$LAB/RunMe" /tmp/runme/RunMe && chmod 644 /tmp/runme/RunMe && touch -d "2026-12-01 09:00:00" /tmp/runme/RunMe
(cd /tmp/runme && zip -q -X "$H/RunMe.zip" RunMe) && rm -rf /tmp/runme

# Logs for Module 3.
mkdir -p logs
cp "$LAB/auth.log" "$LAB/auth2.log" logs/

# perms: chmod, stat and SUID practice (Permissions module). Mixed modes on purpose.
mkdir -p perms/project/configs perms/project/scripts
printf '#!/bin/sh\necho "script ran"\n' > perms/script.sh
printf '#!/bin/sh\necho "deployed"\n' > perms/deploy.sh
printf '#!/bin/sh\necho "tool ran as $(whoami)"\n' > perms/tool
printf 'Weekly report: all systems normal.\n' > perms/report.txt
printf 'Read me, do not change me.\n' > perms/document.txt
printf 'Notes from the permissions lab.\n' > perms/notes.txt
printf 'host=db01\nport=5432\n' > perms/project/configs/db.conf
printf 'name=lab\n' > perms/project/configs/app.conf
printf '#!/bin/sh\necho run\n' > perms/project/scripts/run.sh
printf '#!/bin/sh\necho setup\n' > perms/project/scripts/setup.sh
chmod 700 perms/script.sh perms/project/configs
chmod 644 perms/deploy.sh perms/document.txt perms/notes.txt perms/tool perms/project/configs/app.conf perms/project/scripts/run.sh
chmod 664 perms/report.txt
chmod 600 perms/project/configs/db.conf
chmod 750 perms/project/scripts
chmod 755 perms/project/scripts/setup.sh

# shared: mount point of the ACL practice folder (tmpfs, see acllab).
mkdir -p shared
chown -R student:student "$H"
chmod 755 "$H"

# ---------------------------------------------------------------- other users
cd /home/tc
echo 'tc keeps notes in a dotfile. ls -a shows it.' > .hidden
mkdir -p 3
# f1..f29: sizes and line counts that disagree on purpose.
for i in $(seq 1 29); do printf 'file %s\n' "$i" > "3/f$i"; done
printf 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nmessage: lines are not bytes\nm\nn\no\n' > 3/f27
printf 'This file is bigger in bytes but has only two lines.\nLong lines add bytes, not lines, so check with cat -n.\n' > 3/f28
chown -R tc:tc /home/tc && chmod 755 /home/tc

echo 'diana: the backup key is in the safe, not in this file.' > /home/diana/.secret.txt
chown diana:diana /home/diana/.secret.txt
echo 'bob was here' > /home/bob/todo.txt && chown bob:bob /home/bob/todo.txt
for u in diana bob grace linuxsec eve; do chmod 755 "/home/$u"; done

# ---------------------------------------------------------------- /root
cp "$LAB/root/"* /root/ && chmod 700 /root && chmod 755 /root/*.sh

# ---------------------------------------------------------------- /var/log
cp "$LAB/auth.log" /var/log/auth.log
mkdir -p /var/log/archive
cp "$LAB/auth2.log" /var/log/archive/auth2.log
chmod 644 /var/log/auth.log /var/log/archive/auth2.log
touch /var/log/sudo.log && chmod 600 /var/log/sudo.log

# Login history for `last`, written in the binary format last reads.
utmpdump -r < "$LAB/wtmp.txt" > /var/log/wtmp
chmod 664 /var/log/wtmp

# ---------------------------------------------------------------- services
# netwatch: a listener on port 4444. supervise-daemon restarts it if killed,
# so `kill` shows the same COMMAND coming back with a new PID.
# labclient: holds one connection to it open, so netstat shows ESTABLISHED.
install -m 755 "$LAB/netwatch" "$LAB/labclient" /usr/local/bin/
install -m 755 "$LAB/init.d/netwatch" /etc/init.d/netwatch
install -m 755 "$LAB/init.d/labclient" /etc/init.d/labclient
# acllab: mounts ~/shared as tmpfs with ACL practice files (9p can't store ACLs).
install -m 755 "$LAB/acllab" /usr/local/bin/acllab
install -m 755 "$LAB/init.d/acllab" /etc/init.d/acllab

# hostname -I: Kali has it, Alpine's net-tools hostname doesn't. Wrap it.
mkdir -p /usr/libexec
mv /bin/hostname /usr/libexec/hostname.net-tools
install -m 755 "$LAB/hostname" /bin/hostname

# apt / apt-get: the course uses Kali. Explain the Alpine equivalent instead of failing.
install -m 755 "$LAB/apt" /usr/local/bin/apt
ln -s apt /usr/local/bin/apt-get

# Fixed file dates (1 Dec 2026, 09:00) so ls -l output is the same on every build.
for d in /home /root /var/log/auth.log /var/log/archive /etc/passwd /etc/shadow /etc/group; do
  find "$d" -exec touch -h -d '2026-12-01 09:00:00' {} +
done

echo "seed done"
