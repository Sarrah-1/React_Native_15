// Serveur API de démonstration : JWT (access + refresh), rôles, CRUD étudiants.
// AUCUNE dépendance : il suffit de Node.js.  Lancer :  node server.js
// (pour tester l'expiration : ACCESS_TTL=20 node server.js  -> access token de 20 s)
const http = require('http');
const crypto = require('crypto');
const os = require('os');

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-a-changer-en-production';
const ACCESS_TTL = parseInt(process.env.ACCESS_TTL || '900', 10);        // 15 min
const REFRESH_TTL = parseInt(process.env.REFRESH_TTL || '604800', 10);   // 7 jours

// ---------- JWT (HS256) ----------
const b64url = (input) => Buffer.from(input).toString('base64url');
const sign = (payload, ttl) => {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({ ...payload, iat: now, exp: now + ttl }));
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
};
const verify = (token) => {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${parts[0]}.${parts[1]}`).digest();
  const given = Buffer.from(parts[2], 'base64url');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null; // expiré
    return payload;
  } catch { return null; }
};

// ---------- Mots de passe (scrypt + sel) ----------
const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => ({
  salt,
  hash: crypto.scryptSync(password, salt, 64).toString('hex'),
});
const checkPassword = (password, user) => {
  const h = crypto.scryptSync(password, user.salt, 64);
  return crypto.timingSafeEqual(h, Buffer.from(user.hash, 'hex'));
};

// ---------- "Base de données" en mémoire ----------
const users = [];
let nextUserId = 1;
const addUser = (name, email, password, role) => {
  const u = { id: nextUserId++, name, email: email.toLowerCase(), role, ...hashPassword(password) };
  users.push(u);
  return u;
};
addUser('Administrateur', 'admin@test.com', 'Admin123!', 'admin');
addUser('Jean Dupont', 'etudiant@test.com', 'Etudiant123!', 'etudiant');

const students = [
  { id: 1, nom: 'Alaoui', prenom: 'Sara', email: 'sara.alaoui@univ.ma', filiere: 'Informatique', niveau: 'L3' },
  { id: 2, nom: 'Bennani', prenom: 'Youssef', email: 'youssef.bennani@univ.ma', filiere: 'Mathématiques', niveau: 'L2' },
  { id: 3, nom: 'Idrissi', prenom: 'Salma', email: 'salma.idrissi@univ.ma', filiere: 'Informatique', niveau: 'M1' },
];
let nextStudentId = 4;
const refreshTokens = new Map(); // refreshToken -> { userId, exp }

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

// ---------- Utilitaires HTTP ----------
const send = (res, status, data) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  });
  res.end(JSON.stringify(data));
};
const readBody = (req) => new Promise((resolve, reject) => {
  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 1e6) { req.destroy(); reject(new Error('too big')); } });
  req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); } });
  req.on('error', reject);
});
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e);

// Middlewares
const authenticate = (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) { send(res, 401, { error: 'Non autorisé' }); return null; }
  const payload = verify(token);
  if (!payload || payload.type !== 'access') { send(res, 401, { error: 'Token invalide ou expiré' }); return null; }
  return payload;
};
const requireRole = (payload, role, res) => {
  if (payload.role !== role) { send(res, 403, { error: 'Accès refusé' }); return false; }
  return true;
};

// ---------- Routes ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const method = req.method;
  if (method === 'OPTIONS') return send(res, 204, {});

  try {
    // ---- Auth ----
    if (method === 'POST' && path === '/auth/register') {
      const b = await readBody(req);
      const name = str(b.name), email = str(b.email).toLowerCase(), password = typeof b.password === 'string' ? b.password : '';
      if (!name || !emailOk(email) || password.length < 6)
        return send(res, 400, { error: 'Données invalides (nom, email valide, mot de passe de 6 caractères minimum).' });
      if (users.some((u) => u.email === email))
        return send(res, 409, { error: "Impossible de créer ce compte." }); // message volontairement vague
      addUser(name, email, password, 'etudiant'); // l'inscription ne génère PAS de token
      return send(res, 201, { message: 'Inscription réussie' });
    }

    if (method === 'POST' && path === '/auth/login') {
      const b = await readBody(req);
      const email = str(b.email).toLowerCase();
      const password = typeof b.password === 'string' ? b.password : '';
      const user = users.find((u) => u.email === email);
      if (!user || !checkPassword(password, user)) return send(res, 401, { error: 'Identifiants invalides' });
      const token = sign({ sub: String(user.id), name: user.name, role: user.role, type: 'access' }, ACCESS_TTL);
      const refreshToken = crypto.randomBytes(48).toString('hex');
      refreshTokens.set(refreshToken, { userId: user.id, exp: Date.now() + REFRESH_TTL * 1000 });
      return send(res, 200, { token, refreshToken, user: publicUser(user) });
    }

    if (method === 'POST' && path === '/auth/refresh') {
      const b = await readBody(req);
      const entry = refreshTokens.get(b.refreshToken);
      if (!entry || entry.exp < Date.now()) {
        refreshTokens.delete(b.refreshToken);
        return send(res, 401, { error: 'Refresh token invalide' });
      }
      const user = users.find((u) => u.id === entry.userId);
      if (!user) return send(res, 401, { error: 'Refresh token invalide' });
      const token = sign({ sub: String(user.id), name: user.name, role: user.role, type: 'access' }, ACCESS_TTL);
      return send(res, 200, { token });
    }

    if (method === 'POST' && path === '/auth/logout') {
      const b = await readBody(req);
      refreshTokens.delete(b.refreshToken); // invalide le refresh token côté serveur
      return send(res, 200, { message: 'Déconnecté' });
    }

    if (method === 'GET' && path === '/auth/me') {
      const p = authenticate(req, res); if (!p) return;
      const user = users.find((u) => u.id === Number(p.sub));
      if (!user) return send(res, 401, { error: 'Utilisateur introuvable' });
      return send(res, 200, { user: publicUser(user), tokenExpiresAt: p.exp * 1000 });
    }

    // ---- Étudiants (protégés) ----
    if (path === '/students' || path.startsWith('/students/')) {
      const p = authenticate(req, res); if (!p) return;
      const id = path.startsWith('/students/') ? Number(path.split('/')[2]) : null;

      if (method === 'GET' && id === null) return send(res, 200, students);

      if (method === 'POST' && id === null) {
        const b = await readBody(req);
        const s = { nom: str(b.nom), prenom: str(b.prenom), email: str(b.email).toLowerCase(), filiere: str(b.filiere), niveau: str(b.niveau) };
        if (!s.nom || !s.prenom || !emailOk(s.email) || !s.filiere || !s.niveau)
          return send(res, 400, { error: 'Tous les champs sont obligatoires (email valide).' });
        const created = { id: nextStudentId++, ...s };
        students.unshift(created);
        return send(res, 201, created);
      }

      if (method === 'PUT' && id !== null) {
        const idx = students.findIndex((s) => s.id === id);
        if (idx === -1) return send(res, 404, { error: 'Étudiant introuvable' });
        const b = await readBody(req);
        const s = { nom: str(b.nom), prenom: str(b.prenom), email: str(b.email).toLowerCase(), filiere: str(b.filiere), niveau: str(b.niveau) };
        if (!s.nom || !s.prenom || !emailOk(s.email) || !s.filiere || !s.niveau)
          return send(res, 400, { error: 'Tous les champs sont obligatoires (email valide).' });
        students[idx] = { id, ...s };
        return send(res, 200, students[idx]);
      }

      if (method === 'DELETE' && id !== null) {
        if (!requireRole(p, 'admin', res)) return; // seuls les admins suppriment
        const idx = students.findIndex((s) => s.id === id);
        if (idx === -1) return send(res, 404, { error: 'Étudiant introuvable' });
        students.splice(idx, 1);
        return send(res, 200, { message: 'Supprimé' });
      }
    }

    return send(res, 404, { error: 'Route introuvable' });
  } catch (e) {
    return send(res, 400, { error: 'Requête invalide' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\nAPI démarrée sur le port ${PORT}  (access token : ${ACCESS_TTL}s)`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets))
    for (const n of nets[name] || [])
      if (n.family === 'IPv4' && !n.internal) console.log(`  -> http://${n.address}:${PORT}`);
  console.log('\nComptes de démo :');
  console.log('  admin@test.com    / Admin123!     (admin)');
  console.log('  etudiant@test.com / Etudiant123!  (etudiant)\n');
});
