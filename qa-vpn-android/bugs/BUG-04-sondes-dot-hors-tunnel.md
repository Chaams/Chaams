# BUG-04 — Des paquets destinés au DNS virtuel du tunnel sortent par l'interface physique

| Champ | Valeur |
|---|---|
| **Gravité** | Mineure (fuite de métadonnées réseau, sans données utilisateur) |
| **Priorité** | Basse |
| **Reproductibilité** | À chaque démarrage ou redémarrage du VPN (11 occurrences dans la capture) |
| **App** | RethinkDNS v0.5.8 (709, F-Droid) |
| **Appareil** | Émulateur Android 11 (API 30, x86_64), DNS privé Android en mode automatique (valeur par défaut) |
| **Cas de test** | TC-11 |

## Résumé
Le VPN déclare `10.111.222.3` comme serveur DNS : cette adresse n'existe qu'*à l'intérieur* du tunnel. Pourtant, la capture réseau de l'émulateur montre des **SYN TCP vers `10.111.222.3:853`** (DNS-over-TLS) qui partent par l'interface Wi-Fi (source `10.0.2.16`) ou 4G (source `10.0.2.15`). On voit aussi des paquets **RST avec les adresses du tunnel** (`10.111.222.1 → 10.111.222.3`) sur le réseau physique. Ce trafic, qui devrait rester dans le tunnel ou être bloqué sur place, atteint le réseau local ou l'opérateur.

## Étapes pour reproduire
1. Lancer une capture réseau (émulateur : `adb emu network capture start cap.pcap` ; appareil réel : capture sur la passerelle Wi-Fi).
2. Démarrer le VPN (START), ou le redémarrer (changement de mode DNS, STOP/START, relance de l'app).
3. Filtrer la capture : `tcp.dstport == 853 && ip.dst == 10.111.222.3`.

## Résultat attendu
Aucun paquet vers une adresse du tunnel (`10.111.222.0/24`) ne doit apparaître sur une interface physique.

## Résultat obtenu (`scripts/pcap_summary.py` sur `evidence/traffic/session_full.pcap`)
```
11:36:34.288 10.0.2.16    -> 10.111.222.3 :853 flags=0x02 (SYN)     <- par le Wi-Fi
11:36:38.582 10.111.222.1 -> 10.111.222.3 :853 flags=0x14 (RST/ACK) <- adresses du tunnel sur le réseau physique
11:45:41.080 10.0.2.16    -> 10.111.222.3 :853 SYN
11:52:59.042 10.0.2.15    -> 10.111.222.3 :853 SYN                  <- par la 4G
12:05:46.180 10.0.2.15    -> 10.111.222.3 :853 SYN
12:14:57.900 10.0.2.16    -> 10.111.222.3 :853 SYN
... 19 paquets au total vers le port 853
```
Côté app, le même type de sonde arrive bien *dans* le tunnel environ 4 s plus tard, et elle est bloquée (`evidence/logs/BUG-04_dot_probe_tunnel_dns.txt`) :
```
11:36:38.245 RethinkDnsVpn: preflow: returning uid: 1051 for src: (10.111.222.1, 58478), dst: (10.111.222.3, 853)
11:36:38.974 Firestack: tcp: fe17c12bfa61d31d firewalled from 10.111.222.1:58478 => 10.111.222.3:853 ... for 1051
```
L'UID 1051 est le résolveur DNS d'Android, qui teste le « DNS privé » (DoT) du serveur DNS fourni par le VPN.

## Analyse
- Le premier SYN, avec l'IP physique, part **avant** que les routes du tunnel ne prennent le relais. Il y a une fenêtre de course au moment de l'établissement du VPN.
- Les RST portant les adresses du tunnel visibles sur le réseau physique laissent penser que la réponse de blocage n'est pas confinée au tunnel.
- **Responsabilité à déterminer** : cela peut venir de l'ordre de configuration du `VpnService.Builder` dans l'app ou du comportement de `DnsResolver` dans Android 11. À vérifier sur d'autres versions d'Android et avec un autre client VPN.

## Impact
Faible : aucune donnée utilisateur ni nom de domaine ne fuit. Mais cela révèle l'usage d'un VPN et l'adressage interne du tunnel au réseau local. C'est aussi un signe que le confinement au démarrage n'est pas étanche, ce qui compte pour une app qui se présente comme pare-feu.

## Suggestions
- Répondre localement (ou rejeter proprement *dans* le tunnel) au port 853 de l'adresse DNS virtuelle.
- Ou annoncer le DNS virtuel seulement une fois les routes actives.
- Vérifier qu'aucun paquet portant une adresse source du tunnel n'est écrit sur une socket physique.
