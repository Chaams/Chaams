# Cas de test et résultats

Exécution du 5 décembre 2026, sur `emulator-5554` (Android 11, API 30), avec RethinkDNS v0.5.8.
Le journal horodaté de toutes les mesures est dans [`evidence/logs/test_journal.txt`](evidence/logs/test_journal.txt).
« Sonde » = requête HTTP vers `example.com:80` depuis `adb shell` (cf. `probe` dans `scripts/env.sh`).

## Synthèse

| ID | Titre | Résultat | Bug |
|---|---|---|---|
| TC-01 | Premier lancement et onboarding | ✅ Réussi | — |
| TC-02 | Connexion VPN (autorisation Android) | ✅ Réussi | — |
| TC-03 | Le trafic passe par le tunnel | ⚠️ Réussi avec réserve | [BUG-02](bugs/BUG-02-statut-protected-trompeur.md) |
| TC-04 | Déconnexion VPN | ✅ Réussi | — |
| TC-05 | Connexions/déconnexions répétées (5 cycles) | ✅ Réussi | — |
| TC-06 | Bascule Wi-Fi → 4G, VPN actif | ❌ Échec (2/2) | [BUG-01](bugs/BUG-01-bascule-wifi-4g.md) |
| TC-07 | Bascule 4G → Wi-Fi, VPN actif | ✅ Réussi | — |
| TC-08 | Mode avion activé puis désactivé, VPN actif | ⚠️ Réussi avec réserve | [BUG-02](bugs/BUG-02-statut-protected-trompeur.md) |
| TC-09 | App en arrière-plan (Home, `am kill`, Doze) | ✅ Réussi (Doze : bloqué) | — |
| TC-10 | Arrêt forcé puis relance de l'app | ✅ Réussi | — |
| TC-11 | Pas de fuite hors tunnel (analyse pcap) | ❌ Échec partiel | [BUG-04](bugs/BUG-04-sondes-dot-hors-tunnel.md) |
| TC-12 | Inspection proxy / validation TLS (mitmproxy) | ✅ Réussi | — |
| TC-13 | Délai de résolution DNS via le VPN (mode System DNS) | ❌ Échec | [BUG-03](bugs/BUG-03-system-dns-inactif.md) |

**Bilan : 13 cas, dont 8 réussis, 2 réussis avec réserve et 3 en échec. 4 bugs rapportés.**

---

### TC-01 — Premier lancement et onboarding
- **Préconditions** : app fraîchement installée.
- **Étapes** : lancer `LauncherAliasAppLock`, passer l'onboarding (Skip), fermer la visite guidée (Skip Tour).
- **Attendu** : écran d'accueil « NOT PROTECTED », bouton START.
- **Obtenu** : conforme (captures `01`–`03`). Un ANR de *System UI* est apparu au démarrage ; il vient de l'émulation sans KVM, pas de l'app.
- **Résultat** : ✅

### TC-02 — Connexion VPN
- **Étapes** : START → dialogue Rethink « Attention! » → Proceed → dialogue Android « Connection request » → OK.
- **Attendu** : interface `tun` créée, statut PROTECTED, clé VPN dans la barre d'état.
- **Obtenu** : `tun0` 10.111.222.1/24 créée **11 s** après OK ; PROTECTED affiché (captures `04`–`06`).
- **Résultat** : ✅

### TC-03 — Le trafic passe par le tunnel
- **Étapes** : sonde HTTP vers `example.com` et `wikipedia.org` ; lecture du logcat (flux `UID:2000`).
- **Attendu** : requêtes OK et visibles dans les flux de l'app.
- **Obtenu** :
  - En DNS par défaut (DoH « RDNS Default »), les deux sondes expirent (Timeout). Le logcat montre `x509: certificate signed by unknown authority` vers `sky.rethinkdns.com`, à cause de l'interception TLS du réseau de test. L'app affiche pourtant **PROTECTED** avec « No Internet · 156 ms » (capture `07`).
  - Après passage en **System DNS**, les sondes passent et le flux `wikipedia.org:80` apparaît bien dans le logcat de l'app (capture `08`).
- **Résultat** : ⚠️ La fonction marche, mais le statut est trompeur quand le DNS échoue → BUG-02.

### TC-04 — Déconnexion VPN
- **Étapes** : STOP depuis l'accueil.
- **Attendu** : interface `tun` supprimée, NOT PROTECTED, trafic direct fonctionnel.
- **Obtenu** : `tun` supprimée en **17 s**, NOT PROTECTED, sonde OK en 1,6 s (capture `09`).
- **Résultat** : ✅
- *Note : le premier essai (11:40) a été annulé. Le bouton n'était pas à l'écran et ma détection a confondu `tun1` avec `tunl0` ; le script a été corrigé.*

### TC-05 — Connexions/déconnexions répétées
- **Étapes** : 10 appuis sur START/STOP (5 cycles).
- **Attendu** : pas de crash, état final cohérent (STOP), app et système d'accord.
- **Obtenu** : état final NOT PROTECTED, pas de `tun`, même PID 3460, buffer crash vide. Les erreurs du logcat sont du bruit attendu (proxys et DNSCrypt non configurés). *Réserve : à cause de la lenteur de l'émulateur, les appuis se sont étalés sur environ 2,5 min au lieu d'être rapides.*
- **Résultat** : ✅

### TC-06 — Bascule Wi-Fi → 4G, VPN actif
- **Préconditions** : VPN démarré pendant que le Wi-Fi est le réseau par défaut ; sonde OK.
- **Étapes** : `svc wifi disable`, puis une sonde toutes les ~11 s.
- **Attendu** : reprise du trafic en quelques secondes sur la 4G.
- **Obtenu** : Android bascule bien sur la 4G (réseau 101), mais **toutes les sondes échouent pendant 115 s (essai 1) et 131 s (essai 2)**, sans reprise. L'app affiche « PROTECTED · System DNS · Connected · 1 ms ».
  - Contrôles : la 4G fonctionne sans VPN ✅ ; un VPN démarré directement en 4G fonctionne ✅ ; STOP puis START en 4G rétablit le trafic ✅.
- **Résultat** : ❌ → BUG-01

### TC-07 — Bascule 4G → Wi-Fi, VPN actif
- **Étapes** : VPN actif en 4G, puis `svc wifi enable` et `cmd wifi connect-network AndroidWifi open`.
- **Attendu** : trafic continu.
- **Obtenu** : le Wi-Fi devient le réseau par défaut en 16 s ; les 3 sondes passent, sans interruption.
- **Résultat** : ✅ *Le problème est donc asymétrique : seul le sens Wi-Fi → 4G casse.*
- *Remarque : le Wi-Fi émulé ne se reconnecte pas tout seul, même sans VPN (contrôle à 11:58). C'est une limite de l'émulateur.*

### TC-08 — Mode avion
- **Étapes** : `cmd connectivity airplane-mode enable`, puis 15 s d'attente, sonde, `disable`, sondes.
- **Attendu** : aucun trafic en mode avion (et pas de fuite), reprise à la sortie, statut cohérent.
- **Obtenu** : en mode avion, la sonde échoue (pas de fuite) ✅ ; reprise en **23 s** après désactivation ✅. Mais pendant le mode avion, l'app affiche toujours **« PROTECTED · Connected · 1 ms »** (capture `14`).
- **Résultat** : ⚠️ → BUG-02

### TC-09 — App en arrière-plan
- **Étapes** : touche Home, `am kill com.celzero.bravedns`, attente de 110 s, sonde. Puis `deviceidle force-idle`.
- **Attendu** : le service VPN au premier plan survit ; le trafic passe.
- **Obtenu** : `BraveVPNService isForeground=true` avec sa notification ; même PID avant et après ; `tun` toujours là ; sonde OK. Doze : « Unable to go deep idle; not enabled » sur cette image, le test est **non concluant**.
- **Résultat** : ✅ (Doze bloqué)

### TC-10 — Arrêt forcé puis relance
- **Étapes** : `am force-stop`, sonde, puis relance de l'app.
- **Attendu** : le tunnel disparaît (Android ferme le VPN), le trafic repasse en direct, et la relance restaure l'état choisi.
- **Obtenu** : plus de processus ni de `tun`, sonde directe OK en 0,9 s. À la relance, le VPN redémarre seul (statut « WAITING » puis PROTECTED). Un ANR « Rethink isn't responding » est apparu ; d'après la trace, le thread principal était en plein rendu (`RenderNode.nCreate`), donc en manque de CPU à cause de l'émulation. Ce n'est **pas** un bug de l'app (`evidence/logs/anr_rethink_relaunch_*.txt`).
- **Résultat** : ✅
- *Note : sans le mode VPN « permanent » (always-on) d'Android, le trafic après un force-stop part en clair. C'est le comportement normal d'Android, pas un défaut de l'app.*

### TC-11 — Pas de fuite hors tunnel (pcap)
- **Étapes** : capture pcap de toute la session (`adb emu network capture`), puis `scripts/pcap_summary.py` découpé par phase de test.
- **Attendu** : pendant que le VPN est actif, aucun paquet destiné au tunnel ne sort par l'interface physique.
- **Obtenu** : pendant les pannes de BUG-01, **aucun SYN TCP** n'est émis (le trafic reste bloqué, il ne fuit pas) ✅. En revanche, à chaque démarrage ou redémarrage du VPN, des SYN vers `10.111.222.3:853` (le DNS *virtuel* du tunnel) sortent par Wi-Fi ou 4G avec l'IP réelle de l'appareil, ainsi que des RST portant les adresses du tunnel.
- **Résultat** : ❌ partiel → BUG-04

### TC-12 — Inspection proxy et validation TLS
- **Étapes** : mitmproxy sur l'hôte, `settings put global http_proxy 10.0.2.2:8080`, puis déclenchement d'un téléchargement de listes de blocage.
- **Attendu** : on observe le trafic HTTP en clair, et l'app refuse un certificat non approuvé.
- **Obtenu** : le trafic système est visible (`generate_204` en clair ; le TLS de `www.google.com` est refusé par le client). L'app **ignore le proxy système** et se connecte en direct ; elle **rejette** l'interception TLS à la fois dans OkHttp (`Trust anchor for certification path not found`) et dans le moteur Go/DoH (`x509: unknown authority`).
- **Résultat** : ✅ Pas de contournement TLS possible.

### TC-13 — Délai de résolution DNS via le VPN (System DNS)
- **Étapes** : VPN actif en mode System DNS ; sonde par nom (`example.com`) puis par IP directe (`172.66.147.243`).
- **Attendu** : moins de 2 s, comparable au trafic sans VPN (1,2–1,6 s).
- **Obtenu** : **11 s par nom** (de façon constante, sur Wi-Fi et en 4G) contre **0,9–1,2 s par IP**. Le délai vient donc de la résolution DNS. Le logcat montre `System missing or inactive; using Goos instead`, puis `no such host | no connectivity`, puis une nouvelle tentative du résolveur Android 5 s plus tard. L'interface affiche « Connected · 1 ms ».
- **Résultat** : ❌ → BUG-03
