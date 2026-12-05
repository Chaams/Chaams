#!/usr/bin/env python3
"""Résumé d'une capture pcap de l'émulateur (adb emu network capture).

Usage : python3 pcap_summary.py evidence/traffic/session_full.pcap [--phases phases.csv]

Affiche, par minute : requêtes DNS en clair (UDP/53, nom demandé), SNI TLS
(ClientHello) et nouvelles connexions TCP (SYN) par destination.
Le fichier de phases (optionnel) est un CSV "HH:MM:SS,libellé" pour étiqueter
les lignes avec la phase de test en cours.
"""
import collections
import datetime as dt
import socket
import sys

import dpkt


def ip_str(raw):
    return socket.inet_ntop(socket.AF_INET6 if len(raw) == 16 else socket.AF_INET, raw)


def sni(payload):
    try:
        rec = dpkt.ssl.TLSRecord(payload)
        if rec.type != 22:
            return None
        hs = dpkt.ssl.TLSHandshake(rec.data)
        if not isinstance(hs.data, dpkt.ssl.TLSClientHello):
            return None
        for ext_type, ext_data in hs.data.extensions:
            if ext_type == 0:
                return ext_data[5:].decode(errors="replace")
    except Exception:
        return None
    return None


def load_phases(path):
    phases = []
    for line in open(path, encoding="utf-8"):
        if "," in line:
            t, label = line.strip().split(",", 1)
            phases.append((t, label))
    return sorted(phases)


def phase_at(phases, hms):
    cur = "-"
    for t, label in phases:
        if t <= hms:
            cur = label
    return cur


def main():
    path = sys.argv[1]
    phases = load_phases(sys.argv[sys.argv.index("--phases") + 1]) if "--phases" in sys.argv else []
    dns = collections.defaultdict(collections.Counter)
    tls = collections.defaultdict(collections.Counter)
    syn = collections.defaultdict(collections.Counter)
    total = 0
    with open(path, "rb") as f:
        for ts, buf in dpkt.pcap.Reader(f):
            total += 1
            minute = dt.datetime.fromtimestamp(ts).strftime("%H:%M")
            try:
                eth = dpkt.ethernet.Ethernet(buf)
            except Exception:
                continue
            ip = eth.data
            if not isinstance(ip, (dpkt.ip.IP, dpkt.ip6.IP6)):
                continue
            l4 = ip.data
            if isinstance(l4, dpkt.udp.UDP) and l4.dport == 53:
                try:
                    q = dpkt.dns.DNS(l4.data)
                    for qd in q.qd:
                        dns[minute][f"{qd.name} (type {qd.type})"] += 1
                except Exception:
                    pass
            elif isinstance(l4, dpkt.tcp.TCP):
                if l4.flags & dpkt.tcp.TH_SYN and not l4.flags & dpkt.tcp.TH_ACK:
                    syn[minute][f"{ip_str(ip.dst)}:{l4.dport}"] += 1
                if l4.dport == 443 and l4.data:
                    name = sni(l4.data)
                    if name:
                        tls[minute][name] += 1
    print(f"Paquets lus : {total}\n")
    for minute in sorted(set(dns) | set(tls) | set(syn)):
        label = phase_at(phases, minute + ":59") if phases else ""
        print(f"## {minute} {('[' + label + ']') if label else ''}")
        for title, data in (("DNS clair", dns), ("SNI TLS", tls), ("SYN TCP", syn)):
            if data[minute]:
                top = ", ".join(f"{k} x{v}" for k, v in data[minute].most_common(6))
                print(f"  {title:9}: {top}")
    print("\nTotaux DNS en clair :", sum(sum(c.values()) for c in dns.values()))


if __name__ == "__main__":
    main()
