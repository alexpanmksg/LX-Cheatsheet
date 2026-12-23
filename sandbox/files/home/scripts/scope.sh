#!/bin/bash
show() {
  echo "Inside the function, \$1 is: $1"
}

echo "In the script, \$1 is: $1"
show "scan complete"
show
show "$1"
echo "Back in the script, \$1 is: $1"
