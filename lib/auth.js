// ─── AUTHENTICATION & CAREER STATS (LOCALSTORAGE) ────────────────────────────
const USERS_STORAGE_KEY = 'barcasim_users';
const SESSION_STORAGE_KEY = 'barcasim_session';

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 600000 },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const authManager = {
  getUsers() {
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },
  saveUsers(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  },
  getCurrentUser() {
    try {
      const currentId = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!currentId) return null;
      const users = this.getUsers();
      return (
        users.find((u) => u.id === currentId || u.username.toLowerCase() === currentId.toLowerCase()) || null
      );
    } catch (e) {
      return null;
    }
  },
  async signup(username, email, password) {
    const uname = (username || '').trim();
    if (!uname) throw new Error('Director name is required.');
    if (uname.length < 2) throw new Error('Director name must be at least 2 characters.');
    if (!password || password.length < 4) throw new Error('Password must be at least 4 characters.');

    const salt = crypto.randomUUID();
    const passwordHash = await hashPassword(password, salt);
    const users = this.getUsers();
    if (users.some((u) => u.username.toLowerCase() === uname.toLowerCase())) {
      throw new Error(`Director name "${uname}" is already registered.`);
    }
    const cleanEmail = (email || '').trim().toLowerCase();
    if (cleanEmail && users.some((u) => u.email && u.email.toLowerCase() === cleanEmail)) {
      throw new Error(`Email "${cleanEmail}" is already associated with another director license.`);
    }

    const newUser = {
      id: crypto.randomUUID(),
      username: uname,
      email: cleanEmail,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
      career: {
        seasons: 0,
        bestPoints: 0,
        bestPosition: '—',
        trophies: {},
      },
    };

    users.push(newUser);
    this.saveUsers(users);
    localStorage.setItem(SESSION_STORAGE_KEY, newUser.id);
    return newUser;
  },
  async login(identity, password) {
    const cleanId = (identity || '').trim().toLowerCase();
    if (!cleanId) throw new Error('Please provide your Director name or email.');
    if (!password) throw new Error('Please enter your password.');

    const users = this.getUsers();
    const user = users.find(
      (u) => u.username.toLowerCase() === cleanId || (u.email && u.email.toLowerCase() === cleanId),
    );

    const valid =
      user &&
      (user.passwordHash
        ? (await hashPassword(password, user.salt)) === user.passwordHash
        : user.password === password);
    if (!valid) {
      throw new Error('Invalid director credentials. Check name/email and password.');
    }

    if (!user.passwordHash) {
      const salt = crypto.randomUUID();
      const passwordHash = await hashPassword(password, salt);
      const latest = this.getUsers();
      const record = latest.find((entry) => entry.id === user.id);
      if (record) {
        delete record.password;
        Object.assign(record, { salt, passwordHash });
        this.saveUsers(latest);
      }
    }
    localStorage.setItem(SESSION_STORAGE_KEY, user.id);
    return user;
  },
  logout() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  },
  recordSeason(points, position, trophies) {
    const user = this.getCurrentUser();
    if (!user) return;
    const users = this.getUsers();
    const target = users.find((u) => u.id === user.id);
    if (!target) return;

    if (!target.career) {
      target.career = { seasons: 0, bestPoints: 0, bestPosition: '—', trophies: {} };
    }
    target.career.seasons = (target.career.seasons || 0) + 1;
    if (points > (target.career.bestPoints || 0)) {
      target.career.bestPoints = points;
      target.career.bestPosition = position;
    }
    if (!target.career.trophies) target.career.trophies = {};
    (trophies || []).forEach((t) => {
      target.career.trophies[t] = (target.career.trophies[t] || 0) + 1;
    });

    this.saveUsers(users);
  },
};
