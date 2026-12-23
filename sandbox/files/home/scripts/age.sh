#!/bin/bash
age=$1
if [ "$age" -ge 18 ]; then
  echo "$age: come in"
else
  echo "$age: too young"
fi
