#!/bin/bash
fruit=$1
case "$fruit" in
  apple|cherry)
    echo "Red fruit"
    ;;
  banana)
    echo "Yellow fruit"
    ;;
  *)
    echo "I don't know $fruit"
    ;;
esac
