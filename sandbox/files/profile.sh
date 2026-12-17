# LX Cheatsheet shell settings (all users).
if [ -n "$BASH_VERSION" ]; then
  if [ "$(id -u)" -eq 0 ]; then
    PS1='\[\e[1;31m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]# '
  else
    PS1='\[\e[1;32m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]\$ '
  fi
  HISTCONTROL=ignorespace
  alias ls='ls --color=auto'
  alias grep='grep --color=auto'
fi
export PAGER=less MANPAGER=less EDITOR=nano
