#!/bin/bash
check_even() {
  if [ $(($1 % 2)) -eq 0 ]; then
    echo "$1 is even"
  else
    echo "$1 is odd"
  fi
}

for n in 4 7 10; do
  check_even $n
done
