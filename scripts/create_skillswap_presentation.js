const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'deliverables', 'presentation');
const previewDir = path.join(outDir, 'previews');
fs.mkdirSync(previewDir, { recursive: true });

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'SkillSwap';
pptx.company = 'Projet App Framework';
pptx.subject = 'Architecture microservices SkillSwap';
pptx.title = 'SkillSwap - Architecture et microservices';
pptx.lang = 'fr-FR';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'fr-FR',
};
pptx.defineLayout({ name: 'CUSTOM_WIDE', width: 13.333, height: 7.5 });
pptx.layout = 'CUSTOM_WIDE';

const C = {
  ink: '17202A',
  muted: '5C6670',
  bg: 'F7F3EA',
  paper: 'FFFDF8',
  teal: '2A9D8F',
  coral: 'E76F51',
  navy: '264653',
  gold: 'E9C46A',
  line: 'D8CEC0',
  paleTeal: 'DFF3EE',
  paleCoral: 'FCE7DF',
  paleNavy: 'DEE8EE',
};

const slides = [];

function addSlide(title, subtitle, type = 'content') {
  const slide = pptx.addSlide();
  slide.background = { color: C.bg };
  if (type !== 'cover') {
    slide.addText(title, {
      x: 0.65,
      y: 0.35,
      w: 8.4,
      h: 0.55,
      fontFace: 'Aptos Display',
      fontSize: 25,
      bold: true,
      color: C.ink,
      margin: 0,
      breakLine: false,
      fit: 'shrink',
    });
    if (subtitle) {
      slide.addText(subtitle, {
        x: 0.67,
        y: 0.95,
        w: 9.6,
        h: 0.34,
        fontSize: 10.5,
        color: C.muted,
        margin: 0,
        fit: 'shrink',
      });
    }
    slide.addShape(pptx.ShapeType.line, {
      x: 0.65,
      y: 6.95,
      w: 12.05,
      h: 0,
      line: { color: C.line, width: 1 },
    });
    slide.addText('SkillSwap | Architecture microservices', {
      x: 0.65,
      y: 7.05,
      w: 4.3,
      h: 0.18,
      fontSize: 6.8,
      color: C.muted,
      margin: 0,
    });
  }
  return slide;
}

function text(slide, body, x, y, w, h, opts = {}) {
  slide.addText(body, {
    x,
    y,
    w,
    h,
    margin: 0.04,
    fontFace: opts.face || 'Aptos',
    fontSize: opts.size || 15,
    color: opts.color || C.ink,
    bold: Boolean(opts.bold),
    valign: opts.valign || 'mid',
    fit: 'shrink',
    breakLine: false,
    ...opts.extra,
  });
}

function pill(slide, label, x, y, w, color, fill) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h: 0.34,
    rectRadius: 0.08,
    fill: { color: fill },
    line: { color: fill },
  });
  text(slide, label, x + 0.08, y + 0.075, w - 0.16, 0.15, {
    size: 7.4,
    bold: true,
    color,
    valign: 'top',
  });
}

function card(slide, title, body, x, y, w, h, color = C.teal) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.06,
    fill: { color: C.paper },
    line: { color: C.line, width: 1 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x,
    y,
    w: 0.08,
    h,
    fill: { color },
    line: { color },
  });
  text(slide, title, x + 0.25, y + 0.18, w - 0.45, 0.28, {
    size: 12.4,
    bold: true,
    color: C.ink,
    valign: 'top',
  });
  text(slide, body, x + 0.25, y + 0.62, w - 0.45, h - 0.78, {
    size: 9.6,
    color: C.muted,
    valign: 'top',
  });
}

function smallBox(slide, label, value, x, y, w, color) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h: 0.78,
    rectRadius: 0.05,
    fill: { color: 'FFFFFF', transparency: 8 },
    line: { color: C.line, width: 1 },
  });
  text(slide, value, x + 0.15, y + 0.13, w - 0.3, 0.25, {
    size: 15,
    bold: true,
    color,
    valign: 'top',
  });
  text(slide, label, x + 0.15, y + 0.48, w - 0.3, 0.18, {
    size: 7.4,
    color: C.muted,
    valign: 'top',
  });
}

function arrow(slide, x1, y1, x2, y2, color = C.navy) {
  slide.addShape(pptx.ShapeType.line, {
    x: x1,
    y: y1,
    w: x2 - x1,
    h: y2 - y1,
    line: { color, width: 2, endArrowType: 'triangle' },
  });
}

function serviceNode(slide, title, body, x, y, w, h, color) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: 'FFFFFF' },
    line: { color, width: 2 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x,
    y,
    w,
    h: 0.33,
    fill: { color },
    line: { color },
  });
  text(slide, title, x + 0.2, y + 0.48, w - 0.4, 0.32, {
    size: 13,
    bold: true,
    color: C.ink,
    valign: 'top',
  });
  text(slide, body, x + 0.2, y + 0.95, w - 0.4, h - 1.1, {
    size: 9,
    color: C.muted,
    valign: 'top',
  });
}

function bullets(items) {
  return items.map((item) => ({ text: item, options: { bullet: { type: 'ul' } } }));
}

function addBullets(slide, items, x, y, w, h, size = 12, color = C.ink) {
  slide.addText(bullets(items), {
    x,
    y,
    w,
    h,
    margin: 0.02,
    fontSize: size,
    color,
    breakLine: false,
    fit: 'shrink',
    paraSpaceAfterPt: 5,
    bullet: { indent: 12 },
  });
}

function slideMeta(title, lines) {
  slides.push({ title, lines });
}

// 1 Cover
{
  const s = addSlide('', '', 'cover');
  s.background = { color: C.navy };
  s.addShape(pptx.ShapeType.arc, {
    x: 7.2,
    y: -1.4,
    w: 5.9,
    h: 5.9,
    adjustPoint: 0.38,
    line: { color: C.gold, transparency: 100 },
    fill: { color: C.gold, transparency: 8 },
  });
  s.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 5.75,
    w: 13.333,
    h: 1.75,
    fill: { color: C.teal },
    line: { color: C.teal },
  });
  text(s, 'SkillSwap', 0.75, 0.78, 7.4, 0.8, {
    face: 'Aptos Display',
    size: 39,
    bold: true,
    color: 'FFFFFF',
    valign: 'top',
  });
  text(s, 'Architecture de l’application et passage en microservices', 0.78, 1.82, 7.5, 0.75, {
    size: 21,
    color: 'FDF7E8',
    valign: 'top',
  });
  text(s, 'Projet Flutter + Node.js | Auth service séparé | Docker Compose', 0.8, 6.18, 8.2, 0.42, {
    size: 14,
    bold: true,
    color: 'FFFFFF',
    valign: 'top',
  });
  text(s, 'Présentation technique en français', 0.8, 6.72, 5.5, 0.24, {
    size: 8.5,
    color: 'E7FFFA',
    valign: 'top',
  });
  serviceNode(s, 'Frontend', 'Flutter Web\nInterface utilisateur', 8.7, 1.0, 2.95, 1.55, C.teal);
  serviceNode(s, 'API', 'Node.js\nREST + gateway', 8.0, 3.0, 2.95, 1.55, C.gold);
  serviceNode(s, 'Auth', 'Microservice\nlogin + signup', 9.55, 4.15, 2.95, 1.55, C.coral);
  slideMeta('SkillSwap', ['Architecture de l’application et passage en microservices']);
}

// 2 Overview
{
  const s = addSlide('1. Présentation générale de l’application', 'SkillSwap est une application d’échange de compétences basée sur le temps plutôt que sur l’argent.');
  text(s, 'L’idée principale', 0.75, 1.75, 3.3, 0.4, { size: 18, bold: true });
  text(s, 'Mettre en relation des utilisateurs qui veulent apprendre une compétence et partager une autre compétence en retour.', 0.75, 2.25, 4.3, 1.0, { size: 16, color: C.ink, valign: 'top' });
  smallBox(s, 'utilisateurs de démonstration', '3', 6.0, 1.65, 2.0, C.teal);
  smallBox(s, 'crédits temps au démarrage', '5+', 8.25, 1.65, 2.05, C.coral);
  smallBox(s, 'point d’entrée public', '8080', 10.55, 1.65, 2.0, C.navy);
  card(s, 'Exemple utilisateur', 'Zohra propose Anglais, Excel et Tableaux de bord. Elle cherche la conversation française et la prise de parole.', 6.0, 3.0, 6.55, 1.35, C.teal);
  card(s, 'Objectif pédagogique', 'Montrer une application complète avec interface, API REST, stockage local, authentification et déploiement Docker.', 6.0, 4.65, 6.55, 1.35, C.coral);
  slideMeta('Présentation générale', ['Application d’échange de compétences', 'Modèle basé sur les crédits temps', 'Démonstration complète frontend + backend']);
}

// 3 Features
{
  const s = addSlide('2. Fonctionnalités principales', 'Le frontend Flutter consomme les endpoints REST pour construire l’expérience utilisateur.');
  const features = [
    ['Authentification', 'Connexion et inscription avec email + mot de passe.'],
    ['Découverte', 'Matching local entre compétences offertes et recherchées.'],
    ['Sessions', 'Création d’une demande d’échange avec mode Chat ou Visio.'],
    ['Messagerie', 'Aperçu des conversations et envoi de messages.'],
    ['Avis', 'Ajout d’évaluations et calcul de la note moyenne.'],
    ['Profil', 'Compétences, bio, localisation et crédits temps.'],
  ];
  features.forEach((f, i) => {
    const x = 0.75 + (i % 3) * 4.15;
    const y = 1.65 + Math.floor(i / 3) * 2.25;
    card(s, f[0], f[1], x, y, 3.55, 1.55, [C.teal, C.coral, C.navy, C.gold, C.teal, C.coral][i]);
  });
  slideMeta('Fonctionnalités', features.map((f) => f[0]));
}

// 4 Stack
{
  const s = addSlide('3. Stack technique utilisée', 'Le projet reste léger: Flutter côté interface, Node.js natif côté serveur, Docker pour l’exécution.');
  serviceNode(s, 'Frontend Flutter', 'Dossier: frontend/lib\nService API: ApiService\nCible: Web + mobile', 0.8, 1.7, 3.45, 2.0, C.teal);
  serviceNode(s, 'Backend Node.js', 'Dossier: backend\nServeurs HTTP sans framework\nEndpoints REST JSON', 4.95, 1.7, 3.45, 2.0, C.navy);
  serviceNode(s, 'Docker Compose', '2 conteneurs\nports 8080 et 8081\nvariables d’environnement', 9.1, 1.7, 3.45, 2.0, C.coral);
  card(s, 'Pourquoi ce choix est adapté au projet', 'Le code est simple à expliquer, facile à lancer en local, et montre clairement la séparation entre interface, API métier, authentification et données.', 1.05, 4.6, 11.25, 1.15, C.gold);
  slideMeta('Stack technique', ['Flutter', 'Node.js', 'Docker Compose', 'REST JSON']);
}

// 5 Architecture
{
  const s = addSlide('4. Architecture globale', 'L’application garde un seul point d’entrée public pour le frontend, mais l’authentification est exécutée par un service séparé.');
  serviceNode(s, 'Utilisateur', 'Navigateur ou application mobile', 0.75, 2.25, 2.2, 1.35, C.navy);
  serviceNode(s, 'Frontend Flutter', 'Écrans, formulaires, appels HTTP', 3.45, 2.0, 2.45, 1.85, C.teal);
  serviceNode(s, 'skillswap-api', 'Gateway + API métier\nPort public 8080', 6.55, 1.55, 2.55, 2.65, C.gold);
  serviceNode(s, 'auth-service', 'Login + signup\nPort 8081', 10.1, 1.35, 2.45, 1.65, C.coral);
  serviceNode(s, 'db.json', 'Données demo partagées\nusers, reviews, sessions, threads', 10.1, 4.15, 2.45, 1.55, C.navy);
  arrow(s, 2.95, 2.95, 3.45, 2.95, C.navy);
  arrow(s, 5.9, 2.95, 6.55, 2.95, C.navy);
  arrow(s, 9.1, 2.45, 10.1, 2.15, C.coral);
  arrow(s, 9.1, 3.35, 10.1, 4.85, C.navy);
  arrow(s, 11.3, 3.0, 11.3, 4.15, C.navy);
  text(s, 'API REST JSON', 5.95, 2.55, 0.65, 0.3, { size: 8, bold: true, color: C.muted });
  text(s, 'proxy /api/auth/*', 9.18, 1.95, 0.85, 0.38, { size: 7.4, bold: true, color: C.coral });
  slideMeta('Architecture globale', ['Frontend -> API Gateway -> Auth service / Données']);
}

// 6 Services
{
  const s = addSlide('5. Découpage en microservices', 'Le projet utilise deux services pour rester clair et conforme à la limite demandée.');
  card(s, 'skillswap-api', 'Service principal. Il sert le frontend web, expose les endpoints métier, calcule le dashboard, les matches, les sessions, les messages et les avis.', 0.75, 1.7, 5.75, 2.0, C.gold);
  card(s, 'auth-service', 'Service spécialisé. Il gère uniquement la connexion, l’inscription, la validation des identifiants et la création de comptes.', 6.85, 1.7, 5.75, 2.0, C.coral);
  text(s, 'Pourquoi seulement 2 services ?', 0.9, 4.55, 3.5, 0.4, { size: 18, bold: true });
  addBullets(s, [
    'Le service Auth est isolé car c’est une responsabilité sensible.',
    'Le reste du domaine reste groupé pour éviter une architecture trop compliquée.',
    'La séparation est visible dans Docker Compose et dans les ports.',
  ], 0.95, 5.05, 11.4, 1.0, 12);
  slideMeta('Découpage microservices', ['skillswap-api', 'auth-service', 'limite de complexité maîtrisée']);
}

// 7 Auth
{
  const s = addSlide('6. Service Auth: rôle et endpoints', 'Le microservice Auth contient la logique qui concerne les comptes utilisateurs.');
  serviceNode(s, 'POST /api/auth/login', 'Entrée: email, password\nTraitement: recherche utilisateur\nSortie: profil public ou erreur 401', 0.85, 1.75, 5.6, 1.9, C.coral);
  serviceNode(s, 'POST /api/auth/signup', 'Entrée: nom, email, password, profil\nTraitement: vérifie email unique\nSortie: nouveau profil public', 6.85, 1.75, 5.6, 1.9, C.teal);
  card(s, 'Données renvoyées', 'Le service ne renvoie pas directement tout l’objet interne. Il construit un profil public avec id, nom, email, localisation, compétences, crédits temps, note et nombre d’avis.', 0.85, 4.55, 11.6, 1.35, C.navy);
  slideMeta('Auth service', ['login', 'signup', 'profil public', 'erreurs JSON']);
}

// 8 Gateway
{
  const s = addSlide('7. API Gateway et endpoints métier', 'Le service principal centralise les appels venant du frontend et redirige seulement l’authentification vers le microservice Auth.');
  card(s, 'Routage Auth', 'Si la route commence par /api/auth/, skillswap-api envoie la requête vers AUTH_SERVICE_URL.', 0.75, 1.55, 5.8, 1.5, C.coral);
  card(s, 'Routes métier', 'Les routes dashboard, thread, messages, reviews, users et matches restent dans skillswap-api.', 6.8, 1.55, 5.8, 1.5, C.gold);
  text(s, 'Endpoints principaux', 0.9, 3.75, 3.1, 0.34, { size: 17, bold: true });
  addBullets(s, [
    'GET /api/overview: dashboard complet pour un utilisateur.',
    'GET /api/thread: détails d’une conversation.',
    'POST /api/messages: ajout d’un message.',
    'POST /api/matches/request: création d’une demande d’échange.',
    'POST /api/reviews: ajout d’un avis.',
    'GET /api/users: liste des profils publics.',
  ], 0.95, 4.2, 11.35, 1.7, 11.2);
  slideMeta('API Gateway', ['Proxy auth', 'Routes métier REST', 'Un seul point d’entrée frontend']);
}

// 9 Login flow
{
  const s = addSlide('8. Flux de connexion', 'Le frontend ne connaît que le port 8080; le gateway s’occupe de contacter le service Auth.');
  const xs = [0.8, 3.55, 6.35, 9.25];
  const names = ['Utilisateur', 'Flutter', 'skillswap-api', 'auth-service'];
  const colors = [C.navy, C.teal, C.gold, C.coral];
  names.forEach((n, i) => serviceNode(s, n, i === 0 ? 'email + password' : i === 1 ? 'ApiService.login()' : i === 2 ? 'proxy auth' : 'vérification', xs[i], 1.65, 2.3, 1.25, colors[i]));
  arrow(s, 3.1, 2.25, 3.55, 2.25, C.navy);
  arrow(s, 5.85, 2.25, 6.35, 2.25, C.navy);
  arrow(s, 8.65, 2.25, 9.25, 2.25, C.coral);
  arrow(s, 10.4, 3.0, 7.55, 4.15, C.teal);
  arrow(s, 6.95, 4.45, 4.65, 4.45, C.teal);
  arrow(s, 4.05, 4.45, 2.0, 4.45, C.teal);
  text(s, '1', 3.22, 1.88, 0.18, 0.2, { size: 10, bold: true, color: C.navy });
  text(s, '2', 5.98, 1.88, 0.18, 0.2, { size: 10, bold: true, color: C.navy });
  text(s, '3', 8.82, 1.88, 0.18, 0.2, { size: 10, bold: true, color: C.coral });
  text(s, '4. profil public JSON', 4.35, 4.75, 4.8, 0.35, { size: 15, bold: true, color: C.teal });
  card(s, 'Résultat', 'Si les identifiants sont corrects, l’application reçoit le profil utilisateur. Sinon, elle affiche une erreur de connexion.', 0.95, 5.55, 11.35, 0.85, C.teal);
  slideMeta('Flux de connexion', ['Utilisateur -> Flutter -> API Gateway -> Auth service -> profil public']);
}

// 10 Data
{
  const s = addSlide('9. Modèle de données', 'Pour la démonstration, les deux services utilisent le même fichier de données local.');
  serviceNode(s, 'users', 'profils, email, mot de passe, localisation, compétences, crédits', 0.85, 1.7, 2.7, 1.55, C.teal);
  serviceNode(s, 'reviews', 'note, commentaire, auteur, compétence évaluée', 3.85, 1.7, 2.7, 1.55, C.coral);
  serviceNode(s, 'sessions', 'demandeur, partenaire, titre, mode, statut, date', 6.85, 1.7, 2.7, 1.55, C.gold);
  serviceNode(s, 'threads', 'participants et messages d’une conversation', 9.85, 1.7, 2.7, 1.55, C.navy);
  card(s, 'Important', 'db.json est pratique pour un projet académique: simple à lire et à tester. En production, on remplacerait ce fichier par PostgreSQL, MongoDB ou un service cloud.', 1.1, 4.45, 11.05, 1.25, C.navy);
  slideMeta('Modèle de données', ['users', 'reviews', 'sessions', 'threads', 'db.json partagé']);
}

// 11 Docker
{
  const s = addSlide('10. Déploiement avec Docker Compose', 'Compose lance les services avec leurs ports, variables et volume partagé.');
  serviceNode(s, 'skillswap-api', 'build: Dockerfile\nport: 8080:8080\nAUTH_SERVICE_URL=http://auth-service:8081', 0.85, 1.65, 5.55, 2.15, C.gold);
  serviceNode(s, 'auth-service', 'build: Dockerfile.auth\nport: 8081:8081\nDB_PATH=/data/db.json', 6.95, 1.65, 5.55, 2.15, C.coral);
  card(s, 'Commande de lancement', 'docker compose up --build', 0.95, 4.65, 5.4, 0.9, C.teal);
  card(s, 'URL de l’application', 'http://localhost:8080', 7.05, 4.65, 5.4, 0.9, C.navy);
  slideMeta('Docker Compose', ['2 conteneurs', 'ports 8080/8081', 'volume db.json']);
}

// 12 Quality
{
  const s = addSlide('11. Points forts et limites', 'Le projet montre une architecture microservices compréhensible, avec quelques limites normales pour une démonstration.');
  card(s, 'Points forts', 'Architecture simple, API REST claire, microservice Auth séparé, frontend inchangé, Docker Compose prêt pour la démonstration.', 0.85, 1.65, 5.6, 2.25, C.teal);
  card(s, 'Limites actuelles', 'Mot de passe en clair, fichier JSON partagé, pas de token JWT, pas de base de données réelle, pas de tests automatisés complets.', 6.85, 1.65, 5.6, 2.25, C.coral);
  text(s, 'Améliorations possibles', 0.95, 4.75, 3.7, 0.34, { size: 17, bold: true });
  addBullets(s, [
    'Ajouter JWT et hash des mots de passe avec bcrypt.',
    'Remplacer db.json par une vraie base de données.',
    'Ajouter un service messagerie si on veut un 3e microservice.',
    'Ajouter des tests API et une documentation OpenAPI.',
  ], 1.0, 5.22, 11.25, 1.1, 11.5);
  slideMeta('Points forts et limites', ['Séparation claire', 'Limites de demo', 'Pistes d’amélioration']);
}

// 13 Conclusion
{
  const s = addSlide('12. Conclusion', 'SkillSwap est maintenant présenté comme une application complète avec architecture microservices légère.');
  text(s, 'Ce que le projet démontre', 0.9, 1.7, 5.2, 0.45, { size: 22, bold: true });
  addBullets(s, [
    'Une interface Flutter connectée à une API REST.',
    'Un backend Node.js séparé en service principal et service Auth.',
    'Un routage propre via le gateway.',
    'Un déploiement reproductible avec Docker Compose.',
  ], 0.95, 2.35, 5.55, 1.95, 13);
  serviceNode(s, 'Compte demo', 'email: zohra@skillswap.app\nmot de passe: zohra123', 7.2, 1.9, 4.6, 1.55, C.teal);
  serviceNode(s, 'Message final', 'Le découpage reste simple, mais il prouve le principe microservices demandé.', 7.2, 4.0, 4.6, 1.55, C.coral);
  slideMeta('Conclusion', ['Application complète', 'Microservices simples', 'Prête pour la soutenance']);
}

// Add slide numbers
pptx._slides.forEach((slide, idx) => {
  if (idx === 0) return;
  slide.addText(String(idx), {
    x: 12.42,
    y: 7.05,
    w: 0.3,
    h: 0.18,
    fontSize: 6.8,
    color: C.muted,
    margin: 0,
    align: 'right',
  });
});

const pptxPath = path.join(outDir, 'SkillSwap_presentation_architecture_microservices.pptx');

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function svgWrap(line, maxChars) {
  const words = line.split(/\s+/);
  const out = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      out.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) out.push(current);
  return out;
}

function previewSvg(slide, index) {
  const dark = index === 0;
  const bg = dark ? C.navy : C.bg;
  const titleColor = dark ? 'FFFFFF' : C.ink;
  const subColor = dark ? 'FDF7E8' : C.muted;
  const chunks = [];
  chunks.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">`);
  chunks.push(`<rect width="1600" height="900" fill="#${bg}"/>`);
  if (index === 0) {
    chunks.push(`<circle cx="1270" cy="120" r="280" fill="#${C.gold}" opacity="0.9"/>`);
    chunks.push(`<rect x="0" y="690" width="1600" height="210" fill="#${C.teal}"/>`);
    chunks.push(`<text x="92" y="190" font-family="Aptos Display, Arial" font-size="76" font-weight="700" fill="#FFFFFF">SkillSwap</text>`);
    chunks.push(`<text x="96" y="285" font-family="Aptos, Arial" font-size="36" fill="#FDF7E8">Architecture de l’application et passage en microservices</text>`);
    chunks.push(`<text x="96" y="760" font-family="Aptos, Arial" font-size="28" font-weight="700" fill="#FFFFFF">Projet Flutter + Node.js | Auth service séparé | Docker Compose</text>`);
  } else {
    chunks.push(`<text x="78" y="86" font-family="Aptos Display, Arial" font-size="40" font-weight="700" fill="#${titleColor}">${esc(slide.title)}</text>`);
    let y = 135;
    for (const line of slide.lines.slice(0, 7)) {
      const wrapped = svgWrap(line, 66);
      for (const part of wrapped) {
        chunks.push(`<text x="96" y="${y}" font-family="Aptos, Arial" font-size="25" fill="#${subColor}">${esc(part)}</text>`);
        y += 38;
      }
    }
    chunks.push(`<line x1="78" y1="835" x2="1525" y2="835" stroke="#${C.line}" stroke-width="2"/>`);
    chunks.push(`<text x="78" y="872" font-family="Aptos, Arial" font-size="14" fill="#${C.muted}">SkillSwap | Architecture microservices</text>`);
    chunks.push(`<text x="1500" y="872" font-family="Aptos, Arial" font-size="14" text-anchor="end" fill="#${C.muted}">${index}</text>`);
  }
  chunks.push(`</svg>`);
  return chunks.join('');
}

async function main() {
  await pptx.writeFile({ fileName: pptxPath });

  const previews = [];
  for (let i = 0; i < slides.length; i += 1) {
    const file = path.join(previewDir, `slide_${String(i + 1).padStart(2, '0')}.png`);
    await sharp(Buffer.from(previewSvg(slides[i], i))).png().toFile(file);
    previews.push(file);
  }

  const manifest = {
    pptx: pptxPath,
    previewDir,
    slides: slides.length,
    previews,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
