const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'deliverables', 'presentation');
const previewDir = path.join(outDir, 'petadopt_style_previews');
fs.mkdirSync(previewDir, { recursive: true });

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'SkillSwap';
pptx.company = 'Projet App Framework';
pptx.subject = 'SkillSwap architecture microservices';
pptx.title = 'SkillSwap - Presentation style PetAdopt';
pptx.lang = 'fr-FR';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'fr-FR',
};

const C = {
  blue: '1676B8',
  dark: '1F2937',
  text: '2B2B2B',
  muted: '666666',
  light: 'EEF7FF',
  cyan: '0EA5E9',
  purple: '7C3AED',
  green: '10B981',
  orange: 'F97316',
  red: 'EF4444',
  gray: 'F3F4F6',
  line: 'D8DEE9',
};

const W = 13.333;
const H = 7.5;
const slidesMeta = [];

function addBase(title, pageNo) {
  const s = pptx.addSlide();
  s.background = { color: 'FFFFFF' };
  if (title) {
    s.addText(title, {
      x: 0.55,
      y: 0.35,
      w: 10.8,
      h: 0.45,
      margin: 0,
      fontSize: 24,
      bold: true,
      color: C.blue,
      fit: 'shrink',
    });
  }
  if (pageNo) {
    s.addText(String(pageNo), {
      x: 12.25,
      y: 6.95,
      w: 0.45,
      h: 0.25,
      margin: 0,
      fontSize: 12,
      color: C.muted,
      align: 'right',
    });
  }
  return s;
}

function addMeta(title, lines = []) {
  slidesMeta.push({ title, lines });
}

function text(s, value, x, y, w, h, opt = {}) {
  s.addText(value, {
    x,
    y,
    w,
    h,
    margin: opt.margin ?? 0.04,
    fontSize: opt.size ?? 14,
    bold: Boolean(opt.bold),
    italic: Boolean(opt.italic),
    color: opt.color ?? C.text,
    align: opt.align ?? 'left',
    valign: opt.valign ?? 'top',
    fontFace: opt.face ?? 'Aptos',
    fit: 'shrink',
    breakLine: false,
    ...opt.extra,
  });
}

function bulletList(s, items, x, y, w, h, opt = {}) {
  s.addText(
    items.map((item) => ({ text: item, options: { bullet: { type: 'ul' } } })),
    {
      x,
      y,
      w,
      h,
      margin: 0.03,
      fontSize: opt.size ?? 12.5,
      color: opt.color ?? C.text,
      fit: 'shrink',
      paraSpaceAfterPt: opt.space ?? 8,
      bullet: { indent: 14 },
    }
  );
}

function card(s, icon, title, body, x, y, w, h, color = C.blue) {
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.06,
    fill: { color: 'FFFFFF' },
    line: { color: C.line, width: 1 },
  });
  text(s, icon, x + 0.18, y + 0.16, 0.42, 0.3, { size: 16, color, margin: 0 });
  text(s, title, x + 0.68, y + 0.15, w - 0.85, 0.28, {
    size: 13.5,
    bold: true,
    color,
    margin: 0,
  });
  text(s, body, x + 0.68, y + 0.52, w - 0.85, h - 0.65, {
    size: 10,
    color: C.text,
    margin: 0,
  });
}

function serviceCard(s, title, port, stack, bullets, x, y, w, h, color) {
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.07,
    fill: { color: 'FFFFFF' },
    line: { color, width: 1.6 },
  });
  text(s, title, x + 0.22, y + 0.18, w - 0.44, 0.3, {
    size: 14,
    bold: true,
    color,
  });
  text(s, port, x + w - 0.95, y + 0.18, 0.65, 0.24, {
    size: 11,
    bold: true,
    color: C.muted,
    align: 'right',
  });
  text(s, stack, x + 0.22, y + 0.55, w - 0.44, 0.26, {
    size: 10.5,
    bold: true,
    color: C.dark,
  });
  bulletList(s, bullets, x + 0.25, y + 0.92, w - 0.45, h - 1.0, {
    size: 9.6,
    space: 4,
  });
}

function codeBox(s, title, code, x, y, w, h) {
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.04,
    fill: { color: '111827' },
    line: { color: '111827' },
  });
  text(s, title, x + 0.18, y + 0.16, w - 0.36, 0.24, {
    size: 10,
    bold: true,
    color: '93C5FD',
    face: 'Consolas',
  });
  text(s, code, x + 0.18, y + 0.55, w - 0.36, h - 0.7, {
    size: 8.4,
    color: 'E5E7EB',
    face: 'Consolas',
    margin: 0.02,
  });
}

function dbTable(s, title, rows, x, y, w, h, color) {
  text(s, title, x, y, w, 0.36, { size: 18, bold: true, color });
  const tableY = y + 0.55;
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y: tableY,
    w,
    h,
    rectRadius: 0.03,
    fill: { color: 'FFFFFF' },
    line: { color: C.line },
  });
  const colW = [w * 0.32, w * 0.68];
  s.addShape(pptx.ShapeType.rect, {
    x,
    y: tableY,
    w,
    h: 0.42,
    fill: { color },
    line: { color },
  });
  text(s, 'Champ', x + 0.12, tableY + 0.11, colW[0] - 0.18, 0.16, {
    size: 9.5,
    bold: true,
    color: 'FFFFFF',
  });
  text(s, 'Rôle', x + colW[0] + 0.12, tableY + 0.11, colW[1] - 0.18, 0.16, {
    size: 9.5,
    bold: true,
    color: 'FFFFFF',
  });
  rows.forEach((row, i) => {
    const yy = tableY + 0.42 + i * 0.36;
    if (i % 2 === 0) {
      s.addShape(pptx.ShapeType.rect, {
        x,
        y: yy,
        w,
        h: 0.36,
        fill: { color: C.gray },
        line: { color: C.gray },
      });
    }
    text(s, row[0], x + 0.12, yy + 0.08, colW[0] - 0.18, 0.16, {
      size: 8.6,
      bold: true,
      color: C.dark,
    });
    text(s, row[1], x + colW[0] + 0.12, yy + 0.08, colW[1] - 0.18, 0.16, {
      size: 8.3,
      color: C.text,
    });
  });
}

function archNode(s, label, detail, x, y, w, color) {
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h: 0.92,
    rectRadius: 0.05,
    fill: { color: 'FFFFFF' },
    line: { color, width: 1.5 },
  });
  text(s, label, x + 0.15, y + 0.15, w - 0.3, 0.24, {
    size: 11.5,
    bold: true,
    color,
    align: 'center',
  });
  text(s, detail, x + 0.15, y + 0.5, w - 0.3, 0.22, {
    size: 8.5,
    color: C.muted,
    align: 'center',
  });
}

function arrow(s, x1, y1, x2, y2, color = C.blue) {
  s.addShape(pptx.ShapeType.line, {
    x: x1,
    y: y1,
    w: x2 - x1,
    h: y2 - y1,
    line: { color, width: 1.6, endArrowType: 'triangle' },
  });
}

// 1
{
  const s = addBase('', 1);
  s.background = { color: 'F8FBFF' };
  text(s, '🔁', 0.7, 0.6, 0.6, 0.5, { size: 26 });
  text(s, 'SkillSwap', 0.75, 1.25, 6.0, 0.65, {
    size: 38,
    bold: true,
    color: C.blue,
  });
  text(s, "Application d'échange de compétences", 0.78, 2.05, 8.4, 0.45, {
    size: 21,
    color: C.dark,
  });
  text(s, 'Architecture Microservices · Flutter · Node.js · Docker', 0.78, 2.78, 8.5, 0.32, {
    size: 15,
    color: C.muted,
  });
  text(s, 'Elaboré par:', 0.78, 5.15, 2.0, 0.28, { size: 13, color: C.dark });
  text(s, 'Votre nom', 0.78, 5.55, 3.4, 0.28, { size: 14, bold: true, color: C.blue });
  s.addShape(pptx.ShapeType.arc, {
    x: 8.35,
    y: 0.8,
    w: 3.3,
    h: 3.3,
    adjustPoint: 0.3,
    fill: { color: C.light },
    line: { color: C.light },
  });
  archNode(s, 'Flutter', 'Interface', 8.1, 1.2, 1.75, C.green);
  archNode(s, 'API', 'Gateway', 9.85, 2.45, 1.75, C.blue);
  archNode(s, 'Auth', 'Microservice', 8.3, 3.7, 1.75, C.purple);
  arrow(s, 9.2, 2.12, 10.1, 2.45, C.green);
  arrow(s, 9.75, 3.35, 9.15, 3.7, C.blue);
  addMeta('SkillSwap', ['Application d’échange de compétences', 'Architecture Microservices · Flutter · Node.js · Docker']);
}

// 2
{
  const s = addBase('Présentation du Projet', 2);
  text(s, "Qu'est-ce que SkillSwap ?", 0.75, 1.25, 5.0, 0.35, { size: 18, bold: true });
  text(
    s,
    "SkillSwap est une application complète d'échange de compétences. Les utilisateurs peuvent s'inscrire, trouver des partenaires proches, proposer leurs compétences, demander des sessions et communiquer via une messagerie.",
    0.75,
    1.75,
    11.5,
    0.85,
    { size: 13.2, color: C.text }
  );
  card(s, '🔐', 'Authentification', 'Connexion et inscription via un service Auth séparé.', 0.8, 3.0, 5.6, 0.95, C.purple);
  card(s, '🤝', 'Matching de compétences', 'Comparaison entre compétences proposées et recherchées.', 6.85, 3.0, 5.6, 0.95, C.green);
  card(s, '💬', 'Messagerie', 'Threads, messages et aperçu des conversations.', 0.8, 4.35, 5.6, 0.95, C.blue);
  card(s, '📱', 'Interface Flutter', 'Application web/mobile avec écrans de connexion et dashboard.', 6.85, 4.35, 5.6, 0.95, C.orange);
  addMeta('Présentation du Projet', ['Qu’est-ce que SkillSwap ?', 'Authentification', 'Matching', 'Messagerie', 'Flutter']);
}

// 3
{
  const s = addBase('Architecture Microservices', 3);
  text(s, 'Vue globale de la solution', 0.8, 1.05, 4.8, 0.32, { size: 16, bold: true });
  archNode(s, 'Client Flutter', 'web / mobile', 0.8, 2.5, 2.0, C.green);
  archNode(s, 'skillswap-api', 'port 8080', 3.8, 2.5, 2.2, C.blue);
  archNode(s, 'auth-service', 'port 8081', 7.0, 1.55, 2.2, C.purple);
  archNode(s, 'db.json', 'données demo', 7.0, 3.45, 2.2, C.orange);
  archNode(s, 'Docker Compose', 'orchestration', 10.1, 2.5, 2.2, C.dark);
  arrow(s, 2.8, 2.95, 3.8, 2.95, C.green);
  arrow(s, 6.0, 2.8, 7.0, 2.1, C.purple);
  arrow(s, 6.0, 3.1, 7.0, 3.9, C.orange);
  arrow(s, 9.2, 2.95, 10.1, 2.95, C.dark);
  text(s, 'Le frontend garde un seul point d’entrée: http://localhost:8080', 0.8, 5.25, 11.5, 0.36, { size: 16, bold: true, color: C.blue, align: 'center' });
  addMeta('Architecture Microservices', ['Client Flutter -> API Gateway -> Auth service / db.json', 'Docker Compose orchestre les services']);
}

// 4
{
  const s = addBase('Les bases de données', 4);
  dbTable(
    s,
    'Base de données des utilisateurs (db.json)',
    [
      ['id', 'identifiant unique utilisateur'],
      ['name', 'nom affiché dans l’application'],
      ['email', 'utilisé pour login'],
      ['password', 'mot de passe demo'],
      ['offeredSkills', 'compétences proposées'],
      ['wantedSkills', 'compétences recherchées'],
      ['timeCredits', 'crédits de temps'],
    ],
    0.95,
    1.25,
    11.4,
    3.2,
    C.purple
  );
  text(s, 'Cette base locale est partagée par les deux services pendant la démonstration.', 1.0, 5.35, 10.8, 0.32, { size: 14, color: C.muted });
  addMeta('Les bases de données', ['Base de données des utilisateurs (db.json)']);
}

// 5
{
  const s = addBase('Les bases de données', 5);
  dbTable(
    s,
    'Données métier SkillSwap',
    [
      ['reviews', 'avis, notes, commentaires et compétences évaluées'],
      ['sessions', 'demandes d’échange, statut, mode et date'],
      ['threads', 'conversations entre deux utilisateurs'],
      ['messages', 'contenu des messages et date d’envoi'],
      ['lat / lng', 'coordonnées pour calculer la distance'],
      ['rating', 'calculé depuis les avis'],
    ],
    0.95,
    1.25,
    11.4,
    3.0,
    C.blue
  );
  text(s, 'Dans une version production, db.json peut être remplacé par PostgreSQL, MongoDB ou Supabase.', 1.0, 5.25, 10.8, 0.32, { size: 14, color: C.muted });
  addMeta('Les bases de données', ['Données métier: reviews, sessions, threads, messages']);
}

// 6
{
  const s = addBase('Les Microservices Backend', 6);
  serviceCard(s, '🌐 API Gateway', ':8080', 'Node.js HTTP + fetch', ['Route les requêtes venant de Flutter', 'Sert aussi le build web', 'Redirige /api/auth/* vers Auth Service'], 0.65, 1.15, 5.95, 1.7, C.blue);
  serviceCard(s, '🔐 Auth Service', ':8081', 'Node.js HTTP + db.json', ['Inscription des utilisateurs', 'Connexion email + mot de passe', 'Retourne un profil public'], 6.9, 1.15, 5.75, 1.7, C.purple);
  serviceCard(s, '🤝 Matching métier', ':8080', 'Fonctions dans skillswap-api', ['Compare offeredSkills et wantedSkills', 'Calcule la compatibilité', 'Ajoute distance locale'], 0.65, 3.35, 5.95, 1.7, C.green);
  serviceCard(s, '💬 Sessions + Messages', ':8080', 'REST JSON', ['Crée une demande d’échange', 'Assure un thread de discussion', 'Enregistre les avis'], 6.9, 3.35, 5.75, 1.7, C.orange);
  addMeta('Les Microservices Backend', ['API Gateway', 'Auth Service', 'Matching', 'Sessions + Messages']);
}

// 7
{
  const s = addBase('Auth Service', 7);
  text(s, 'Connexion au fichier db.json', 0.8, 1.1, 5.2, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'backend/auth-service.js',
    `const port = Number(process.env.PORT || 8081);\nconst dbPath = process.env.DB_PATH\n  ? path.resolve(process.env.DB_PATH)\n  : path.join(__dirname, 'db.json');\n\nfunction loadDb() {\n  ensureDb();\n  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));\n}`,
    0.8,
    1.65,
    11.7,
    4.15
  );
  addMeta('Auth Service', ['Connexion db.json', 'PORT 8081', 'DB_PATH']);
}

// 8
{
  const s = addBase('Auth Service', 8);
  text(s, 'Profil public retourné au frontend', 0.8, 1.1, 6.0, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'publicUser(db, user)',
    `return {\n  id: user.id,\n  name: user.name,\n  email: user.email,\n  location: user.location,\n  offeredSkills: user.offeredSkills,\n  wantedSkills: user.wantedSkills,\n  timeCredits: user.timeCredits,\n  rating: Number(rating.toFixed(1)),\n  reviewCount: userReviews.length,\n};`,
    0.8,
    1.65,
    11.7,
    4.15
  );
  addMeta('Auth Service', ['Profil public', 'Pas de données inutiles côté client']);
}

// 9
{
  const s = addBase('Auth Service', 9);
  text(s, 'Register', 0.8, 1.1, 4.0, 0.35, { size: 18, bold: true });
  codeBox(
    s,
    'POST /api/auth/signup',
    `if (!body.name || !body.email || !body.password) {\n  json(res, 400, { error: 'Champs obligatoires manquants' });\n  return;\n}\nif (db.users.some((user) => user.email === body.email)) {\n  json(res, 409, { error: 'Cet email existe deja' });\n  return;\n}\n\nconst newUser = {\n  id: \`u_\${crypto.randomUUID()}\`,\n  name: body.name,\n  email: body.email,\n  password: body.password,\n  timeCredits: 5,\n};`,
    0.8,
    1.65,
    11.7,
    4.45
  );
  addMeta('Auth Service', ['Register', 'validation', 'email unique', 'nouvel utilisateur']);
}

// 10
{
  const s = addBase('Auth Service', 10);
  text(s, 'Login', 0.8, 1.1, 4.0, 0.35, { size: 18, bold: true });
  codeBox(
    s,
    'POST /api/auth/login',
    `const user = db.users.find(\n  (item) => item.email === body.email && item.password === body.password\n);\n\nif (!user) {\n  json(res, 401, { error: 'Identifiants invalides' });\n  return;\n}\n\njson(res, 200, { user: publicUser(db, user) });`,
    0.8,
    1.65,
    11.7,
    4.15
  );
  addMeta('Auth Service', ['Login', 'vérification email/password', 'réponse 401 si invalide']);
}

// 11
{
  const s = addBase('skillswap-api', 11);
  text(s, 'Initialisation du service principal', 0.8, 1.1, 6.5, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'backend/server.js',
    `const port = Number(process.env.PORT || 8080);\nconst authServiceUrl = process.env.AUTH_SERVICE_URL || '';\nconst staticDir = process.env.STATIC_DIR\n  ? path.resolve(process.env.STATIC_DIR)\n  : path.join(__dirname, '..', 'frontend', 'build', 'web');\n\nif (req.method === 'GET' && url.pathname === '/health') {\n  json(res, 200, {\n    ok: true,\n    service: 'skillswap-api',\n    authService: Boolean(authServiceUrl)\n  });\n}`,
    0.8,
    1.65,
    11.7,
    4.35
  );
  addMeta('skillswap-api', ['PORT 8080', 'AUTH_SERVICE_URL', 'health check']);
}

// 12
{
  const s = addBase('skillswap-api', 12);
  text(s, 'Redirection vers Auth Service', 0.8, 1.1, 6.5, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'proxyAuthRequest(req, res, url)',
    `if (!authServiceUrl || !url.pathname.startsWith('/api/auth/')) {\n  return false;\n}\n\nconst response = await fetch(\n  \`\${authServiceUrl}\${url.pathname}\`,\n  {\n    method: req.method,\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(body),\n  }\n);`,
    0.8,
    1.65,
    11.7,
    4.35
  );
  addMeta('skillswap-api', ['Proxy des routes /api/auth/* vers auth-service']);
}

// 13
{
  const s = addBase('Matching Service', 13);
  text(s, 'Calcul de compatibilité', 0.8, 1.1, 5.5, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'buildMatches(db, userId)',
    `const canTeach = user.offeredSkills.filter((skill) =>\n  currentUser.wantedSkills.includes(skill)\n);\nconst wantsFromYou = currentUser.offeredSkills.filter((skill) =>\n  user.wantedSkills.includes(skill)\n);\n\nreturn {\n  ...publicUser(db, user),\n  distanceKm: distanceBetween(currentUser, user),\n  compatibility: Math.min(98, 68 + canTeach.length * 14 + wantsFromYou.length * 12),\n  canTeach,\n  wantsFromYou,\n};`,
    0.8,
    1.65,
    11.7,
    4.5
  );
  addMeta('Matching Service', ['Compétences communes', 'distance', 'score de compatibilité']);
}

// 14
{
  const s = addBase('Sessions Service', 14);
  text(s, 'Création d’une demande d’échange', 0.8, 1.1, 6.8, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'POST /api/matches/request',
    `const newSession = {\n  id: \`s_\${crypto.randomUUID()}\`,\n  requesterId: requester.id,\n  partnerId: partner.id,\n  title: \`\${body.offerSkill || 'Competence'} contre \${body.wantSkill || 'competence'}\`,\n  mode: body.mode || 'Visio',\n  status: 'Demande envoyee',\n  durationMinutes: Number(body.durationMinutes || 45),\n};\n\ndb.sessions.unshift(newSession);\nsaveDb(db);`,
    0.8,
    1.65,
    11.7,
    4.35
  );
  addMeta('Sessions Service', ['Demande d’échange', 'session', 'sauvegarde db.json']);
}

// 15
{
  const s = addBase("Flux d'authentification", 15);
  text(s, 'Communication entre les services', 0.8, 1.05, 5.4, 0.28, { size: 15, bold: true, color: C.muted });
  codeBox(
    s,
    'frontend/lib/services/api_service.dart',
    `final response = await http.post(\n  _uri('/api/auth/login'),\n  headers: {'Content-Type': 'application/json'},\n  body: jsonEncode({\n    'email': email,\n    'password': password,\n  }),\n);`,
    0.7,
    1.55,
    5.6,
    3.0
  );
  codeBox(
    s,
    'gateway -> auth-service',
    `Flutter\n  ↓ /api/auth/login\nskillswap-api :8080\n  ↓ proxyAuthRequest\nAuth Service :8081\n  ↓\ndb.json\n  ↓\nProfil public JSON`,
    7.05,
    1.55,
    5.55,
    3.0
  );
  text(s, 'Flux : Flutter → API Gateway → Auth Service → db.json → Profil public', 0.9, 5.55, 11.3, 0.36, { size: 15.5, bold: true, color: C.blue, align: 'center' });
  addMeta("Flux d'authentification", ['Flutter -> API Gateway -> Auth Service -> db.json']);
}

// 16
{
  const s = addBase('api_service.dart', 16);
  text(s, 'Le frontend appelle toujours le même baseUrl', 0.8, 1.1, 7.5, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'ApiService',
    `class ApiService {\n  ApiService({required this.baseUrl});\n\n  final String baseUrl;\n\n  Uri _uri(String path, [Map<String, String>? query]) =>\n      Uri.parse('\$baseUrl\$path').replace(queryParameters: query);\n\n  Future<DashboardData> fetchDashboard(String userId) async {\n    final response = await http.get(_uri('/api/overview', {'userId': userId}));\n    return DashboardData.fromJson(jsonDecode(response.body));\n  }\n}`,
    0.8,
    1.65,
    11.7,
    4.3
  );
  addMeta('api_service.dart', ['baseUrl unique', 'REST JSON', 'Dashboard']);
}

// 17
{
  const s = addBase('frontend app.dart', 17);
  text(s, 'Configuration de l’URL backend', 0.8, 1.1, 6.4, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'frontend/lib/app.dart',
    `String _baseUrl() {\n  const dockerBaseUrl = String.fromEnvironment('API_BASE_URL');\n  if (dockerBaseUrl.isNotEmpty) {\n    return dockerBaseUrl;\n  }\n\n  if (kIsWeb) {\n    return 'http://127.0.0.1:8080';\n  }\n\n  return 'http://10.0.2.2:8080';\n}`,
    0.8,
    1.65,
    11.7,
    4.15
  );
  addMeta('frontend app.dart', ['API_BASE_URL', 'web localhost', 'Android emulator']);
}

// 18
{
  const s = addBase('Interface Flutter (Screens)', 18);
  card(s, '🔐', 'Login / Register', 'Formulaire de connexion et inscription. Champs email, mot de passe, ville, bio et compétences.', 0.8, 1.25, 5.75, 1.0, C.purple);
  card(s, '🏠', 'Dashboard', 'Vue principale avec profil, statistiques, matches, sessions et conversations.', 6.85, 1.25, 5.75, 1.0, C.blue);
  card(s, '🤝', 'Matching', 'Affiche les partenaires compatibles, distance, compétences enseignées et recherchées.', 0.8, 2.8, 5.75, 1.0, C.green);
  card(s, '💬', 'Inbox', 'Liste des threads et lecture des messages avec envoi de nouveau message.', 6.85, 2.8, 5.75, 1.0, C.orange);
  card(s, '⭐', 'Reviews', 'Ajout d’un avis avec note, compétence et commentaire.', 0.8, 4.35, 5.75, 1.0, C.red);
  card(s, '⏱', 'Time Credits', 'Affichage des crédits temps et historique des sessions.', 6.85, 4.35, 5.75, 1.0, C.dark);
  addMeta('Interface Flutter (Screens)', ['Login/Register', 'Dashboard', 'Matching', 'Inbox', 'Reviews', 'Time Credits']);
}

// 19
{
  const s = addBase('Interface Flutter', 19);
  text(s, 'Écran Auth', 0.8, 1.1, 4.5, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    '_AuthScreen',
    `SegmentedButton<bool>(\n  segments: const [\n    ButtonSegment(value: true, label: Text('Connexion')),\n    ButtonSegment(value: false, label: Text('Inscription')),\n  ],\n  selected: {_isLogin},\n)\n\nFilledButton(\n  onPressed: _loading ? null : _submit,\n  child: Text(_isLogin ? 'Entrer dans l app' : 'Creer mon compte'),\n)`,
    0.8,
    1.65,
    11.7,
    4.2
  );
  addMeta('Interface Flutter', ['Écran Auth', 'Connexion', 'Inscription']);
}

// 20
{
  const s = addBase('API GATEWAY', 20);
  text(
    s,
    "Point d'entrée unique pour le client Flutter. Il reçoit toutes les requêtes, répond aux routes métier et redirige les routes d'authentification vers auth-service.",
    0.8,
    1.05,
    11.5,
    0.55,
    { size: 13.5, color: C.text }
  );
  codeBox(
    s,
    'gateway configuration',
    `const authServiceUrl = process.env.AUTH_SERVICE_URL || '';\n\nasync function proxyAuthRequest(req, res, url) {\n  if (!authServiceUrl || !url.pathname.startsWith('/api/auth/')) {\n    return false;\n  }\n\n  const response = await fetch(\`\${authServiceUrl}\${url.pathname}\`, {\n    method: req.method,\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(body),\n  });\n\n  res.writeHead(response.status, corsHeaders);\n  res.end(await response.text());\n}`,
    0.8,
    1.8,
    11.7,
    4.65
  );
  addMeta('API GATEWAY', ['Point d’entrée unique', 'Proxy auth', 'Routes métier']);
}

// 21
{
  const s = addBase('API GATEWAY', 21);
  text(s, 'Routes exposées par skillswap-api', 0.8, 1.1, 6.0, 0.35, { size: 17, bold: true });
  dbTable(
    s,
    '',
    [
      ['GET /health', 'vérifie que le service répond'],
      ['GET /api/overview', 'dashboard complet utilisateur'],
      ['GET /api/thread', 'détails d’une conversation'],
      ['POST /api/messages', 'ajoute un message'],
      ['POST /api/matches/request', 'crée une demande d’échange'],
      ['POST /api/reviews', 'ajoute un avis'],
      ['GET /api/users', 'liste les profils publics'],
    ],
    0.9,
    1.35,
    11.5,
    3.45,
    C.blue
  );
  addMeta('API GATEWAY', ['Routes API métier exposées']);
}

// 22
{
  const s = addBase('Interface Flutter (Screens)', 22);
  card(s, '🔐', 'Login / Register', 'Formulaire d’authentification. Redirection vers le dashboard après connexion.', 0.8, 1.3, 5.65, 0.9, C.purple);
  card(s, '🏠', 'Home — Dashboard', 'Résumé profil, crédits, sessions, matches et avis.', 6.9, 1.3, 5.55, 0.9, C.blue);
  card(s, '🔍', 'Découverte', 'Liste des profils compatibles avec score, distance et compétences.', 0.8, 2.75, 5.65, 0.9, C.green);
  card(s, '📩', 'Demande d’échange', 'Création d’une session et message automatique au partenaire.', 6.9, 2.75, 5.55, 0.9, C.orange);
  card(s, '💬', 'Messages', 'Consultation et envoi de messages dans les threads.', 0.8, 4.2, 5.65, 0.9, C.blue);
  card(s, '⭐', 'Avis', 'Publication d’une note et d’un commentaire après une session.', 6.9, 4.2, 5.55, 0.9, C.red);
  addMeta('Interface Flutter (Screens)', ['Screens détaillés SkillSwap']);
}

// 23
{
  const s = addBase('Frontend Models', 23);
  text(s, 'Modèles utilisés par Flutter', 0.8, 1.1, 6.0, 0.35, { size: 17, bold: true });
  codeBox(
    s,
    'frontend/lib/models.dart',
    `class UserProfile {\n  final String id;\n  final String name;\n  final String email;\n  final List<String> offeredSkills;\n  final List<String> wantedSkills;\n  final int timeCredits;\n  final double rating;\n  final int reviewCount;\n}\n\nclass DashboardData {\n  final UserProfile currentUser;\n  final List<SkillMatch> nearbyMatches;\n  final List<Session> sessions;\n}`,
    0.8,
    1.65,
    11.7,
    4.25
  );
  addMeta('Frontend Models', ['UserProfile', 'DashboardData', 'SkillMatch', 'Session']);
}

// 24
{
  const s = addBase('Data Flow Dashboard', 24);
  archNode(s, 'Flutter', 'fetchDashboard(userId)', 0.85, 2.0, 2.1, C.green);
  archNode(s, 'GET /api/overview', 'skillswap-api', 3.85, 2.0, 2.4, C.blue);
  archNode(s, 'db.json', 'users + sessions + reviews', 6.95, 2.0, 2.4, C.orange);
  archNode(s, 'DashboardData', 'JSON vers modèles Dart', 10.05, 2.0, 2.4, C.purple);
  arrow(s, 2.95, 2.45, 3.85, 2.45, C.green);
  arrow(s, 6.25, 2.45, 6.95, 2.45, C.blue);
  arrow(s, 9.35, 2.45, 10.05, 2.45, C.orange);
  text(s, 'Le dashboard est construit côté backend pour réduire la complexité côté Flutter.', 0.95, 4.35, 11.2, 0.4, { size: 16, bold: true, color: C.blue, align: 'center' });
  addMeta('Data Flow Dashboard', ['Flutter -> /api/overview -> db.json -> DashboardData']);
}

// 25
{
  const s = addBase('Sécurité actuelle', 25);
  card(s, '✅', 'Ce qui existe', 'Séparation du service Auth, erreurs HTTP propres, profil public, CORS configuré pour les appels frontend.', 0.85, 1.45, 5.55, 1.35, C.green);
  card(s, '⚠️', 'Limite importante', 'Les mots de passe sont stockés en clair dans db.json car c’est une démonstration académique.', 6.9, 1.45, 5.55, 1.35, C.orange);
  text(s, 'Amélioration proposée', 0.95, 3.65, 4.0, 0.35, { size: 18, bold: true });
  bulletList(s, ['Ajouter bcrypt pour hasher les mots de passe.', 'Ajouter JWT pour authentification stateless.', 'Mettre les secrets dans des variables d’environnement.', 'Remplacer db.json par une base de données réelle.'], 1.0, 4.2, 10.9, 1.35, { size: 12.8 });
  addMeta('Sécurité actuelle', ['Séparation Auth', 'limite mot de passe en clair', 'bcrypt + JWT proposés']);
}

// 26
{
  const s = addBase('Tests réalisés', 26);
  codeBox(
    s,
    'Smoke test local',
    `node --check backend/server.js\nnode --check backend/auth-service.js\n\n# Test manuel réalisé:\nGET  /health                 -> ok: true\nPOST /api/auth/login         -> zohra@skillswap.app\nGateway authService enabled  -> true`,
    0.8,
    1.25,
    11.7,
    3.1
  );
  text(s, 'Résultat', 0.95, 5.1, 2.0, 0.3, { size: 17, bold: true, color: C.green });
  text(s, 'Le login passe bien par skillswap-api puis auth-service, ce qui valide le découpage microservices.', 2.4, 5.12, 9.6, 0.35, { size: 14.5, color: C.text });
  addMeta('Tests réalisés', ['Syntax check', 'health', 'login via gateway']);
}

// 27
{
  const s = addBase('🐳 Docker & Déploiement', 27);
  text(s, 'docker-compose.yml — 2 services orchestrés', 0.8, 1.05, 7.0, 0.34, { size: 16, bold: true });
  dbTable(
    s,
    '',
    [
      ['skillswap-api', 'Dockerfile · port 8080 · AUTH_SERVICE_URL'],
      ['auth-service', 'Dockerfile.auth · port 8081 · DB_PATH'],
      ['db.json', 'volume partagé ./backend/db.json:/data/db.json'],
      ['frontend', 'build Flutter servi par skillswap-api'],
    ],
    0.9,
    1.45,
    11.45,
    2.25,
    C.blue
  );
  text(s, "Lancer l'application :", 1.0, 5.0, 3.0, 0.3, { size: 14, bold: true });
  codeBox(s, 'commande', 'docker compose up --build', 4.0, 4.75, 5.4, 0.85);
  addMeta('Docker & Déploiement', ['docker-compose.yml', '2 services orchestrés', 'docker compose up --build']);
}

// 28
{
  const s = addBase('Conclusion', 28);
  card(s, '🏗', 'Architecture Microservices', '2 services séparés: API Gateway et Auth Service.', 0.85, 1.1, 5.6, 0.82, C.blue);
  card(s, '🔐', 'Authentification séparée', 'Login et signup isolés dans auth-service.', 6.9, 1.1, 5.5, 0.82, C.purple);
  card(s, '🤝', 'Fonctionnalités métier', 'Matching, sessions, messages, avis et crédits temps.', 0.85, 2.35, 5.6, 0.82, C.green);
  card(s, '🐳', 'Containerisation Docker', 'Déploiement avec docker-compose et ports séparés.', 6.9, 2.35, 5.5, 0.82, C.orange);
  card(s, '📱', 'Frontend Flutter', 'Interface web/mobile avec appels REST centralisés.', 0.85, 3.6, 5.6, 0.82, C.red);
  card(s, '🚀', 'Évolutions possibles', 'JWT, bcrypt, base de données réelle et tests automatisés.', 6.9, 3.6, 5.5, 0.82, C.dark);
  addMeta('Conclusion', ['Architecture', 'Auth séparée', 'Docker', 'Flutter', 'évolutions']);
}

// 29
{
  const s = addBase('', 29);
  s.background = { color: 'F8FBFF' };
  text(s, '🔁', 0.8, 1.0, 0.7, 0.5, { size: 28 });
  text(s, 'Merci de votre', 0.85, 2.15, 7.5, 0.72, { size: 39, bold: true, color: C.blue });
  text(s, 'attention!', 0.85, 2.95, 5.5, 0.72, { size: 39, bold: true, color: C.blue });
  text(s, 'SkillSwap · Architecture Microservices', 0.9, 4.25, 7.5, 0.35, { size: 16, color: C.muted });
  archNode(s, 'Flutter', 'client', 8.25, 2.0, 1.8, C.green);
  archNode(s, 'API', '8080', 10.1, 2.85, 1.8, C.blue);
  archNode(s, 'Auth', '8081', 8.25, 3.7, 1.8, C.purple);
  addMeta('Merci', ['Merci de votre attention']);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrapLine(line, maxChars) {
  const words = line.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

function previewSvg(meta, idx) {
  const darkCover = idx === 0 || idx === 28;
  const bg = darkCover ? 'F8FBFF' : 'FFFFFF';
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">`,
    `<rect width="1600" height="900" fill="#${bg}"/>`,
  ];
  if (idx === 0 || idx === 28) {
    parts.push(`<text x="90" y="190" font-family="Aptos Display, Arial" font-size="78" font-weight="700" fill="#${C.blue}">${idx === 0 ? 'SkillSwap' : 'Merci de votre'}</text>`);
    parts.push(`<text x="92" y="270" font-family="Aptos, Arial" font-size="34" fill="#${C.dark}">${idx === 0 ? "Application d'échange de compétences" : 'attention!'}</text>`);
    parts.push(`<text x="92" y="340" font-family="Aptos, Arial" font-size="25" fill="#${C.muted}">Architecture Microservices · Flutter · Node.js · Docker</text>`);
  } else {
    parts.push(`<text x="66" y="82" font-family="Aptos Display, Arial" font-size="42" font-weight="700" fill="#${C.blue}">${esc(meta.title)}</text>`);
    let y = 150;
    for (const line of meta.lines.slice(0, 7)) {
      for (const wrapped of wrapLine(line, 65)) {
        parts.push(`<text x="86" y="${y}" font-family="Aptos, Arial" font-size="26" fill="#${C.text}">${esc(wrapped)}</text>`);
        y += 44;
      }
    }
  }
  parts.push(`<text x="1510" y="855" font-family="Aptos, Arial" font-size="22" text-anchor="end" fill="#${C.muted}">${idx + 1}</text>`);
  parts.push(`</svg>`);
  return parts.join('');
}

async function main() {
  const pptxPath = path.join(outDir, 'SkillSwap_PetAdopt_style_presentation.pptx');
  await pptx.writeFile({ fileName: pptxPath });

  const previews = [];
  for (let i = 0; i < slidesMeta.length; i += 1) {
    const file = path.join(previewDir, `slide_${String(i + 1).padStart(2, '0')}.png`);
    await sharp(Buffer.from(previewSvg(slidesMeta[i], i))).png().toFile(file);
    previews.push(file);
  }

  fs.writeFileSync(
    path.join(outDir, 'SkillSwap_PetAdopt_style_manifest.json'),
    JSON.stringify({ pptx: pptxPath, previewDir, slides: slidesMeta.length, previews }, null, 2)
  );
  console.log(JSON.stringify({ pptx: pptxPath, previewDir, slides: slidesMeta.length }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
