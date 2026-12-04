import { cloudConfig } from "./configuracao-nuvem.js";
import { validatePosition } from "./carteira.js";
const KEY = "rota-global-session-v2";
const getStorage = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};
export function cloudEnabled() {
  return (
    /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cloudConfig.url) &&
    Boolean(cloudConfig.publicKey)
  );
}
function base() {
  if (!cloudEnabled())
    throw Error(
      "Conta por e-mail ainda não configurada. Seu histórico pode ser salvo neste aparelho.",
    );
  return cloudConfig.url.replace(/\/$/, "");
}
async function request(path, { method = "GET", body, token, prefer } = {}) {
  const headers = {
    apikey: cloudConfig.publicKey,
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (prefer) headers.Prefer = prefer;
  let res;
  try {
    res = await fetch(base() + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Error(
      "A conexão não respondeu. Seu histórico local continua disponível; tente novamente quando houver internet.",
    );
  }
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    if (res.status === 429)
      throw Error("Muitos pedidos. Aguarde antes de tentar novamente.");
    if (res.status === 401)
      throw Error("Sessão expirada. Entre novamente por e-mail.");
    throw Error(
      "Não foi possível concluir a conexão. Confira o código recebido e a configuração do serviço.",
    );
  }
  return data;
}
function saveSession(s) {
  if (!s?.access_token || !s?.user?.id)
    throw Error("Resposta de autenticação incompleta.");
  s = {
    ...s,
    expires_at:
      s.expires_at ||
      Math.floor(Date.now() / 1000) + Number(s.expires_in || 3600),
  };
  const store = getStorage();
  if (!store)
    throw Error(
      "Este navegador não permite manter a sessão. Use o modo local ou libere o armazenamento.",
    );
  store.setItem(KEY, JSON.stringify(s));
  return s;
}
export async function sendCode(email) {
  await request("/auth/v1/otp", {
    method: "POST",
    body: { email, create_user: true },
  });
}
export async function verifyCode(email, token) {
  return saveSession(
    await request("/auth/v1/verify", {
      method: "POST",
      body: { email, token, type: "email" },
    }),
  );
}
export async function currentSession() {
  let s;
  try {
    s = JSON.parse(getStorage()?.getItem(KEY) || "null");
  } catch {
    return null;
  }
  if (!s) return null;
  if (s.expires_at && s.expires_at * 1000 < Date.now() + 60000) {
    try {
      s = saveSession(
        await request("/auth/v1/token?grant_type=refresh_token", {
          method: "POST",
          body: { refresh_token: s.refresh_token },
        }),
      );
    } catch {
      getStorage()?.removeItem(KEY);
      return null;
    }
  }
  return s;
}
export async function logout() {
  const s = await currentSession();
  try {
    if (s)
      await request("/auth/v1/logout", {
        method: "POST",
        token: s.access_token,
      });
  } finally {
    getStorage()?.removeItem(KEY);
  }
}
export async function syncPositions(positions) {
  const s = await currentSession();
  if (!s) throw Error("Entre por e-mail para sincronizar.");
  const local = positions.map(validatePosition);
  if (local.length)
    await request("/rest/v1/rota_positions?on_conflict=user_id,id", {
      method: "POST",
      token: s.access_token,
      prefer: "resolution=ignore-duplicates,return=minimal",
      body: local.map((p) => ({ user_id: s.user.id, id: p.id, payload: p })),
    });
  const rows = await request(
    "/rest/v1/rota_positions?select=payload&order=created_at.desc&limit=500",
    { token: s.access_token },
  );
  if (!Array.isArray(rows)) throw Error("Resposta de histórico inválida.");
  return rows.map((r) => validatePosition(r.payload));
}
