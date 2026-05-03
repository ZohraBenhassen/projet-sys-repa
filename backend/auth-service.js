const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const port = Number(process.env.PORT || 8081);
const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'db.json');

function ensureDb() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(
      dbPath,
      JSON.stringify({ users: [], reviews: [], sessions: [], threads: [] }, null, 2)
    );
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
    json(res, 200, { ok: true, service: 'auth-service' });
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

  notFound(res);
});

ensureDb();
server.listen(port, () => {
  console.log(`SkillSwap auth service running at http://localhost:${port}`);
});
