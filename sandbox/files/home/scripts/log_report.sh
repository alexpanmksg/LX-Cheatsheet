#!/bin/bash
# Usage: bash log_report.sh folder
cd "$1" || exit 1

# Print the IP from every line that contains the phrase.
ips() {
  grep -h "$1" *.log | awk '{print $(NF-3)}'
}

echo "Log files:       $(ls *.log | wc -l)"
echo "Events:          $(cat *.log | wc -l)"
echo "Failed logins:   $(ips 'Failed password' | wc -l)"
echo "Accepted logins: $(ips 'Accepted password' | wc -l)"

echo "Top attacker (tries, IP):"
ips 'Failed password' | sort | uniq -c | sort -n | tail -n 1

echo "IPs that got in, and how often they failed:"
for ip in $(ips 'Accepted password' | sort -u); do
  echo "$ip $(ips 'Failed password' | grep -cxF $ip)"
done
