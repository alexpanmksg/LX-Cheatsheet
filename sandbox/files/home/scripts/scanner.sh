#!/bin/bash
# Usage: bash scanner.sh tool target mode
if [ $# -ne 3 ]; then
  echo "Usage: bash scanner.sh tool target quick|full"
  exit 1
fi

tool=$1
target=$2
mode=$3
log_file=scan.log

log_me() {
  echo "LOG: $1" >> "$log_file"
}

case "$mode" in
  quick) ports=22,80 ;;
  full)  ports=21,22,80,139,445 ;;
  *)     echo "Unknown mode: $mode"; exit 1 ;;
esac

log_me "$mode scan of $target"
"$tool" -p "$ports" "$target" | grep "/tcp"
log_me "scan complete"
