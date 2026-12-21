/* =====================================================================
   Tout le contenu du site est ici. Modifiez ce fichier, pas le HTML.
   Les valeurs entre crochets [ ... ] sont à remplacer par les vôtres.
   ===================================================================== */
window.PORTFOLIO = {
  name: "[Votre Nom]",
  initials: "VN",
  role: "Ingénieur QA & développeur web",
  tagline:
    "Je teste des applications mobiles et web pour trouver les bugs avant vos utilisateurs, et je construis des outils web simples et rapides.",
  available: "Ouvert aux stages et premiers postes",
  location: "[Ville, Pays]",
  cv: "", // ex. "cv.pdf" (déposez le fichier dans ce dossier)

  stats: [
    { value: "2+", label: "projets publiés" },
    { value: "13", label: "cas de test rédigés" },
    { value: "4", label: "bugs documentés" }
  ],

  marquee: ["Android", "ADB", "Logcat", "mitmproxy", "JavaScript", "HTML/CSS", "Git", "GitHub Actions", "Vercel", "Markdown"],

  skills: [
    { name: "Test manuel & plans de test", level: 85, tools: "cas de test, rapports de bugs, critères d'entrée/sortie" },
    { name: "Test mobile Android", level: 75, tools: "émulateur, ADB, Logcat, uiautomator" },
    { name: "Analyse réseau", level: 65, tools: "mitmproxy, pcap, Wireshark" },
    { name: "Développement web", level: 70, tools: "HTML, CSS, JavaScript" }
  ],

  chips: {
    "Qualité": ["Plan de test", "Cas de test", "Rapport de bug", "Test exploratoire", "Régression"],
    "Mobile": ["Android Studio", "ADB", "Logcat", "AVD"],
    "Web": ["HTML", "CSS", "JavaScript", "localStorage", "Responsive"],
    "Outils": ["Git", "GitHub", "GitHub Actions", "Vercel", "mitmproxy"]
  },

  experience: [
    {
      dates: "[2026]",
      place: "[Ville]",
      title: "[Intitulé du poste / stage]",
      org: "[Entreprise]",
      text: "[Deux lignes sur ce que vous avez fait et le résultat obtenu.]",
      tags: ["[Outil]", "[Outil]"]
    },
    {
      dates: "[2025]",
      place: "[Ville]",
      title: "[Projet académique ou stage]",
      org: "[École / Entreprise]",
      text: "[Décrivez la mission en une ou deux phrases.]",
      tags: ["[Outil]"]
    }
  ],

  projects: [
    {
      icon: "📱",
      track: "QA",
      title: "QA d'une app VPN Android",
      text: "Plan de test, 13 cas de test et 4 rapports de bugs détaillés sur RethinkDNS : bascule Wi-Fi/4G, mode avion, arrière-plan. Preuves : logs Logcat, captures pcap, captures d'écran.",
      tags: ["Android", "ADB", "Logcat", "mitmproxy"],
      link: "https://github.com/Chaams/Chaams/tree/ccr-ebf7ee9e-letjdg/qa-vpn-android"
    },
    {
      icon: "✍️",
      track: "Web",
      title: "Paraphe — signatures e-mail",
      text: "Générateur gratuit de signatures e-mail : 10 modèles, éditeur en direct, copie HTML enrichie et kits de marque sauvegardés dans le navigateur.",
      tags: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/Chaams/Chaams/tree/main/paraphe",
      demo: "https://paraphe-psi.vercel.app"
    },
    {
      icon: "🧩",
      track: "Outils",
      title: "Mods pour Claude Code",
      text: "Petites extensions pour l'interface de Claude Code, dont un module de passation de session.",
      tags: ["JavaScript", "Automatisation"],
      link: "https://github.com/Chaams/Chaams"
    }
  ],

  education: [
    { title: "[Diplôme]", org: "[Établissement]", dates: "[2023 – 2026]" },
    { title: "[Baccalauréat / diplôme précédent]", org: "[Établissement]", dates: "[2023]" }
  ],
  languages: [
    { name: "Français", level: "Courant" },
    { name: "[Langue]", level: "[Niveau]" },
    { name: "Anglais", level: "[Niveau]" }
  ],
  extras: ["[Certification]", "[Activité / association]", "[Centre d'intérêt]"],

  contact: [
    { label: "E-mail", value: "[vous@exemple.com]", href: "mailto:vous@exemple.com", icon: "mail" },
    { label: "GitHub", value: "github.com/Chaams", href: "https://github.com/Chaams", icon: "github" },
    { label: "LinkedIn", value: "[linkedin.com/in/…]", href: "https://www.linkedin.com/", icon: "linkedin" }
  ]
};
