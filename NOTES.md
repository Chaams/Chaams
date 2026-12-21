# Notes de session

## 2026-11-19 — Hygiène du contexte
- Décision : consignes d'hygiène du contexte enregistrées dans `CLAUDE.md` (chargé automatiquement à chaque session).
- Prochaines étapes : aucune ; ajouter ici le résumé de chaque tâche terminée.

## 2026-11-21 — Modes de réponse
- Décision : 11 commandes créées dans `.claude/commands/` (/plain, /pro, /founder, /coach, /skeptic, /teacher, /five, /tight, /longform, /sell, /calm). Usage : `/tight ta question`.
- Prochaines étapes : ajuster les consignes d'un mode en éditant son fichier `.md` si le style ne convient pas.

## 2026-11-21 — Modes de réponse (suite)
- Décision : 11 commandes de plus (/dig, /gut, /devil, /firstprinciples, /longgame, /worstcase, /bestcase, /tradeoffs, /reframe, /zoomout, /zoomin). Total : 22 modes dans `.claude/commands/`.

## 2026-11-21 — Modes créatifs
- Décision : 11 commandes de plus (/remix, /twist, /mashup, /wild, /safe, /name, /openers, /story, /metaphor, /series, /hook). Total : 33 modes dans `.claude/commands/`.

## 2026-11-21 — Modes d'apprentissage
- Décision : 11 commandes de plus (/teachme, /quiz, /sumup, /gaps, /sources, /debate, /history, /projection, /jargon, /kidsafe, /oneline). Total : 44 modes.
- Renommages pour éviter les conflits : /recap → /sumup (commande intégrée de Claude Code), /forecast → /projection (déjà pris par l'extension sales).
- Prochaine étape : renommer /name, en conflit avec une commande intégrée.

## 2026-11-21 — Modes de format
- Décision : 11 commandes de plus (/outline, /checklist, /template, /table, /matrix, /timeline, /bullets, /json, /form, /script, /brief). Aucun conflit de nom détecté. Total : 55 modes.

## 2026-11-21 — Modes de code
- Décision : 11 commandes de plus (/code, /fixit, /refactor, /comment, /testit, /explainit, /optimize, /convert, /schema, /api, /secure). Total : 66 modes.
- Renommage : /debug → /fixit (commande intégrée de Claude Code).

## 2026-11-21 — Modes d'analyse et de décision
- Décision : 11 commandes de plus (/comparer, /proscons, /decide, /priority, /root, /data, /pattern, /assumption, /factcheck, /counter, /essentials). Total : 77 modes.
- Renommages : /verify → /factcheck et /simplify → /essentials (commandes intégrées de Claude Code).

## 2026-11-21 — Modes d'action et de finition
- Décision : 11 commandes de plus (/improve, /automate, /reusable, /habit, /frame, /gridit, /reverse, /roleplay, /pushback, /finalcheck, /allin). Aucun conflit de nom détecté. Total : 88 modes.
- /alin (liste d'origine) créé sous le nom /allin (« all in »), probablement une coquille. /gridit fait une grille 2x2, pour le distinguer de /matrix (grille options × critères).

## 2026-11-21 — Hermes Pet (montre M5Stack StopWatch + Hermes Agent)
- Décision : projet dans `hermes-pet/`. Une passerelle Python (`bridge/`, bibliothèque standard uniquement) entre la montre/le téléphone et l'API OpenAI-compatible de Hermes (`hermes gateway`, 127.0.0.1:8642). La clé Hermes reste sur l'ordinateur ; la montre n'a qu'un `PET_TOKEN`.
- Trois modes : questions prêtes (bouton A court), voix (bouton A maintenu → WAV → faster-whisper local), téléphone (page `/phone`, la montre interroge `/inbox` toutes les 4 s).
- À distance : Tailscale Funnel (l'ESP32 ne peut pas exécuter Tailscale). La montre essaie l'URL locale, puis l'URL Funnel en HTTPS vérifié (ISRG Root X1).
- Vérifié : 6 tests de la passerelle OK ; le firmware compile (PlatformIO, carte esp32s3box, M5Unified 0.2.29). Rien n'a encore été testé sur une vraie montre (l'utilisateur ne l'a pas encore).
- Prochaines étapes : test sur l'appareil à la réception, synthèse vocale de la réponse, service launchd/systemd pour la passerelle.

## 2026-11-21 — Rangement de fin de session
- /name renommé en /jarvis (choix de l'utilisateur ; /name est une commande intégrée).
- `MODES.md` : liste des 88 modes par catégorie, avec le tableau des renommages. Pas dans `README.md`, qui est la page publique du profil GitHub.
- Handover remplacé par `memory/HANDOVER-2026-11-21-latest.md` (modes et Hermes Pet).

## 2026-11-21 — Paraphe (générateur de signatures email)
- Créé `paraphe/` : site statique original inspiré du concept d'esigna.app (signatures email + kits de marque). Design, noms et modèles originaux.
- 10 modèles, éditeur live, copie HTML riche, kits de marque (localStorage + export/import JSON).
- Déploiement : workflow `.github/workflows/paraphe-pages.yml` (GitHub Pages, dossier `paraphe/`).
- Prochaines étapes : fusionner dans `main`, activer Pages (Source = GitHub Actions) ; idées : upload d'images vers un hébergeur, icônes réseaux, plus de modèles, domaine perso.
- 2026-11-22 : GitHub Pages bloqué (Pages jamais activé côté repo, `has_pages: false`). Site publié sur **Vercel** : https://paraphe-psi.vercel.app (projet `paraphe`, équipe chaams-projects, déploiement direct de fichiers).
- À faire pour les mises à jour auto : installer l'app GitHub de Vercel sur Chaams/Chaams, puis lier le projet `paraphe` au repo avec Root Directory = `paraphe`.

## 2026-11-22 — Mod session-handoff (Claude Code 2.1.330)
- Créé `session-handoff/` : `/handoff` ouvre un panneau pour choisir la session destinataire (`ListAgents`) et relire un message de passation en six champs (objectif, fait, décisions, fichiers, étape suivante, critère d'acceptation) avant l'envoi (`$.session.send`).
- Décisions : brouillon via `$.model.fork` (seul le résumé quitte la session, pas l'historique) ; secrets masqués à la génération et à l'envoi ; id SHA-256 gardé 7 jours dans `$.store` contre les doublons ; le modèle ne peut pas envoyer ni relayer un message portant l'en-tête de passation (anti-boucle).
- Vérifié : `claude plugin validate` OK (avertissements auteur/icône), 8 tests OK (`claude plugin test`). Pas encore testé entre deux vraies sessions.
- Prochaines étapes : essai réel entre deux sessions (le mod doit être installé des deux côtés) ; éventuellement une marketplace pour l'installer avec `/plugin install`.

## 2026-12-05 — QA Android : app VPN gratuite (RethinkDNS)
- Créé `qa-vpn-android/` : plan de test, 13 cas de test avec résultats, 4 rapports de bugs, preuves (captures, logcat, trace ANR, pcap, extrait mitmproxy), scripts (`scripts/env.sh`, `scripts/pcap_summary.py`).
- App : RethinkDNS v0.5.8 (F-Droid, gratuite, open source, sans compte). C'est un VPN local (DNS + pare-feu).
- Environnement : SDK en ligne de commande + émulateur Android 11 x86_64 **sans KVM** (TCG, très lent). Pas d'Android Studio (pas d'écran), pas de vrai téléphone. mitmproxy + pcap à la place de Charles/Proxyman.
- Bugs : BUG-01 bascule Wi-Fi→4G = plus de trafic, pas de reprise (2/2) ; BUG-02 statut « PROTECTED » trompeur ; BUG-03 System DNS inactif (~10 s par résolution) ; BUG-04 sondes DoT vers le DNS du tunnel sur l'interface physique.
- Écartés (environnement) : ANR de l'interface (traces : rendu, CPU saturé), Wi-Fi émulé qui ne se reconnecte pas seul, DoH bloqué par l'interception TLS du conteneur.
- Prochaines étapes : confirmer BUG-01/03 sur un vrai téléphone ; éventuellement signaler les bugs en amont (github.com/celzero/rethink-app) après vérification sur la dernière version.

## 2026-12-21 — Site portfolio (inspiré de la structure de ryhemmekni.github.io)
- Dossier `portfolio/` : HTML/CSS/JS sans framework, tout le contenu dans `data.js` (champs `[ ... ]` à remplir).
- Sections : accueil + stats, compétences (barres + pastilles), parcours, projets filtrables, formation/langues, contact. Thème clair/sombre.
- Déployé sur Vercel : https://portfolio-chaams.vercel.app (projet `portfolio-chaams`, déploiement par fichiers, pas relié à Git).
- À faire : remplacer les textes entre crochets, puis redéployer.

## 2026-12-21 — Refonte de chaams.github.io (dépôt Chaams.github.io)
- PR #2 fusionnée dans `main` (commit ba90b91) ; site en ligne vérifié en FR, thème clair et AR mobile, sans erreur.
- Ajouts : scène Three.js `assets/hero3d.js`, écran de chargement, bandeau défilant, sections numérotées 01–06, filtres de projets (`data-track`), section Formation, contact en cartes.
- Toujours modifier `i18n/index.html` + `i18n/strings.txt`, puis `python i18n/build.py` (ne pas éditer les pages générées).
