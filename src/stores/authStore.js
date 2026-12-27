import { create } from "zustand";

const sessionKey = "24mm-frame-auth";
const emptySession = {
  user: null,
  accessToken: null,
  expiresAt: null,
};

function isActiveSession(session) {
  return Boolean(
    session?.user
    && typeof session.accessToken === "string"
    && session.accessToken
    && Number.isFinite(session.expiresAt)
    && session.expiresAt > Date.now()
  );
}

function restoreSession() {
  try {
    const session = JSON.parse(window.sessionStorage.getItem(sessionKey));
    if (isActiveSession(session)) {
      const { user, accessToken, expiresAt } = session;
      return { user, accessToken, expiresAt };
    }
  } catch {
    // An unavailable or invalid storage entry starts a signed-out session.
  }

  return emptySession;
}

export const useAuthStore = create((set) => ({
  ...restoreSession(),

  setAuth: (user, accessToken, expiresIn) => set((state) => {
    if (expiresIn === undefined && state.accessToken !== accessToken) return state;

    const expiresAt = expiresIn === undefined ? state.expiresAt : Date.now() + expiresIn * 1000;
    const session = { user, accessToken, expiresAt };
    return isActiveSession(session) ? session : emptySession;
  }),

  logout: () => set(emptySession),
}));

let expiryTimer;

function syncSession({ user, accessToken, expiresAt, logout }) {
  clearTimeout(expiryTimer);

  try {
    if (accessToken) {
      window.sessionStorage.setItem(sessionKey, JSON.stringify({ user, accessToken, expiresAt }));
    } else {
      window.sessionStorage.removeItem(sessionKey);
    }
  } catch {
    // Storage can be unavailable while the in-memory session is still usable.
  }

  if (accessToken) {
    expiryTimer = setTimeout(logout, expiresAt - Date.now());
  }
}

useAuthStore.subscribe(syncSession);
syncSession(useAuthStore.getState());
