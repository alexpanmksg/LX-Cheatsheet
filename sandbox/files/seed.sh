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

# scripts: the Bash scripting sections. Only badpath.sh starts with its x bit
# (its shebang is the problem). noquote, nofi, nosemi and stacked are broken on purpose.
chmod 644 scripts/*
chmod 755 scripts/badpath.sh

# evidence: base64 files, zips (two locked), look-alike reports and file lists.
mkdir -p evidence/encoded evidence/archives evidence/reports
for i in $(seq -w 1 12); do
  { echo "Decoded file $i"; for n in $(seq 1 $((10#$i * 7 % 12 + 3))); do echo "record $n of file $i"; done; } > /tmp/plain
  if [ "$i" = 07 ]; then
    # The one to find by its size: exactly 4821 bytes.
    { echo 'You found it: the only file that is 4821 bytes.'; printf 'filler %04d\n' $(seq 1 1000); } > /tmp/plain
    truncate -s 4820 /tmp/plain
    echo >> /tmp/plain
  fi
  base64 /tmp/plain > "evidence/encoded/file$i"
done
rm /tmp/plain
mkdir /tmp/zips
for i in 1 2 3 4 5 6; do
  echo "Note $i: nothing unusual here." > "/tmp/zips/note$i.txt"
  lock=()
  case "$i" in 3|5) echo "Note $i: this one was locked." > "/tmp/zips/note$i.txt"; lock=(-P winter26) ;; esac
  touch -d '2026-12-01 09:00:00' "/tmp/zips/note$i.txt"
  (cd /tmp/zips && zip -q -X "${lock[@]}" "$H/evidence/archives/archive$i.zip" "note$i.txt")
done
rm -r /tmp/zips
for i in 1 2 3 4 5 6; do echo "Quarterly report, final version" > "evidence/reports/report$i.txt"; done
echo "Quarterly report, final versi0n" > evidence/reports/report4.txt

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
# /var/log/auth.log is the machine's real login log (rsyslog writes it); the
# practice copies are in ~/logs.
mkdir -p /var/log/archive
cp "$LAB/auth2.log" /var/log/archive/auth2.log
chmod 644 /var/log/archive/auth2.log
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

# ---------------------------------------------------------------- network services
# SSH, FTP, a web server and SMB shares, all running on this machine, so the
# network services sections can connect to them on localhost.
S="$LAB/services"

# rsyslog writes logins to /var/log/auth.log, like Kali (replaces busybox syslogd).
install -m 644 "$S/rsyslog.conf" /etc/rsyslog.conf

# SSH: a fixed host key, so the fingerprint and known_hosts match every build.
install -m 600 "$S/ssh/ssh_host_ed25519_key" /etc/ssh/ssh_host_ed25519_key
install -m 644 "$S/ssh/ssh_host_ed25519_key.pub" /etc/ssh/ssh_host_ed25519_key.pub
echo 'key_types_to_generate="ed25519"' >> /etc/conf.d/sshd
sed -i 's|^#HostKey /etc/ssh/ssh_host_ed25519_key|HostKey /etc/ssh/ssh_host_ed25519_key|' /etc/ssh/sshd_config
cat >> /etc/ssh/sshd_config <<'EOF'

# Lab: quiet logins (the lab motd is for the browser terminal).
PrintMotd no
PrintLastLog no

# grace may only log in with her key, never a password.
Match User grace
	PasswordAuthentication no
EOF
# Trust this machine's host key system-wide, so ssh doesn't ask on first connect.
HOSTKEY=$(cut -d' ' -f1,2 "$S/ssh/ssh_host_ed25519_key.pub")
printf 'localhost %s\n127.0.0.1 %s\n192.168.86.100 %s\n' "$HOSTKEY" "$HOSTKEY" "$HOSTKEY" > /etc/ssh/ssh_known_hosts
# grace's key pair: the public half on the server, the private half "downloaded".
mkdir -p /home/grace/.ssh
cp "$S/ssh/id_grace.pub" /home/grace/.ssh/authorized_keys
chmod 700 /home/grace/.ssh && chmod 600 /home/grace/.ssh/authorized_keys
chown -R grace:grace /home/grace/.ssh
install -m 600 -o student -g student "$S/ssh/id_grace" /home/student/Downloads/id_grace

# Files to find over SSH in bob's home.
mkdir -p /home/bob/DATA
echo 'SSH note: everything in this session travels encrypted.' > /home/bob/ssh_note.txt
printf '\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00lab badge\xff\xd9' > /home/bob/DATA/badge.jpg
chown -R bob:bob /home/bob

# FTP: vsftpd. Kali keeps its config at /etc/vsftpd.conf, Alpine in /etc/vsftpd/.
install -m 600 "$S/vsftpd.conf" /etc/vsftpd/vsftpd.conf
ln -s vsftpd/vsftpd.conf /etc/vsftpd.conf
mkdir -p /home/diana/Pictures
printf '\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00lab banner\xff\xd9' > /home/diana/Pictures/banner.jpg
echo 'Q4 report draft: numbers due Friday.' > /home/diana/report.txt
chown -R diana:diana /home/diana

# Web: Apache with Kali's document root, /var/www/html.
sed -i 's|/var/www/localhost/htdocs|/var/www/html|g' /etc/apache2/httpd.conf
sed -i 's|^#ServerName .*|ServerName localhost|' /etc/apache2/httpd.conf
mkdir -p /var/www/html
cp -r "$S/web/." /var/www/html/
chmod -R a+rX /var/www/html
# Folders to serve with python's http.server: one with index.html, one without.
mkdir -p /home/student/webfiles
cp -r "$S/site" "$S/drop" /home/student/webfiles/
chown -R student:student /home/student/webfiles

# SMB: Samba with four shares (see smb.conf). Only smbd: no NetBIOS name service.
install -m 644 "$S/smb.conf" /etc/samba/smb.conf
install -m 755 "$S/lab-dfree" /usr/local/bin/lab-dfree
echo 'daemon_list="smbd"' >> /etc/conf.d/samba
mkdir -p /srv/samba/public /srv/samba/hr/Contracts /srv/samba/usb/Personal/2026 /srv/samba/finance
echo 'Welcome to the lab file server. This share is open to everyone.' > /srv/samba/public/welcome.txt
echo 'Leave policy: request leave two weeks ahead.' > /srv/samba/hr/policy.txt
echo 'Contract template v2.' > /srv/samba/hr/Contracts/template.txt
echo 'Found it: three folders down on the USB share.' > /srv/samba/usb/Personal/2026/backup-notes.txt
echo 'Budget 2026: approved.' > /srv/samba/finance/budget.txt
echo 'Payroll export. Hidden is not the same as protected.' > /srv/samba/finance/.payroll.txt
chown -R diana:diana /srv/samba/hr
chmod -R a+rX /srv/samba
printf 'diana\ndiana\n' | smbpasswd -a -s diana >/dev/null
printf 'grace\ngrace\n' | smbpasswd -a -s grace >/dev/null

# Fixed file dates (1 Dec 2026, 09:00) so ls -l output is the same on every build.
for d in /home /root /var/log/archive /etc/passwd /etc/shadow /etc/group /var/www/html /srv/samba; do
  find "$d" -exec touch -h -d '2026-12-01 09:00:00' {} +
done

echo "seed done"
