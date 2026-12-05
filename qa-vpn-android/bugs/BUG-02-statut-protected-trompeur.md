# BUG-02 — L'app affiche « PROTECTED » alors que plus rien ne fonctionne

| Champ | Valeur |
|---|---|
| **Gravité** | Majeure (information de sécurité trompeuse) |
| **Priorité** | Haute |
| **Reproductibilité** | 3 situations différentes, à chaque fois |
| **App** | RethinkDNS v0.5.8 (709, F-Droid) |
| **Appareil** | Émulateur Android 11 (API 30, x86_64) |
| **Cas de test** | TC-03, TC-06, TC-08 |

## Résumé
Le statut principal de l'écran d'accueil reste **PROTECTED** (en bleu) et la carte DNS indique « Connected · 1 ms », même quand aucune requête n'aboutit. L'utilisateur croit que tout va bien alors qu'il n'a plus de DNS, plus de réseau ou plus de trafic.

## Situations observées
| # | Situation | Ce que montre l'app | Réalité mesurée |
|---|---|---|---|
| A | Le DNS par défaut (DoH `sky.rethinkdns.com`) échoue à cause d'un réseau qui inspecte le TLS (cas réaliste en entreprise ou sur un portail captif) | **PROTECTED** + « RDNS Default · No Internet · 156 ms » | 100 % des requêtes DNS échouent (`x509: certificate signed by unknown authority`), donc plus aucune navigation |
| B | Mode avion activé, VPN actif | **PROTECTED** + « System DNS · Connected · 1 ms » | Aucun réseau ; logcat : `NETWORK_LOST`, `getUnderlays: no underlying networks found` |
| C | Après une bascule Wi-Fi → 4G (BUG-01) | **PROTECTED** + « Connected · 1 ms » | 0 requête aboutie : 0/10 sur 115 s (essai 1), 0/9 sur 131 s (essai 2) |

Vue côte à côte : `evidence/screenshots/BUG-02_comparatif_protected.png`

## Étapes pour reproduire (situation B, la plus simple)
1. Démarrer le VPN (n'importe quel mode DNS).
2. Activer le mode avion.
3. Revenir sur l'écran d'accueil de Rethink.

## Résultat attendu
Un état distinct qui signale le problème, par exemple « Pas de réseau », « DNS injoignable » ou « Protection inactive », avec une couleur d'alerte. La carte DNS ne devrait pas afficher « Connected · 1 ms » si le dernier essai a échoué.

## Résultat obtenu
Le statut reste « PROTECTED · Connected · 1 ms » (capture `14_airplane_on.png`). Dans la situation A, seul un petit texte gris « No Internet » apparaît sous le nom du DNS (capture `07`).

## Logs (extrait de `evidence/logs/BUG-02_status_protected_dns_failing.txt`)
```
11:37:29.106 Firestack: dns: udp: for 2000 ... err! tot: 1, t: 5.019791s, Post "https://sky.rethinkdns.com/rec":
             tls: failed to verify certificate: x509: certificate signed by unknown authority
12:08:25.672 RethinkDnsVpn: nw lifecycle; NETWORK_LOST, netId: 101, ssid: null
12:08:26.441 RethinkDnsVpn: getUnderlays: no underlying networks found
```
L'app **sait** que le DNS échoue et qu'il n'y a plus de réseau (ses propres logs le disent), mais elle ne le montre pas dans le statut principal.

## Impact
- Faux sentiment de sécurité : l'utilisateur pense que son DNS est chiffré et protégé.
- Diagnostic impossible pour l'utilisateur : « PROTECTED » mais Internet ne marche pas, alors c'est la faute de qui ?

## Suggestion
Faire dépendre le statut de l'état réel : réseau sous-jacent présent, dernier essai DNS réussi. Proposer une action directe (« Réessayer », « Passer au DNS système »).
