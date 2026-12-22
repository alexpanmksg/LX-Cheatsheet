# The LX Cheatsheet sandbox: Alpine Linux 3.19 (32-bit x86, so v86 can run it)
# with GNU tools, man pages and the practice files used by the cheatsheet.
#
# Built by sandbox/build.sh. The same image is used by `npm run check:snippets`
# to check that every example prints what the cheatsheet says.
FROM docker.io/i386/alpine:3.19.9

ENV KERNEL=virt

# Boot pieces for v86 (from v86's tools/docker/alpine), then the course tools,
# then the network services (SSH, FTP, Apache, Samba) and rsyslog.
RUN apk add --no-cache \
      openrc alpine-base agetty alpine-conf linux-$KERNEL linux-firmware-none \
      bash bash-completion coreutils grep gawk sed findutils diffutils procps-ng psmisc \
      util-linux util-linux-login util-linux-misc shadow sudo acl \
      iproute2 net-tools wget curl unzip zip tree file \
      mandoc mandoc-apropos man-pages less nano cmatrix ncurses-terminfo-base ncurses-terminfo \
      bash-doc coreutils-doc grep-doc gawk-doc sed-doc findutils-doc procps-ng-doc \
      util-linux-doc shadow-doc sudo-doc acl-doc iproute2-doc net-tools-doc wget-doc curl-doc \
      unzip-doc zip-doc less-doc nano-doc cmatrix-doc tree-doc file-doc \
      openssh openssh-doc vsftpd vsftpd-doc apache2 samba-server samba-client samba-common-tools \
      python3 rsyslog inetutils-ftp nmap nmap-scripts nmap-doc

# Lab users, files, logs and services. Everything the cheatsheet examples use.
COPY files/ /tmp/lab/
RUN bash /tmp/lab/seed.sh && rm -rf /tmp/lab
COPY etc/hostname etc/hosts /etc/

# Serial console logs straight in as `student` (the browser terminal is ttyS0).
RUN sed -i 's/^tty[0-9]/#&/' /etc/inittab \
 && echo 'ttyS0::respawn:/sbin/agetty --autologin student --noclear -s ttyS0 115200 xterm-256color' >> /etc/inittab

# Networking: DHCP from v86's virtual router.
RUN printf 'auto lo\niface lo inet loopback\n\nauto eth0\niface eth0 inet dhcp\n' > /etc/network/interfaces

# https://wiki.alpinelinux.org/wiki/Alpine_Linux_in_a_chroot#Preparing_init_services
RUN for i in devfs dmesg mdev hwdrivers; do rc-update add $i sysinit; done \
 && for i in hwclock modules sysctl hostname rsyslog bootmisc networking; do rc-update add $i boot; done \
 && rc-update add netwatch default && rc-update add labclient default && rc-update add acllab default \
 && for i in sshd vsftpd apache2 samba; do rc-update add $i default; done \
 && rc-update add killprocs shutdown

# Initramfs with the 9p modules v86 boots from.
RUN mkinitfs -F "base virtio 9p" $(cat /usr/share/kernel/$KERNEL/kernel.release)
