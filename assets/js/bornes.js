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
  categories: [
    {
      id: "multifonction",
      num: "1",
      title: "Borne multifonction",
      desc: "Borne de paiement complète : encaisse les billets et les pièces, rend la monnaie, imprime le ticket et lit les QR codes.",
      features: ["Lecteur de billets", "Monnayeur (pièces)", "Rendu monnaie", "Imprimante tickets", "Lecteur QR", "Écran tactile"],
      variants: [
        {
          id: "full",
          title: "Full option",
          desc: "Billets + pièces + rendu monnaie + imprimante ticket + lecteur QR.",
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10"],
          items: [
            "f1-r11", // LKS
            "f1-r2",  // Chuangli CRT401
            "f1-r19", // Xishida Cashlogy
            "f1-r20", // Xishida indoor
            "f1-r12", // Seelinkin
            "f1-r9",  // Hongzhou Smart
            "f1-r13", // TouchWo
            "f1-r18", // Hongjiali (pas de réponse)
          ],
          video: { "f1-r12": "Seelinkin - video borne rendu monnaie billets (20-11).mp4" },
        },
        {
          id: "combine",
          title: "Full option + combiné téléphonique",
          desc: "Même borne full option, avec un combiné téléphonique (VoIP / SIP) pour appeler le support.",
          features: ["Combiné téléphonique"],
          prices: ["Prix AVEC combiné", "si on achète 1", "si on achète 10"],
          items: [
            "f1-r11", // LKS
            "f1-r2",  // Chuangli CRT401 (combiné inclus)
            "f1-r10", // LCDKIOSK (écarté : pas de module cash)
          ],
        },
      ],
    },
    {
      id: "mini",
      num: "2",
      title: "Mini borne",
      desc: "Borne compacte (10 à 16 pouces) de comptoir pour supérettes et petits commerces : encaissement, imprimante ticket et scanner dans un format réduit.",
      features: ["Format comptoir", "Écran 10\" – 16\"", "Imprimante tickets", "Scanner QR / code-barres", "Windows ou Android"],
      variants: [
        {
          id: "cash",
          title: "Mini borne avec cash (billets / pièces)",
          desc: "Mini borne qui encaisse l'espèces et rend la monnaie.",
          features: ["Billets + pièces", "Rendu monnaie"],
          prices: ["Prix SANS combiné", "si on achète 1", "si on achète 10"],
          items: [
            "f1-r3",  // Poling PL-CD101YC01 10.1"
            "f1-r7",  // Blu-Ray US-K101CB-1
            "f1-r4",  // Tcang TC-TOUCH-K12 15.6"
            "f1-r19", // Xishida Cashlogy 15.6"
            "f1-r20", // Xishida indoor 15.6"
          ],
        },
        {
          id: "sanscash",
          title: "Mini borne sans cash (carte / QR)",
          desc: "Mini kiosk ou borne self-checkout sans module billets / pièces : paiement par TPE, carte ou QR.",
          prices: ["Prix pour la quantit", "Prix unitaire"],
          items: [
            "f3-r51", // WestarPOS CRS001
            "f3-r34", // Topwise SK210 10.1"
            "f3-r33", // Topwise SK315 15.6"
          ],
        },
      ],
    },
    {
      id: "caisse",
      num: "3",
      title: "Caisse automatique",
      desc: "Caisse automatique de comptoir (boulangerie, supérette, petit commerce) : le client paie en espèces, la machine encaisse et rend la monnaie (billets + pièces).",
      features: ["Billets + pièces", "Rendu monnaie", "Recycleur de billets", "Écran client", "Imprimante tickets"],
      variants: [
        {
          id: "caisse",
          title: "Caisse automatique (boulangerie…)",
          prices: ["si on achète 1", "si on achète 10"],
          items: [
            "f1-r16", // Diversity DK-Z3725 EcoCash
            "f1-r19", // Xishida Cashlogy
            "f1-r3",  // Poling 10.1" cash register
            "f1-r7",  // Blu-Ray US-K101CB-1
            "f1-r20", // Xishida indoor
          ],
        },
      ],
    },
    {
      id: "deposit",
      num: "4",
      title: "Cash deposit",
      desc: "Machine de dépôt d'espèces : comptage, détection des faux billets, tri par coupure et coffre sécurisé.",
      features: ["Dépôt de billets en liasse", "Détection faux billets", "Comptage & tri", "Coffre sécurisé"],
      variants: [
        {
          id: "deposit",
          title: "Cash deposit",
          prices: ["si on achète 1", "si on achète 10"],
          items: [
            "f1-r15", // Diversity DK-BD006
            "f1-r5",  // SNBC BATM-N2200
          ],
        },
      ],
    },
    {
      id: "peripheriques",
      num: "5",
      title: "Accessoires & périphériques",
      desc: "Pièces à ajouter à une borne : imprimantes de tickets (intégrées ou mobiles) et terminaux de paiement « unattended » pour la carte bancaire.",
      features: ["Imprimantes kiosk 80 mm", "Imprimantes bluetooth", "Terminaux unattended (carte)"],
      variants: [
        {
          id: "imp-kiosk",
          title: "Imprimantes kiosk (intégrées 80 mm)",
          desc: "Imprimante thermique intégrée dans la borne, avec coupeur automatique.",
          prices: ["Prix pour la quantit", "Prix unitaire"],
          novideo: true,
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
          title: "Terminaux de paiement unattended (carte)",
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
