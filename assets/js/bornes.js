/* Akeed · Catalogue bornes — Prod by Oussema Jl
 * ------------------------------------------------------------------
 * CE FICHIER SE MODIFIE À LA MAIN (le script de mise à jour ne le touche pas).
 *
 * Pour ajouter / enlever un modèle d'une catégorie : ajouter / enlever son
 * identifiant dans la liste "items". L'identifiant = feuille + ligne Excel :
 *   "f1-r5"  = feuille 1 (Bornes multifonction), ligne 5
 *   "f3-r10" = feuille 3 (POS - Autres fournisseurs), ligne 10
 * (on le voit aussi dans l'adresse de la page de l'article : #/article/f1-r5)
 * ATTENTION : si des lignes sont ajoutées / déplacées dans l'Excel, les numéros
 * changent : vérifier alors cette liste.
 *
 * "prices" = colonnes de prix de l'Excel à afficher (un morceau du titre suffit).
 * "video"  = (optionnel) nom exact d'une vidéo du dossier fournisseur à mettre en avant.
 * "novideo" = true : ne pas afficher l'étiquette « Pas de vidéo » (imprimantes, accessoires).
 * Un même modèle peut apparaître dans plusieurs catégories.
 * ------------------------------------------------------------------ */
window.BORNES = {
  // Site web officiel de chaque fournisseur (affiché sur chaque produit).
  // "m" = morceau du nom du fournisseur dans l'Excel (expression régulière, sans tenir compte des majuscules).
  // Uniquement des sites officiels (pas de liens Alibaba).
  suppliers: [
    { m: "chuangli", brand: "Chuangli", site: "www.szcreately.com" },
    { m: "hongzhou", brand: "Hongzhou Smart", site: "www.hongzhougroup.com" },
    { m: "lcdkiosk", brand: "LCDKIOSK", site: "www.lcdkiosk.com" },
    { m: "seelinkin", brand: "Seelinkin", site: "www.seelinkin.com" },
    { m: "touchwo", brand: "TouchWo", site: "www.touchwo.com" },
    { m: "diversity", brand: "Diversity Kiosk", site: "www.diversitykiosk.com" },
    { m: "huachen|hcctg", brand: "HCCTG", site: "www.szhcct.com" },
    { m: "urovo", brand: "Urovo", site: "en.urovo.com" },
    { m: "telpo", brand: "Telpo", site: "www.telpo.com.cn" },
    { m: "ciontek", brand: "Ciontek", site: "www.ciontek.com" },
    { m: "xinguodu|nexgo", brand: "Nexgo", site: "www.nexgoglobal.com" },
    { m: "sunmi", brand: "Sunmi", site: "www.sunmi.com/en/" },
    { m: "centerm", brand: "Centerm", site: "pos.centerm.com" },
    { m: "topwise", brand: "Topwise", site: "www.topwisesz.com" },
    { m: "rongta", brand: "Rongta", site: "www.rongtatech.com" },
    { m: "xprinter", brand: "Xprinter", site: "www.xprintertech.com" },
    { m: "hprt|hanin", brand: "HPRT", site: "www.hprt.com" },
    { m: "zhaohe|westar", brand: "WestarPOS", site: "westarpos.com" },
    { m: "wiseasy", brand: "Wiseasy", site: "www.wiseasy.com" },
    { m: "newland", brand: "Newland", site: "www.newlandnpt.com" },
    { m: "vanstone", brand: "Vanstone", site: "www.vanstone.com.cn/en" },
    { m: "castles", brand: "Castles", site: "www.castlestech.com" },
    { m: "landi", brand: "Landi", site: "www.landiglobal.com" },
    { m: "morefun", brand: "Morefun", site: "www.morefun-et.com" },
    { m: "tcang", brand: "Tcang", site: "www.tcang.net" },
    { m: "lean kiosk", brand: "LKS (Lean Kiosk)", site: "www.lkskiosk.com" },
    { m: "jieyang", brand: "Jieyang", site: "www.kiosksfactory.com" },
    { m: "xingtongda", brand: "XTD", site: "www.sz-xtd.com" },
    { m: "advanced kiosks", brand: "Advanced Kiosks", site: "www.advancedkiosks.com" },
    { m: "dynatouch", brand: "DynaTouch", site: "www.dynatouch.com" },
    { m: "kiosk information", brand: "KIOSK Information Systems", site: "www.kiosk.com" },
    { m: "quotepro", brand: "QuotePro", site: "www.quotepro.com" },
    // "check: true" = site trouvé sur Internet mais pas confirmé par le fournisseur (affiché « à confirmer »)
    { m: "snbc|beiyang", brand: "SNBC", site: "www.snbc.cn", check: true },
    { m: "hongjiali", brand: "Hongjiali", site: "www.hjlkiosks.com", check: true },
    // accessoires de borne (28/12)
    { m: "creator \\(china", brand: "Creator", site: "www.china-creator.com" },
    { m: "hampo", brand: "Hampo", site: "www.hampotech.com" },
    { m: "elp \\(", brand: "ELP", site: "www.elpcctv.com" },
    { m: "sharevdi", brand: "SHAREVDI", site: "www.sharevdi.com" },
    { m: "hystou", brand: "HYSTOU", site: "hystou.com" },
    { m: "siniwo", brand: "SINIWO", site: "www.yyxlong.com" },
    { m: "j&r technology", brand: "J&R", site: "www.jrteck.com" },
    { m: "ttce", brand: "TTCE", site: "www.ttcecn.com" },
    { m: "syncotek", brand: "Syncotek", site: "syncotek.com" },
    { m: "rakinda", brand: "Rakinda", site: "www.rakinda.com" },
    { m: "xtiot", brand: "XTIOT", site: "www.xtiot.com" },
    { m: "hfsecurity", brand: "HFSecurity", site: "hfsecurity.cn" },
    { m: "haveways", brand: "Haveways", site: "www.haveways.com" },
    { m: "eloam", brand: "Eloam", site: "en.eloam.cn" },
    { m: "keyu", brand: "KEYU", site: "www.keyu-metalkeyboard.com" },
    { m: "^davo", brand: "DAVO", site: "www.davochina.com" },
    { m: "^ict - ", brand: "ICT", site: "www.ictgroup.com.tw" },
    { m: "innovative technology", brand: "ITL", site: "www.innovative-technology.com" },
    { m: "crane payment", brand: "CPI", site: "www.cranepi.com" },
    { m: "smarttec", brand: "SmartTec", site: "www.smarttec.cn" },
    { m: "ribao", brand: "Ribao", site: "www.ribaotechnology.com" },
    { m: "south automation", brand: "SOUTH", site: "southautomation.net" },
    // Sans site officiel trouvé (le site s'affichera « non indiqué ») : Poling, Blu-Ray, Xishida, Itouch, Usingwin
  ],
  // Photo principale de chaque produit (meilleure qualité que la miniature de l'Excel). Fichiers dans assets/photos/ ; ce bloc n'est jamais écrasé par la mise à jour.
  photos: {
    "f1-r10": "assets/photos/f1-r10.jpg",
    "f1-r11": "assets/photos/f1-r11.jpg",
    "f1-r12": "assets/photos/f1-r12.jpg",
    "f1-r13": "assets/photos/f1-r13.jpg",
    "f1-r15": "assets/photos/f1-r15.jpg",
    "f1-r3": "assets/photos/f1-r3.jpg",
    "f1-r7": "assets/photos/f1-r7.jpg",
    "f1-r9": "assets/photos/f1-r9.jpg",
    "f2-r10": "assets/photos/f2-r10.jpg",
    "f2-r11": "assets/photos/f2-r11.jpg",
    "f2-r13": "assets/photos/f2-r13.jpg",
    "f2-r3": "assets/photos/f2-r3.jpg",
    "f2-r4": "assets/photos/f2-r4.jpg",
    "f2-r6": "assets/photos/f2-r6.jpg",
    "f2-r7": "assets/photos/f2-r7.jpg",
    "f2-r8": "assets/photos/f2-r8.jpg",
    "f2-r9": "assets/photos/f2-r9.jpg",
    "f3-r10": "assets/photos/f3-r10.jpg",
    "f3-r12": "assets/photos/f3-r12.jpg",
    "f3-r13": "assets/photos/f3-r13.jpg",
    "f3-r16": "assets/photos/f3-r16.jpg",
    "f3-r18": "assets/photos/f3-r18.jpg",
    "f3-r28": "assets/photos/f3-r28.jpg",
    "f3-r29": "assets/photos/f3-r29.jpg",
    "f3-r3": "assets/photos/f3-r3.jpg",
    "f3-r31": "assets/photos/f3-r31.jpg",
    "f3-r33": "assets/photos/f3-r33.jpg",
    "f3-r34": "assets/photos/f3-r34.jpg",
    "f3-r36": "assets/photos/f3-r36.jpg",
    "f3-r37": "assets/photos/f3-r37.jpg",
    "f3-r38": "assets/photos/f3-r38.jpg",
    "f3-r39": "assets/photos/f3-r39.jpg",
    "f3-r4": "assets/photos/f3-r4.jpg",
    "f3-r42": "assets/photos/f3-r42.jpg",
    "f3-r44": "assets/photos/f3-r44.jpg",
    "f3-r46": "assets/photos/f3-r46.jpg",
    "f3-r47": "assets/photos/f3-r47.jpg",
    "f3-r48": "assets/photos/f3-r48.jpg",
    "f3-r61": "assets/photos/f3-r61.jpg",
    "f3-r63": "assets/photos/f3-r63.jpg",
    "f3-r7": "assets/photos/f3-r7.jpg",
    "f3-r8": "assets/photos/f3-r8.jpg",
  },
  // Catégories de bornes : un article est classé automatiquement d'après le début de sa référence ("match"),
  // et "items" ajoute à la main les articles sans référence borne (feuille-ligne).
  categories: [
    {
      id: "automatisation",
      num: "1",
      title: "Automatisation processus",
      desc: "Bornes multiservices qui automatisent un guichet : paiement, scan de documents et de passeport, impression, visioconférence.",
      features: ["Libre-service 24/7", "Scanner documents", "Imprimante", "Paiement"],
      variants: [
        {
          id: "automatisation",
          title: "Automatisation processus",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10", "Prix pour la quantit", "Prix unitaire"],
          match: "^BAP",
          items: [
          ],
        },
      ],
    },
    {
      id: "paiement",
      num: "2",
      title: "Borne de paiement",
      desc: "Bornes et kiosques d'encaissement : billets, pièces, rendu monnaie, carte et QR.",
      features: ["Billets + pièces", "Rendu monnaie", "Carte / QR", "Ticket"],
      variants: [
        {
          id: "paiement",
          title: "Borne de paiement",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10", "Prix pour la quantit", "Prix unitaire"],
          match: "^BP\\d",
          items: [
          ],
        },
      ],
    },
    {
      id: "deposit",
      num: "3",
      title: "Deposit cash retail",
      desc: "Machines de dépôt d'espèces pour commerces : comptage, détection des faux billets et coffre sécurisé.",
      features: ["Dépôt en liasse", "Détection faux billets", "Coffre sécurisé"],
      variants: [
        {
          id: "deposit",
          title: "Deposit cash retail",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10", "Prix pour la quantit", "Prix unitaire"],
          match: "^DCR",
          items: [
            "f1-r69",
            "f1-r70",
            "f1-r71",
          ],
        },
      ],
    },
    {
      id: "cashout",
      num: "4",
      title: "Cash out kiosk",
      desc: "Bornes de retrait d'espèces avec coffre.",
      features: ["Distribution de billets", "Coffre", "Code d'accès"],
      variants: [
        {
          id: "cashout",
          title: "Cash out kiosk",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10", "Prix pour la quantit", "Prix unitaire"],
          match: "^COK",
          items: [
          ],
        },
      ],
    },
    {
      id: "monnayeur",
      num: "5",
      title: "Caisse monnayeur",
      desc: "Caisses automatiques de comptoir : le client paie en espèces, la machine encaisse et rend la monnaie.",
      features: ["Billets + pièces", "Rendu monnaie", "Écran client"],
      variants: [
        {
          id: "monnayeur",
          title: "Caisse monnayeur",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10", "Prix pour la quantit", "Prix unitaire"],
          match: "^CM",
          items: [
          ],
        },
      ],
    },
    {
      id: "information",
      num: "6",
      title: "Borne information publicitaire",
      desc: "Bornes tactiles et écrans d'affichage pour informer le public et diffuser la publicité.",
      features: ["Écran tactile", "Affichage dynamique", "Sur pied"],
      variants: [
        {
          id: "information",
          title: "Borne information publicitaire",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10", "Prix pour la quantit", "Prix unitaire"],
          match: "^BIP",
          items: [
          ],
        },
      ],
    },
    {
      id: "peripheriques",
      num: "7",
      title: "Accessoires & périphériques de borne",
      desc: "Tout ce qui s'ajoute à une borne : imprimantes, paiement unattended, caméras, mini PC, combinés, card dispensers, lecteurs, modules et composants.",
      features: ["Imprimantes", "Paiement carte", "Caméras", "Mini PC", "Combinés", "Card dispensers", "Lecteurs & scanners", "Modules cash"],
      variants: [
        {
          id: "imp-kiosk",
          title: "Imprimantes kiosk (intégrées)",
          desc: "Imprimantes thermiques à intégrer dans la borne (60 et 80 mm).",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(25|41|42)$",
          items: [
            "f3-r41", // Xprinter XP-MP802C
            "f3-r42", // Xprinter XP-MP803C
            "f3-r31", // Topwise PR800
            "f3-r46", // HPRT PM381
            "f3-r36", // Rongta PM315
            "f2-r7",  // HCCTG embedded USB+RS232
            "f2-r8",  // HCCTG kiosk ticket
            "f2-r9",  // HCCTG A4/A5
          ],
        },
        {
          id: "imp-bt",
          title: "Imprimantes bluetooth / mobiles",
          desc: "Imprimantes de tickets de bureau ou portables (bluetooth, USB, WiFi).",
          prices: ["Prix pour la quantit", "Prix unitaire"],
          novideo: true,
          items: [
            "f3-r43", // Xprinter XP-Q807K
            "f3-r44", // Xprinter XP-P802A
            "f3-r48", // HPRT HM-E300
            "f3-r47", // HPRT TP808
            "f3-r37", // Rongta RP350
            "f3-r38", // Rongta ACE H2
            "f3-r39", // Rongta RPP300
            "f3-r20", // Sunmi 80 mm cloud
            "f2-r10", // HCCTG bluetooth
            "f2-r11", // HCCTG USB/LAN/BT/WiFi
          ],
        },
        {
          id: "unattended",
          title: "Paiement carte unattended",
          desc: "Lecteur de carte bancaire / NFC à intégrer dans la borne (sans opérateur).",
          prices: ["Prix pour la quantit", "Prix unitaire"],
          novideo: true,
          items: [
            "f3-r15", // Nexgo N62
            "f3-r16", // Nexgo UN20
            "f3-r10", // Ciontek CM30
            "f2-r6",  // HCCTG MDB Android 14
            "f3-r61", // Wiseasy P5L SSK
            "f3-r63", // Newland U200 / U2000
            "f3-r65", // Vanstone / Aisino
            "f3-r67", // Castles S1U2
            "f3-r69", // Landi C20 / M20
            "f3-r71", // Morefun MF919
          ],
        },
        {
          id: "cameras",
          title: "Caméras full HD",
          desc: "Caméras USB 1080p à intégrer dans la borne.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B05[0-2]$",
          items: [],
        },
        {
          id: "ecrans",
          title: "Écrans tactiles",
          desc: "Écrans tactiles à encastrer dans la borne.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B024$",
          items: [],
        },
        {
          id: "mini-pc",
          title: "Mini PC",
          desc: "PC industriels sans ventilateur, avec ports COM pour les périphériques.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(27|5[3-5])$",
          items: [],
        },
        {
          id: "combines",
          title: "Combinés téléphoniques",
          desc: "Combinés anti-vandale à cordon blindé, version USB demandée.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B05[67]$",
          items: [],
        },
        {
          id: "lecteurs-cartes",
          title: "Lecteurs de cartes",
          desc: "Lecteurs de cartes IC / RFID / magnétiques à encastrer.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B026$",
          items: [],
        },
        {
          id: "card-dispensers",
          title: "Card dispensers",
          desc: "Distributeurs de cartes IC / RFID pour borne.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(31|58|59|60|61)$",
          items: [],
        },
        {
          id: "passeport-qr",
          title: "Lecteurs passeport & QR",
          desc: "Lecteurs passeport / carte ID et scanners QR à encastrer.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(29|43|6[2-6])$",
          items: [],
        },
        {
          id: "empreinte-signature",
          title: "Empreinte & signature",
          desc: "Lecteurs d'empreinte et tablettes de signature.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B06[7-9]$",
          items: [],
        },
        {
          id: "scanners-a4",
          title: "Scanners de documents A4",
          desc: "Caméras de document / scanners A4.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B070$",
          items: [],
        },
        {
          id: "pinpad-claviers",
          title: "Pinpad & claviers métal",
          desc: "Pinpad chiffré et claviers inox pour borne.",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(28|7[12])$",
          items: [],
        },
        {
          id: "monnayeurs-vrac",
          title: "Monnayeurs en vrac",
          desc: "On verse une quantité de pièces : l'appareil les compte et les accepte (compatibilité TND à confirmer).",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(7[6-9]|8[0-2])$",
          items: [],
        },
        {
          id: "billets-pieces",
          title: "Billets, pièces & coffres",
          desc: "Lecteurs et recycleurs de billets, monnayeurs et coffres (compatibilité TND à confirmer).",
          prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"],
          novideo: true,
          match: "^AK-B0(4[4-6]|7[3-5])$",
          items: [],
        },
      ],
    },
    // ---- TPE (affichés dans le menu « TPE », pas dans la liste des bornes) ----
    {
      id: "tpe-bancaire",
      tpe: true,
      num: "TPE",
      title: "TPE bancaires",
      desc: "Terminaux de paiement Android bancaires (EMV L1 & L2) : 1000 pièces demandées.",
      features: ["EMV L1 & L2", "Android", "NFC", "Imprimante thermique", "1000 pcs"],
      variants: [
        {
          id: "bancaire",
          title: "TPE Android bancaires",
          prices: ["Prix pour la quantit", "Prix unitaire"],
          novideo: true,
          items: [
            "f3-r3",  // Telpo P9
            "f3-r4",  // Telpo P8
            "f3-r7",  // Ciontek CS50
            "f3-r8",  // Ciontek CS10
            "f3-r12", // Nexgo N92
            "f3-r13", // Nexgo N86 Pro
            "f3-r18", // Sunmi P3H
            "f3-r22", // Centerm CTA K10
            "f3-r23", // Centerm K9
            "f3-r28", // Topwise T6 Pro
            "f3-r29", // Topwise T6D
            "f2-r3",  // HCCTG EMV PCI 6"
            "f2-r4",  // HCCTG 58 mm
            "f2-r13", // Urovo i9200
          ],
        },
      ],
    },
  ],
};
