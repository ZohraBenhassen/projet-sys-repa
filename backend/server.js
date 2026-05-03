const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const port = Number(process.env.PORT || 8080);
const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'db.json');
const authServiceUrl = process.env.AUTH_SERVICE_URL || '';
const staticDir = process.env.STATIC_DIR
  ? path.resolve(process.env.STATIC_DIR)
  : path.join(__dirname, '..', 'frontend', 'build', 'web');

const seedData = {
  users: [
    {
      id: 'u1',
      name: 'Zohra Ben Hassen',
      email: 'zohra@skillswap.app',
      password: 'zohra123',
      location: 'Centre-ville de Tunis',
      lat: 36.8065,
      lng: 10.1815,
      bio: 'Je peux enseigner l anglais et aider sur les outils numeriques du quotidien.',
      avatarColor: '#E76F51',
      offeredSkills: ['Anglais', 'Excel', 'Tableaux de bord'],
      wantedSkills: ['Conversation francaise', 'Prise de parole'],
      timeCredits: 14,
    },
    {
      id: 'u2',
      name: 'Samir Ben Salah',
      email: 'samir@skillswap.app',
      password: 'samir123',
      location: 'La Marsa',
      lat: 36.8782,
      lng: 10.3247,
      bio: 'Prof d anglais qui veut progresser en analyse de donnees.',
      avatarColor: '#2A9D8F',
      offeredSkills: ['Anglais', 'Preparation CV'],
      wantedSkills: ['Excel', 'Power BI'],
      timeCredits: 8,
    },
    {
      id: 'u3',
      name: 'Leila Haddad',
      email: 'leila@skillswap.app',
      password: 'leila123',
      location: 'Sidi Bou Said',
      lat: 36.8687,
      lng: 10.3417,
      bio: 'Designer UX qui echange des retours produit contre des cours de langue.',
      avatarColor: '#264653',
      offeredSkills: ['Figma', 'Critique UI', 'Portfolio'],
      wantedSkills: ['Anglais', 'Excel'],
      timeCredits: 21,
    },
  ],
  reviews: [
    {
      id: 'r1',
      userId: 'u1',
      authorId: 'u2',
      rating: 5,
      comment: 'Explications claires sur Excel et bons exercices apres la session.',
      skill: 'Excel',
      createdAt: '2026-04-22T14:00:00Z',
    },
    {
      id: 'r2',
      userId: 'u1',
      authorId: 'u3',
      rating: 4,
      comment: 'Super session sur les tableaux de bord. J ai recupere un modele utile.',
      skill: 'Tableaux de bord',
      createdAt: '2026-04-19T11:30:00Z',
    },
  ],
  sessions: [
    {
      id: 's1',
      requesterId: 'u1',
      partnerId: 'u2',
      title: 'Excel contre conversation anglaise',
      offerSkill: 'Excel',
      wantSkill: 'Anglais',
      mode: 'Visio',
      status: 'A venir',
      scheduledFor: '2026-04-29T17:30:00Z',
      durationMinutes: 60,
      creditsDelta: -1,
      meetingRoom: 'https://skillswap.local/room/excel-anglais',
    },
    {
      id: 's2',
      requesterId: 'u3',
      partnerId: 'u1',
      title: 'Retour UX contre aide Excel',
      offerSkill: 'Critique UI',
      wantSkill: 'Excel',
      mode: 'Chat',
      status: 'Terminee',
      scheduledFor: '2026-04-24T18:00:00Z',
      durationMinutes: 45,
      creditsDelta: 2,
      meetingRoom: '',
    },
  ],
  threads: [
    {
      id: 't1',
      participants: ['u1', 'u2'],
      messages: [
        {
          id: 'm1',
          senderId: 'u2',
          body: 'On peut faire mardi soir ? Je propose 30 min anglais et 30 min Excel.',
          sentAt: '2026-04-26T18:42:00Z',
        },
        {
          id: 'm2',
          senderId: 'u1',
          body: 'Parfait. Je prepare un tableau budget pour qu on travaille sur un cas concret.',
          sentAt: '2026-04-26T18:46:00Z',
        },
      ],
    },
  ],
};

function ensureDb() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(seedData, null, 2));
  }
}

function loadDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

function saveDb(db) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

function json(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(JSON.stringify(data, null, 2));
}

function notFound(res) {
  json(res, 404, { error: 'Not found' });
}

function contentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  switch (extension) {
    case '.html':
      return 'text/html; charset=utf-8';
    case '.js':
      return 'application/javascript; charset=utf-8';
    case '.css':
      return 'text/css; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.svg':
      return 'image/svg+xml';
    case '.ico':
      return 'image/x-icon';
    case '.txt':
      return 'text/plain; charset=utf-8';
    case '.wasm':
      return 'application/wasm';
    default:
      return 'application/octet-stream';
  }
}

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(staticDir)) {
    return false;
  }

  const normalizedPath = pathname === '/' ? '/index.html' : pathname;
  const safeRelativePath = normalizedPath.replace(/^\/+/, '');
  const requestedPath = path.normalize(path.join(staticDir, safeRelativePath));

  if (!requestedPath.startsWith(path.normalize(staticDir))) {
    return false;
  }

  let filePath = requestedPath;
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(staticDir, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    return false;
  }

  res.writeHead(200, { 'Content-Type': contentType(filePath) });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

async function proxyAuthRequest(req, res, url) {
  if (!authServiceUrl || !url.pathname.startsWith('/api/auth/')) {
    return false;
  }

  try {
    const body = req.method === 'GET' ? undefined : await parseBody(req);
    const response = await fetch(`${authServiceUrl}${url.pathname}`, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();

    res.writeHead(response.status, {
      'Content-Type': response.headers.get('content-type') || 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    });
    res.end(text);
  } catch (error) {
    json(res, 502, { error: 'Service auth indisponible' });
  }

  return true;
}

function publicUser(db, user) {
  const userReviews = db.reviews.filter((review) => review.userId === user.id);
  const rating =
    userReviews.length === 0
      ? 0
      : userReviews.reduce((sum, review) => sum + review.rating, 0) / userReviews.length;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    location: user.location,
    lat: user.lat,
    lng: user.lng,
    bio: user.bio,
    avatarColor: user.avatarColor,
    offeredSkills: user.offeredSkills,
    wantedSkills: user.wantedSkills,
    timeCredits: user.timeCredits,
    rating: Number(rating.toFixed(1)),
    reviewCount: userReviews.length,
  };
}

function findUser(db, userId) {
  return db.users.find((user) => user.id === userId);
}

function displayName(db, userId) {
  const user = findUser(db, userId);
  return user ? user.name : 'Utilisateur';
}

function distanceBetween(a, b) {
  const dx = a.lat - b.lat;
  const dy = a.lng - b.lng;
  return Math.round(Math.sqrt(dx * dx + dy * dy) * 111);
}

function buildMatches(db, userId) {
  const currentUser = findUser(db, userId) || db.users[0];
  return db.users
    .filter((user) => user.id !== currentUser.id)
    .map((user) => {
      const canTeach = user.offeredSkills.filter((skill) =>
        currentUser.wantedSkills.includes(skill)
      );
      const wantsFromYou = currentUser.offeredSkills.filter((skill) =>
        user.wantedSkills.includes(skill)
      );
      return {
        ...publicUser(db, user),
        distanceKm: distanceBetween(currentUser, user),
        compatibility: Math.min(98, 68 + canTeach.length * 14 + wantsFromYou.length * 12),
        canTeach,
        wantsFromYou,
      };
    })
    .sort((a, b) => b.compatibility - a.compatibility);
}

function sessionsForUser(db, userId) {
  return db.sessions
    .filter((session) => session.requesterId === userId || session.partnerId === userId)
    .map((session) => {
      const partnerId = session.requesterId === userId ? session.partnerId : session.requesterId;
      return {
        ...session,
        partnerId,
        partnerName: displayName(db, partnerId),
      };
    })
    .sort((a, b) => new Date(b.scheduledFor) - new Date(a.scheduledFor));
}

function threadPreview(db, thread, currentUserId) {
  const partnerId = thread.participants.find((id) => id !== currentUserId) || currentUserId;
  const latestMessage = thread.messages[thread.messages.length - 1];
  return {
    id: thread.id,
    partnerId,
    partnerName: displayName(db, partnerId),
    latestMessage: {
      id: latestMessage.id,
      senderId: latestMessage.senderId,
      senderName: displayName(db, latestMessage.senderId),
      body: latestMessage.body,
      sentAt: latestMessage.sentAt,
    },
    unreadCount: latestMessage.senderId === currentUserId ? 0 : 1,
  };
}

function threadDetails(db, thread, currentUserId) {
  const partnerId = thread.participants.find((id) => id !== currentUserId) || currentUserId;
  return {
    id: thread.id,
    partnerId,
    partnerName: displayName(db, partnerId),
    messages: thread.messages.map((message) => ({
      id: message.id,
      senderId: message.senderId,
      senderName: displayName(db, message.senderId),
      body: message.body,
      sentAt: message.sentAt,
      isMe: message.senderId === currentUserId,
    })),
  };
}

function reviewsForUser(db, userId) {
  return db.reviews
    .filter((review) => review.userId === userId)
    .map((review) => ({
      id: review.id,
      userId: review.userId,
      authorId: review.authorId,
      author: displayName(db, review.authorId),
      rating: review.rating,
      comment: review.comment,
      skill: review.skill,
      createdAt: review.createdAt,
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function overview(db, userId) {
  const activeUser = findUser(db, userId) || db.users[0];
  const userSessions = sessionsForUser(db, activeUser.id);
  return {
    currentUser: publicUser(db, activeUser),
    nearbyMatches: buildMatches(db, activeUser.id),
    reviews: reviewsForUser(db, activeUser.id),
    sessions: userSessions,
    threads: db.threads
      .filter((thread) => thread.participants.includes(activeUser.id))
      .map((thread) => threadPreview(db, thread, activeUser.id))
      .sort((a, b) => new Date(b.latestMessage.sentAt) - new Date(a.latestMessage.sentAt)),
    stats: {
      hoursShared: Math.floor(
        userSessions.reduce((sum, session) => sum + session.durationMinutes, 0) / 60
      ),
      skillsLearned: new Set(activeUser.wantedSkills).size,
      activeTrades: userSessions.filter((session) => session.status !== 'Terminee').length,
    },
  };
}

function ensureThread(db, userA, userB) {
  let thread = db.threads.find(
    (item) => item.participants.includes(userA) && item.participants.includes(userB)
  );

  if (!thread) {
    thread = {
      id: `t_${crypto.randomUUID()}`,
      participants: [userA, userB],
      messages: [],
    };
    db.threads.unshift(thread);
  }

  return thread;
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    notFound(res);
    return;
  }

  if (req.method === 'OPTIONS') {
    json(res, 204, {});
    return;
  }

  const url = new URL(req.url, `http://localhost:${port}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    json(res, 200, { ok: true, service: 'skillswap-api', authService: Boolean(authServiceUrl) });
    return;
  }

  if (await proxyAuthRequest(req, res, url)) {
    return;
  }

  const db = loadDb();

  if (req.method === 'POST' && url.pathname === '/api/auth/login') {
    try {
      const body = await parseBody(req);
      const user = db.users.find(
        (item) => item.email === body.email && item.password === body.password
      );
      if (!user) {
        json(res, 401, { error: 'Identifiants invalides' });
        return;
      }
      json(res, 200, { user: publicUser(db, user) });
    } catch (error) {
      json(res, 400, { error: 'Payload invalide' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/signup') {
    try {
      const body = await parseBody(req);
      if (!body.name || !body.email || !body.password) {
        json(res, 400, { error: 'Champs obligatoires manquants' });
        return;
      }
      if (db.users.some((user) => user.email === body.email)) {
        json(res, 409, { error: 'Cet email existe deja' });
        return;
      }

      const newUser = {
        id: `u_${crypto.randomUUID()}`,
        name: body.name,
        email: body.email,
        password: body.password,
        location: body.location || 'Tunis',
        lat: Number(body.lat || 36.8065),
        lng: Number(body.lng || 10.1815),
        bio:
          body.bio ||
          'Nouveau membre SkillSwap pret a echanger du temps et des competences.',
        avatarColor: body.avatarColor || '#6C8EAD',
        offeredSkills: Array.isArray(body.offeredSkills) ? body.offeredSkills : [],
        wantedSkills: Array.isArray(body.wantedSkills) ? body.wantedSkills : [],
        timeCredits: 5,
      };

      db.users.push(newUser);
      saveDb(db);
      json(res, 201, { user: publicUser(db, newUser) });
    } catch (error) {
      json(res, 400, { error: 'Payload invalide' });
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/overview') {
    const userId = url.searchParams.get('userId') || 'u1';
    json(res, 200, overview(db, userId));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/thread') {
    const userId = url.searchParams.get('userId') || 'u1';
    const threadId = url.searchParams.get('threadId');
    const thread = db.threads.find((item) => item.id === threadId);
    if (!thread) {
      notFound(res);
      return;
    }
    json(res, 200, threadDetails(db, thread, userId));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/messages') {
    try {
      const body = await parseBody(req);
      const thread = db.threads.find((item) => item.id === body.threadId);
      if (!thread) {
        notFound(res);
        return;
      }
      const message = {
        id: `m_${crypto.randomUUID()}`,
        senderId: body.senderId,
        body: body.body || '',
        sentAt: new Date().toISOString(),
      };
      thread.messages.push(message);
      saveDb(db);
      json(res, 201, { message: threadDetails(db, thread, body.senderId).messages.slice(-1)[0] });
    } catch (error) {
      json(res, 400, { error: 'Payload invalide' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/matches/request') {
    try {
      const body = await parseBody(req);
      const requester = findUser(db, body.userId);
      const partner = findUser(db, body.partnerId);
      if (!requester || !partner) {
        notFound(res);
        return;
      }

      const thread = ensureThread(db, requester.id, partner.id);
      const newSession = {
        id: `s_${crypto.randomUUID()}`,
        requesterId: requester.id,
        partnerId: partner.id,
        title: `${body.offerSkill || 'Competence'} contre ${body.wantSkill || 'competence'}`,
        offerSkill: body.offerSkill || '',
        wantSkill: body.wantSkill || '',
        mode: body.mode || 'Visio',
        status: 'Demande envoyee',
        scheduledFor: body.scheduledFor || new Date().toISOString(),
        durationMinutes: Number(body.durationMinutes || 45),
        creditsDelta: -1,
        meetingRoom:
          body.mode === 'Chat'
            ? ''
            : `https://skillswap.local/room/${crypto.randomUUID().slice(0, 8)}`,
      };

      db.sessions.unshift(newSession);
      thread.messages.push({
        id: `m_${crypto.randomUUID()}`,
        senderId: requester.id,
        body: `Bonjour ${partner.name}, je propose un echange : ${newSession.title}.`,
        sentAt: new Date().toISOString(),
      });
      saveDb(db);
      json(res, 201, { session: { ...newSession, partnerName: partner.name } });
    } catch (error) {
      json(res, 400, { error: 'Payload invalide' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/reviews') {
    try {
      const body = await parseBody(req);
      if (!findUser(db, body.userId) || !findUser(db, body.authorId)) {
        notFound(res);
        return;
      }
      const review = {
        id: `r_${crypto.randomUUID()}`,
        userId: body.userId,
        authorId: body.authorId,
        rating: Number(body.rating || 5),
        comment: body.comment || '',
        skill: body.skill || 'General',
        createdAt: new Date().toISOString(),
      };
      db.reviews.unshift(review);
      saveDb(db);
      json(res, 201, { review });
    } catch (error) {
      json(res, 400, { error: 'Payload invalide' });
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/users') {
    json(res, 200, { users: db.users.map((user) => publicUser(db, user)) });
    return;
  }

  if (req.method === 'GET' && !url.pathname.startsWith('/api/')) {
    if (serveStatic(req, res, url.pathname)) {
      return;
    }
  }

  notFound(res);
});

ensureDb();
server.listen(port, () => {
  console.log(`SkillSwap backend running at http://localhost:${port}`);
});
