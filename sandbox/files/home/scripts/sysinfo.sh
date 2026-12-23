#!/bin/bash
# Keep each command's output in a variable, then use it.
user=$(whoami)
ip=$(hostname -I)
events=$(wc -l < /home/student/logs/auth.log)
echo "User:    $user"
echo "Address: $ip"
echo "The log holds $events events"
