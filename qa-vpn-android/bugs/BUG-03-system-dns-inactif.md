# BUG-03 — En mode « System DNS », le résolveur choisi est inactif : chaque recherche DNS prend environ 10 s

| Champ | Valeur |
|---|---|
| **Gravité** | Moyenne (forte dégradation des performances) |
| **Priorité** | Moyenne |
| **Reproductibilité** | Systématique (plus de 12 mesures, en Wi-Fi et en 4G) |
| **App** | RethinkDNS v0.5.8 (709, F-Droid) |
| **Appareil** | Émulateur Android 11 (API 30, x86_64) |
| **Réglages** | Configure → DNS → **System DNS** |
| **Cas de test** | TC-13 |

## Résumé
Avec le DNS système sélectionné, l'app indique que ce résolveur est « missing or inactive » et passe par un résolveur de secours (« Goos »). Celui-ci répond d'abord « no such host / no connectivity ». Le résolveur d'Android doit alors réessayer, et chaque nom de domaine met **environ 10 s** à se résoudre au lieu d'un temps quasi immédiat. Pendant ce temps, l'interface affiche « System DNS · Connected · 1 ms ».

## Étapes pour reproduire
1. Configure → DNS → **System DNS**.
2. START.
3. Ouvrir un site, ou depuis `adb shell` : `printf 'HEAD / HTTP/1.0\r\nHost: example.com\r\n\r\n' | toybox nc -w 25 example.com 80`
4. Comparer avec la même requête vers l'IP directe (`172.66.147.243`).

## Résultat attendu
Une résolution aussi rapide qu'avec le VPN arrêté (requête complète en 1,2 à 1,6 s), et une latence affichée réaliste.

## Résultat obtenu
| Mesure (VPN actif) | Durée |
|---|---|
| `example.com` (avec DNS) | **10,8 à 16 s**, de façon constante, en Wi-Fi comme en 4G |
| `172.66.147.243` (sans DNS) | **0,9 à 1,2 s** |
| `example.com` avec un délai max de 5 s | **Échec** (Timeout) |
| Sans VPN | 1,2 à 1,6 s |

Le surcoût d'environ 10 s vient donc uniquement de la résolution DNS dans le tunnel.

## Logs (extrait de `evidence/logs/BUG-03_system_dns_fallback.txt`)
```
12:07:39.964 RethinkDnsVpn: TunDnsManager onQuery: for 2000, example.com, ... TIDCSV:CacheSystem:Base
12:07:39.970 Firestack: dns: fwd: CacheSystem missing or inactive; using CacheGoos instead
12:07:40.000 Firestack: dns53: goosr: err(lookup example.com.: no such host) / size(0)
12:07:40.002 Firestack: dns: udp: for 2000 ... err! ... lookup example.com.: no such host | dns: no connectivity | dns: no answer
12:07:44.952 RethinkDnsVpn: TunDnsManager onQuery: for 2000, example.com, ...      <- nouvelle tentative 5 s plus tard
```
La même requête revient toutes les 5 s, ce qui correspond au délai de nouvelle tentative du résolveur Android. La capture pcap montre aussi des requêtes AAAA (type 28) répétées jusqu'à 5 fois par minute pour `example.com`.

## Hypothèse
Le transport « System » est créé à partir des serveurs DNS du réseau sous-jacent. Comme l'app ne voit aucun réseau sous-jacent (`getUnderlays: networks: null`, cf. BUG-01), ce transport reste inactif, et le repli « Goos » échoue sur la première requête (souvent AAAA, alors qu'il n'y a pas d'IPv6). Cause commune possible avec BUG-01.

## Impact
La navigation devient très lente (chaque nouveau domaine prend environ 10 s). Les apps avec des délais courts échouent. Et la latence affichée (« 1 ms ») est fausse.

## Réserve
Sur émulateur, le CPU est lent (émulation logicielle). La comparaison « par IP 1 s / par nom 11 s » dans le même environnement isole bien le DNS. À mesurer aussi sur un vrai appareil.
