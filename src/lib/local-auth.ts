export type RegisteredUser = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

type Session = { name: string; email: string };

const KEY = "finshield.users";
const SESSION_KEY = "finshield.session";
const LEGACY_KEYS = [KEY, "finshield.users.v1", "finshield.auth.users", "finshield-auth-users"];

let memoryUsers: RegisteredUser[] = [];
let memorySession: Session | null = null;

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;

  // Prefer reading from `localStorage` without attempting a write. In
  // some environments (e.g. strict/private browsing) `setItem` may throw
  // even if `getItem` works for existing keys. Reading first lets us
  // detect already-stored users/sessions instead of silently falling back
  // to in-memory state or ephemeral `sessionStorage`.
  try {
    const storage = window.localStorage;
    // Try a harmless read to ensure access is allowed.
    storage.getItem(KEY);
    return storage;
  } catch {
    try {
      const storage = window.sessionStorage;
      storage.getItem(KEY);
      return storage;
    } catch {
      return null;
    }
  }
}

function readFromStorage(storage: Storage | null, key: string): RegisteredUser[] | null {
  if (!storage) return null;

  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RegisteredUser[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function read(): RegisteredUser[] {
  const storage = getStorage();

  for (const key of LEGACY_KEYS) {
    const parsed = readFromStorage(storage, key);
    if (parsed) {
      memoryUsers = parsed;
      return parsed;
    }
  }

  return memoryUsers;
}

function write(users: RegisteredUser[]) {
  memoryUsers = users;
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(KEY, JSON.stringify(users));
    for (const key of LEGACY_KEYS.filter((entry) => entry !== KEY)) {
      storage.setItem(key, JSON.stringify(users));
    }
  } catch {
    // Ignore storage write errors and rely on the in-memory fallback.
  }
}

function writeSession(session: Session | null) {
  memorySession = session;
  const storage = getStorage();
  if (!storage) return;

  try {
    if (session) {
      storage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      storage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage write errors and rely on the in-memory fallback.
  }
}

export function findUser(email: string) {
  const normalized = email.trim().toLowerCase();
  return read().find((u) => (u.email ?? "").trim().toLowerCase() === normalized);
}

export function registerUser(user: RegisteredUser): { ok: boolean; error?: string } {
  const normalized = user.email.trim().toLowerCase();
  const users = read();
  if (users.some((u) => (u.email ?? "").trim().toLowerCase() === normalized)) {
    return { ok: false, error: "This email is already registered. Please login instead." };
  }

  users.push({
    ...user,
    name: user.name.trim(),
    email: normalized,
    phone: user.phone.trim(),
    password: user.password.trim(),
  });
  write(users);
  return { ok: true };
}

export function loginUser(email: string, password: string): { ok: boolean; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();
  const user = findUser(normalizedEmail);

  if (!user) return { ok: false, error: "You are not registered. Please create an account first." };
  if ((user.password ?? "").trim() !== normalizedPassword) {
    return { ok: false, error: "Incorrect password. Please try again." };
  }

  writeSession({ name: user.name, email: user.email });
  return { ok: true };
}

export function requestPasswordReset(email: string): { ok: boolean; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const user = findUser(normalizedEmail);
  if (!user) return { ok: false, error: "No registered account found for that email." };

  // In a real app, this would trigger an email with a reset link.
  return { ok: true };
}

export function biometricLogin(email: string): { ok: boolean; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const user = findUser(normalizedEmail);
  if (!user) return { ok: false, error: "No registered account found for that email." };

  writeSession({ name: user.name, email: user.email });
  return { ok: true };
}

export function getUsers(): RegisteredUser[] {
  return read();
}

export function hasStoredUsers() {
  return read().length > 0;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return memorySession;

  try {
    const storage = getStorage();
    const raw = storage?.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Session;
      memorySession = parsed;
      return parsed;
    }
  } catch {
    // Ignore parsing errors and fall back to the in-memory session.
  }

  return memorySession;
}

export function logout() {
  writeSession(null);
}
