# BUG-01 — Après une bascule Wi-Fi → 4G, plus aucun trafic ne passe et le VPN ne se rétablit pas

| Champ | Valeur |
|---|---|
| **Gravité** | Majeure |
| **Priorité** | Haute |
| **Reproductibilité** | 2/2 (11:49:59 et 12:02:30) |
| **App** | RethinkDNS `com.celzero.bravedns` v0.5.8 (709, F-Droid) |
| **Appareil** | Émulateur Android 11 (API 30, x86_64), Wi-Fi « AndroidWifi » + 4G LTE émulés |
| **Réglages** | DNS : System DNS ; pare-feu par défaut ; « fail-open » actif (valeur par défaut) |
| **Cas de test** | TC-06 |

## Résumé
Si le VPN est démarré en Wi-Fi et que le Wi-Fi disparaît, Android bascule sur la 4G, mais **aucune connexion ne passe plus par le tunnel**. Le trafic ne revient pas tout seul (aucune reprise observée au bout de **131 s**), alors que l'app continue d'afficher « PROTECTED · Connected ». L'utilisateur se retrouve sans Internet, sans le savoir, tant qu'il n'a pas arrêté puis relancé le VPN à la main.

## Étapes pour reproduire
1. Activer le Wi-Fi et la 4G ; le Wi-Fi est le réseau par défaut.
2. Ouvrir Rethink, choisir DNS → System DNS, appuyer sur **START**.
3. Vérifier qu'une page se charge (ici : `nc example.com 80` depuis `adb shell` → `HTTP/1.1 …`).
4. Couper le Wi-Fi (`adb shell svc wifi disable`, ou depuis les réglages rapides).
5. Réessayer de charger une page toutes les 10 s pendant 2 minutes.

## Résultat attendu
Le trafic reprend sur la 4G en quelques secondes. Si ce n'est pas possible, l'app affiche un état d'erreur au lieu de PROTECTED.

## Résultat obtenu
- Android change bien de réseau par défaut : `Active default network: 101` (MOBILE/LTE).
- L'interface `tun1` reste en place, l'app affiche « PROTECTED · System DNS · Connected · 1 ms » (capture `13`).
- **Toutes** les requêtes échouent : 10 sur 10 à l'essai 1 (t+15 s à t+115 s), 9 sur 9 à l'essai 2 (t+15 s à t+131 s).

## Contrôles effectués
| Contrôle | Résultat | Conclusion |
|---|---|---|
| 4G seule, VPN arrêté | OK en 1,6 s | La 4G de l'émulateur fonctionne |
| VPN **démarré** directement en 4G | OK 3/3 | Le VPN sait fonctionner en 4G |
| STOP puis START après la panne | OK | Contournement manuel valable |
| Sens inverse 4G → Wi-Fi (TC-07) | OK 3/3, sans coupure | Le problème ne touche que le sens Wi-Fi → 4G |

## Analyse des logs (extrait de `evidence/logs/BUG-01_wifi_to_4g_handover.txt`)
```
12:02:31.792 RethinkDnsVpn: nw lifecycle; NETWORK_LOST, netId: 110, ssid: null
12:02:32.741 ConnectivityService: Switching to new default network: ... MOBILE[LTE] ...
12:02:38.917 RethinkDnsVpn: getUnderlays: no underlying networks found
12:02:38.932 RethinkDnsVpn: VpnService;; nw disconnect, restart vpn? false
12:02:42.013 ConnectivityEvents: Connected network: ... Cellular, netid: 101, new? true ...
12:02:42.038 ConnectivityEvents: skip: 437197393933, netid: 101, cap: [ Transports: CELLULAR ...
12:02:42.040 ConnectivityEvents: redo reachability, try: 3
12:03:12.064 RethinkDnsVpn: getUnderlays: no underlying networks found
12:03:12.079 RethinkDnsVpn: VpnService;; nw disconnect, restart vpn? false
```
L'app **voit** la 4G (`new? true`) mais la met de côté (`skip … redo reachability`). Elle se retrouve sans réseau sous-jacent et décide de **ne pas** redémarrer le tunnel (`restart vpn? false`).
Par comparaison, au démarrage direct en 4G (11:52:56), l'app appelle `establish vpn, mtu: 1500, has4: true` et tout fonctionne.

**Capture réseau** (`evidence/traffic/pcap_summary.txt`, minutes 11:50–11:51 et 12:02–12:04) : les requêtes DNS `example.com` partent, mais **aucun SYN TCP** vers 172.66.147.243 n'est émis. Les connexions restent bloquées dans le tunnel. Point positif : il n'y a pas de fuite en clair.

## Hypothèse (à confirmer par l'équipe de développement)
Le test de joignabilité (« reachability ») échoue sur le nouveau réseau cellulaire, qui est alors exclu des réseaux sous-jacents (`networks: null`). Sur ce chemin, l'app ne reconstruit pas le tunnel alors qu'elle le fait à un démarrage à froid. Les connexions sortantes (« Exit ») n'ont donc plus de réseau auquel se rattacher (`no network to bind`).

## Impact
Perte totale de connectivité dans un scénario très courant (sortie de chez soi, Wi-Fi qui décroche), sans alerte. L'utilisateur risque de désinstaller l'app en pensant qu'elle « casse Internet ».

## Preuves
- `evidence/screenshots/11_vpn_on_4g.png`, `13_bug01_repro2_protected_no_traffic.png`, `BUG-02_comparatif_protected.png`
- `evidence/logs/BUG-01_wifi_to_4g_handover.txt`, `evidence/logs/test_journal.txt` (11:49:59, 12:02:30)
- `evidence/traffic/session_full.pcap`, `pcap_summary.txt`

## Limite
Les tests ont été faits sur émulateur (bascule simulée). À confirmer sur un vrai téléphone avec une vraie radio 4G.
