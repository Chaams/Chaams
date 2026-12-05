# Plan de test — RethinkDNS (VPN local) sur Android

| | |
|---|---|
| **Application** | RethinkDNS + Firewall `com.celzero.bravedns` v0.5.8 (versionCode 709, build F-Droid x86_64) |
| **Type de VPN** | VPN *local* (`VpnService`) : DNS chiffré + pare-feu par app. Il ne masque pas l'IP (pas de serveur distant, sauf WireGuard/RPN, hors périmètre) |
| **Plateforme** | Émulateur Android 11 (API 30, image AOSP `default` x86_64), profil Pixel 4 |
| **Date** | 5 décembre 2026 |
| **Testeur** | Claude Code (QA exploratoire + scriptée via adb) |

## 1. Objectif

Vérifier que la connexion VPN est fiable dans les situations de la vie réelle : connexion/déconnexion, changement de réseau Wi-Fi ↔ 4G, mode avion, passage en arrière-plan et arrêt forcé. Vérifier aussi que l'état affiché correspond à la réalité, que le trafic ne fuit pas hors du tunnel et que l'app ne fait pas confiance à un certificat TLS non approuvé.

## 2. Périmètre

**Dans le périmètre**
- Cycle de vie du tunnel : autorisation, démarrage, arrêt, redémarrages successifs
- Changements de réseau : Wi-Fi → 4G, 4G → Wi-Fi, mode avion
- Cycle de vie de l'app : arrière-plan, `am kill`, Doze, `force-stop`, relance
- Cohérence de l'interface : statut PROTECTED / NOT PROTECTED, carte DNS
- Réseau : routage par le tunnel, résolution DNS, fuites hors tunnel (pcap), validation TLS (proxy d'interception)

**Hors périmètre**
- Listes de blocage, règles de pare-feu par app, proxy WireGuard/SOCKS, offre payante RPN
- Performances sur un vrai téléphone, consommation de batterie
- Accessibilité, traductions

## 3. Environnement et outils

| Besoin | Outil utilisé | Remarque |
|---|---|---|
| IDE / SDK | Android SDK command-line tools, `sdkmanager`, `avdmanager` | Android Studio n'a pas été installé : il exige une interface graphique, absente du conteneur cloud. Le SDK en ligne de commande fournit les mêmes outils (adb, émulateur). |
| Émulateur | Android Emulator 37.3.10, image `system-images;android-30;default;x86_64` | **Sans KVM** : émulation logicielle (TCG), environ 10× plus lente qu'un émulateur accéléré |
| Vrai téléphone | — | **Aucun disponible** (conteneur cloud sans USB). Voir §8 Risques |
| Pilotage | `adb`, `uiautomator`, plugin Claude *android-emulator-qa*, `scripts/env.sh` | Taps calculés depuis l'arbre UI, jamais depuis les captures |
| Logs | `adb logcat -v threadtime` (session complète), tag `QA_MARK` pour les étapes, traces ANR (`/data/anr`, via `adb root`) | |
| Trafic | **mitmproxy 12.3** (équivalent CLI de Charles/Proxyman) + **capture pcap** de l'émulateur (`adb emu network capture`) + `scripts/pcap_summary.py` | Charles et Proxyman sont des applis graphiques, et Proxyman n'existe que sur macOS |
| Réseau simulé | `svc wifi enable/disable`, `cmd wifi connect-network`, `cmd connectivity airplane-mode` | L'émulateur expose un Wi-Fi (AndroidWifi) et une 4G (LTE) simultanément |

## 4. Approche

1. **Tests scriptés** : chaque cas a une procédure adb reproductible, un marqueur horodaté dans le journal (`evidence/logs/test_journal.txt`) et dans logcat.
2. **Sonde objective** : une requête HTTP (`toybox nc`) lancée depuis `adb shell` (UID 2000, donc routée par le VPN), avec un résultat OK/KO et une durée. L'état du tunnel est vérifié par la présence d'une interface `tunN`.
3. **Essais de contrôle** systématiques avant de déclarer un bug. Par exemple : la 4G fonctionne-t-elle sans VPN ? Le Wi-Fi se reconnecte-t-il sans VPN ?
4. **Exploratoire** : lecture des logs de l'app (Firestack / RethinkDnsVpn) et analyse pcap pour expliquer chaque anomalie.

## 5. Critères d'entrée / de sortie

- **Entrée** : émulateur démarré (`sys.boot_completed=1`), app installée, Internet joignable depuis l'émulateur sans VPN.
- **Sortie** : tous les cas exécutés ou bloqués avec justification ; chaque anomalie reproduite au moins 2 fois ou expliquée par les logs, puis classée « bug app » ou « limite d'environnement ».

## 6. Gravité des bugs

| Gravité | Définition |
|---|---|
| Bloquante | Plus aucun usage possible, sans contournement |
| Majeure | Fonction clé cassée ou information trompeuse sur la sécurité ; contournement manuel possible |
| Moyenne | Dégradation notable (performances, fiabilité) sans perte de fonction |
| Mineure | Défaut à faible impact, cosmétique ou difficile à observer pour l'utilisateur |

## 7. Livrables

- Ce plan, les [cas de test](cas-de-test.md) avec leurs résultats, les [rapports de bugs](bugs/)
- Les preuves : `evidence/screenshots`, `evidence/logs` (logcat complet, extraits par bug, trace ANR, journal), `evidence/traffic` (pcap, résumé, extrait mitmproxy)
- Les scripts : `scripts/env.sh` (fonctions adb), `scripts/pcap_summary.py`

## 8. Risques et limites de cet environnement

| Limite | Conséquence | Mesure prise |
|---|---|---|
| Pas de vrai téléphone | Pas de vraie radio 4G ni de vraie bascule réseau | Bascules simulées par l'émulateur ; les bugs de bascule sont à confirmer sur un appareil réel |
| Pas d'accélération KVM | Tout est lent (démarrage ~5 min, installation ~4 min), ANR de l'interface | Les ANR ont été analysés (traces) et **non comptés comme bugs** |
| Le réseau du conteneur intercepte le TLS | Le DNS chiffré par défaut (DoH `sky.rethinkdns.com`) échoue | Tests menés en mode « System DNS » ; l'échec DoH sert de cas réaliste (réseau d'entreprise avec inspection TLS) |
| Le Wi-Fi émulé ne se reconnecte pas seul après `svc wifi enable` | Il faut le reconnecter à la main | Contrôle réalisé sans VPN (même comportement) : ce n'est **pas** un bug de l'app |
| Doze profond indisponible sur cette image | Le test Doze n'est pas concluant | Signalé comme bloqué |
