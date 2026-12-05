# Usage : source scripts/env.sh
export ANDROID_HOME=${ANDROID_HOME:-/opt/android-sdk}
export PATH="$PATH:$ANDROID_HOME/platform-tools"
export SERIAL=${SERIAL:-emulator-5554}
export PKG=com.celzero.bravedns
OUT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/evidence"
a() { adb -s "$SERIAL" "$@"; }
shot() { a exec-out screencap -p > "$OUT/screenshots/$1.png" && echo "$OUT/screenshots/$1.png"; }
ui() { a exec-out uiautomator dump /dev/tty | sed 's/UI hierchary dumped to.*//' > "$OUT/ui.xml"; }
# Tape au centre du premier nœud dont text/content-desc/resource-id contient $1
tap() { ui; local c; c=$(python3 - "$OUT/ui.xml" "$1" <<'PY'
import sys,re,xml.etree.ElementTree as E
t=sys.argv[2].lower()
for n in E.parse(sys.argv[1]).iter('node'):
    s=' '.join(n.get(k,'') for k in ('text','content-desc','resource-id')).lower()
    if t in s:
        x1,y1,x2,y2=map(int,re.findall(r'\d+',n.get('bounds')));print((x1+x2)//2,(y1+y2)//2);break
PY
); [ -n "$c" ] && { a shell input tap $c; echo "tap '$1' @ $c"; } || { echo "introuvable : $1"; return 1; }; }
texts() { ui; python3 - "$OUT/ui.xml" <<'PY'
import sys,xml.etree.ElementTree as E
for n in E.parse(sys.argv[1]).iter('node'):
    s=n.get('text') or n.get('content-desc')
    if s: print(repr(s)[:90], n.get('resource-id','').split('/')[-1], n.get('bounds'))
PY
}
vpn_state() { a shell dumpsys connectivity | grep -oE 'VPN[^,]*CONNECTED|type: VPN\[[^]]*\]' | head -2; a shell ip -br addr | grep -E 'tun|wlan|eth|radio' ; }
# Sonde HTTP : renvoie OK/KO + durée
probe() { local h=${1:-example.com} t0=$(date +%s%N) r; r=$(a shell "printf 'HEAD / HTTP/1.0\r\nHost: $h\r\n\r\n' | toybox nc -w ${2:-15} $h 80 2>&1 | head -1" | tr -d '\r'); echo "$( [[ $r == HTTP* ]] && echo OK || echo KO ) $h $(( ($(date +%s%N)-t0)/1000000 ))ms [$r]"; }
has_tun() { a shell ip -br addr | grep -qE '^tun[0-9]+ ' && echo tun:UP || echo tun:ABSENT; }
status() { ui; python3 - "$OUT/ui.xml" <<'PY'
import sys,xml.etree.ElementTree as E
want=('fhs_protection_level_txt','fhs_card_dns_latency','fhs_dns_on_off_btn','fhs_card_dns_connected_dns')
print(' | '.join(n.get('text','') for n in E.parse(sys.argv[1]).iter('node') if n.get('resource-id','').split('/')[-1] in want))
PY
}
mark() { echo "=== $* @ $(date +%T)" | tee -a "$OUT/logs/test_journal.txt"; a shell log -t QA_MARK "'$*'"; }
