# QA Android — test d'une app VPN gratuite (RethinkDNS)

Mini-projet de test mobile : connexion et déconnexion d'un VPN, changements de réseau Wi-Fi ↔ 4G, mode avion, passage en arrière-plan. Logs collectés avec ADB/Logcat, trafic inspecté avec mitmproxy et une capture pcap.

**App testée** : [RethinkDNS + Firewall](https://github.com/celzero/rethink-app) v0.5.8 (F-Droid). Elle est gratuite, open source et ne demande pas de compte. C'est un **VPN local** (DNS chiffré + pare-feu par app), pas un VPN qui masque l'adresse IP.

## Résultats

| | |
|---|---|
| Cas de test | **13** : 8 ✅ réussis, 2 ⚠️ réussis avec réserve, 3 ❌ en échec |
| Bugs rapportés | **4** : 2 majeurs, 1 moyen, 1 mineur |
| Anomalies écartées | 3, causées par l'environnement et non par l'app (ANR de l'interface, Wi-Fi émulé, échec DoH dû à l'interception TLS) |

| Bug | Gravité | Résumé |
|---|---|---|
| [BUG-01](bugs/BUG-01-bascule-wifi-4g.md) | Majeure | Après une bascule Wi-Fi → 4G, plus aucun trafic ne passe et le VPN ne se rétablit pas (2/2, plus de 131 s). Le sens 4G → Wi-Fi fonctionne. |
| [BUG-02](bugs/BUG-02-statut-protected-trompeur.md) | Majeure | L'app affiche « PROTECTED · Connected » alors que le DNS échoue, en mode avion, ou pendant BUG-01 |
| [BUG-03](bugs/BUG-03-system-dns-inactif.md) | Moyenne | En mode System DNS, le résolveur choisi est « inactive » : environ 10 s par résolution, contre 1 s par IP |
| [BUG-04](bugs/BUG-04-sondes-dot-hors-tunnel.md) | Mineure | Des paquets destinés au DNS virtuel du tunnel (`10.111.222.3:853`) sortent par le Wi-Fi ou la 4G |

Points positifs vérifiés : le VPN survit en arrière-plan et à `am kill` ; il n'y a pas de fuite TCP pendant les pannes ; l'app **refuse l'interception TLS** (OkHttp et moteur Go) ; l'état reste cohérent après plusieurs connexions/déconnexions.

## Contenu

```
plan-de-test.md          objectif, périmètre, outils, critères, risques
cas-de-test.md           13 cas détaillés avec résultats obtenus
bugs/                    4 rapports de bugs (étapes, attendu/obtenu, logs, analyse)
evidence/
  screenshots/           captures d'écran numérotées dans l'ordre d'exécution
  logs/                  logcat complet, extraits par bug, trace ANR, journal horodaté
  traffic/               capture pcap complète, résumé par phase, extrait mitmproxy
scripts/
  env.sh                 fonctions adb (tap par id UI, sonde HTTP, état tunnel, marqueurs)
  pcap_summary.py        résumé pcap : DNS en clair, SNI TLS, SYN TCP par minute et par phase
```

## Environnement

| Élément | Utilisé | Pourquoi |
|---|---|---|
| Android Studio | **Remplacé par le SDK en ligne de commande** (`sdkmanager`, `avdmanager`, `adb`, `emulator`) | Les tests ont tourné dans un conteneur Linux sans écran ; Android Studio n'apporte rien sans interface graphique |
| Émulateur | Android 11 (API 30) AOSP x86_64, profil Pixel 4, émulateur 37.3.10 | Image `default` : permet `adb root` (lecture des traces ANR) |
| Accélération | **Aucune (pas de KVM)** : émulation logicielle (`ANDROID_I_WANT_MY_TCG=yes`) | Démarrage en ~5 min, environ 10× plus lent |
| Vrai téléphone | **Aucun** | Pas d'USB dans le conteneur. Les bugs de bascule sont à confirmer sur un appareil réel |
| Charles / Proxyman | **Remplacés par mitmproxy** + capture pcap de l'émulateur | Charles et Proxyman sont graphiques, et Proxyman n'existe que sur macOS. mitmproxy fait le même travail en ligne de commande |

## Reproduire sur votre machine

Avec Android Studio (recommandé sur un poste) : créez un AVD API 30 x86_64, installez l'APK, puis utilisez les scripts ci-dessous depuis un terminal.

```bash
# 1. SDK et émulateur (sans Android Studio)
sdkmanager "platform-tools" "emulator" "system-images;android-30;default;x86_64"
avdmanager create avd -n qa30 -k "system-images;android-30;default;x86_64" -d pixel_4
emulator -avd qa30 -no-snapshot &          # avec KVM/HAXM, c'est bien plus rapide

# 2. App (F-Droid, version x86_64)
curl -LO https://f-droid.org/repo/com.celzero.bravedns_709.apk
adb install com.celzero.bravedns_709.apk

# 3. Outils de test
source scripts/env.sh                      # a, tap, texts, probe, has_tun, status, mark, shot
adb logcat -v threadtime > evidence/logs/logcat.txt &
adb emu network capture start session.pcap # fichier écrit dans le dossier de l'AVD

# 4. Exemples
tap fhs_dns_on_off_btn                      # START/STOP (id de ressource, centre calculé depuis uiautomator)
probe example.com 15                        # OK/KO + durée, trafic routé par le VPN
a shell svc wifi disable                    # bascule Wi-Fi -> 4G (BUG-01)
a shell cmd connectivity airplane-mode enable
python3 scripts/pcap_summary.py session.pcap --phases evidence/traffic/phases.csv

# 5. Inspection HTTP(S) façon Charles
mitmdump --listen-host 0.0.0.0 -p 8080
adb shell settings put global http_proxy 10.0.2.2:8080   # puis : settings delete global http_proxy
```

Sur un vrai téléphone : activez le débogage USB, puis faites `export SERIAL=<numéro de série>` avant `source scripts/env.sh`. Les bascules Wi-Fi/4G et le mode avion se font alors à la main.

## Méthode

- Les taps sont calculés depuis l'arbre `uiautomator`, jamais depuis des coordonnées d'écran (méthode du plugin Claude *android-emulator-qa*).
- Chaque anomalie a été soumise à un **essai de contrôle** avant d'être rapportée : 4G sans VPN, VPN démarré directement en 4G, Wi-Fi sans VPN, accès par IP plutôt que par nom.
- Les anomalies dues à l'environnement sont documentées mais **ne sont pas comptées** comme bugs : ANR expliqués par les traces (thread principal en rendu, CPU saturé), Wi-Fi émulé qui ne se reconnecte pas même sans VPN, DoH bloqué par l'interception TLS du réseau de test.
