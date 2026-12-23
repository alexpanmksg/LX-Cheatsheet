#!/bin/bash
echo "Password?"
read answer
if [ "$answer" == "opensesame" ]; then
  echo "FLAG{the_check_passed}"
else
  echo "Wrong password"
fi
