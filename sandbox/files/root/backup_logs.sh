#!/bin/bash
# Archive the logs folder with today's date.
tar -czf "/root/logs-$(date +%F).tar.gz" /var/log
