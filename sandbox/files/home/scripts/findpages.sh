#!/bin/bash
# Ask the web server for every name in the list and print the status code.
for page in $(cat pages.txt); do
  code=$(curl -s -o /dev/null -w '%{http_code}' http://localhost/$page)
  echo "$code $page"
done
