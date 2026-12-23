#!/bin/bash
count=3
while [ $count -gt 0 ]; do
  echo "Count: $count"
  count=$((count - 1))
done
echo "Done, count is now $count"
