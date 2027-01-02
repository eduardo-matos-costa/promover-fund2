import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export function handleOptions(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  return null;
}

export function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export function erroRes(message: string, status = 400, code?: string): Response {
  return jsonRes({ ok: false, error: message, ...(code ? { code } : {}) }, status);
}

export function getSupabaseUrl(): string {
  const url = Deno.env.get('SUPABASE_URL');
  if (!url) throw new Error('SUPABASE_URL ausente.');
  return url;
}

function readKeyDict(envName: string, keyName = 'default'): string | null {
  const raw = Deno.env.get(envName);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const val = parsed?.[keyName];
    return typeof val === 'string' && val.length > 0 ? val : null;
  } catch {
    return null;
  }
}

export function getSecretKey(): string {
  const modern = readKeyDict('SUPABASE_SECRET_KEYS', 'default');
  if (modern) return modern;
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  throw new Error('Chave secreta do Supabase indisponível.');
}

export function getPublishableKey(): string {
  const modern = readKeyDict('SUPABASE_PUBLISHABLE_KEYS', 'default');
  if (modern) return modern;
  const legacy = Deno.env.get('SUPABASE_ANON_KEY');
  if (legacy) return legacy;
  throw new Error('Chave pública do Supabase indisponível.');
}

const CLIENT_OPTS = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
};

export function createAdminClient(): SupabaseClient {
  return createClient(getSupabaseUrl(), getSecretKey(), CLIENT_OPTS);
}

export function createPublicClient(): SupabaseClient {
  return createClient(getSupabaseUrl(), getPublishableKey(), CLIENT_OPTS);
}

export type Role = 'super_admin' | 'coordenador' | 'professor' | 'aluno';

export interface PerfilCaller {
  user_id: string;
  escola_id: string;
  turma_id: string | null;
  role: Role;
  nome: string;
  usuario_login: string | null;
  email_contato: string;
  status_acesso: 'ativo' | 'pausado' | 'arquivado';
  escola_slug?: string;
  escola_ativa?: boolean;
}

export async function requireCaller(
  req: Request,
  admin: SupabaseClient,
  allowedRoles: Role[],
): Promise<{ perfil: PerfilCaller } | { response: Response }> {
  const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { response: erroRes('Sessão ausente. Faça login novamente.', 401, 'MISSING_TOKEN') };
  }

  const token = authHeader.slice(7).trim();
  if (
    !token ||
    token.startsWith('sb_publishable_') ||
    token.startsWith('sb_secret_')
  ) {
    return { response: erroRes('Token de usuário inválido.', 401, 'INVALID_TOKEN') };
  }

  const { data: userData, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userData?.user) {
    return { response: erroRes('Sessão inválida ou expirada.', 401, 'UNAUTHORIZED') };
  }

  const { data: perfil, error: perfilErr } = await admin
    .from('perfis')
    .select('user_id, escola_id, turma_id, role, nome, usuario_login, email_contato, status_acesso')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (perfilErr || !perfil) {
    return { response: erroRes('Perfil não encontrado.', 403, 'PROFILE_NOT_FOUND') };
  }

  if (perfil.status_acesso !== 'ativo') {
    return { response: erroRes('Acesso pausado ou arquivado.', 403, 'ACCOUNT_INACTIVE') };
  }

  if (!allowedRoles.includes(perfil.role as Role)) {
    return { response: erroRes('Permissão insuficiente para esta ação.', 403, 'FORBIDDEN') };
  }

  const { data: escola, error: escolaErr } = await admin
    .from('escolas')
    .select('slug, ativa')
    .eq('id', perfil.escola_id)
    .maybeSingle();

  if (escolaErr || !escola) {
    return { response: erroRes('Escola vinculada não encontrada.', 403, 'SCHOOL_NOT_FOUND') };
  }

  if (perfil.role !== 'super_admin' && !escola.ativa) {
    return { response: erroRes('Esta escola está temporariamente pausada.', 403, 'SCHOOL_INACTIVE') };
  }

  return {
    perfil: {
      ...(perfil as PerfilCaller),
      escola_slug: escola.slug,
      escola_ativa: escola.ativa,
    },
  };
}

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,40}$/;
export const USUARIO_RE = /^[a-z0-9._-]{2,40}$/;
export const ASSUNTO_ID_RE = /^ef0[6-9]-(por|mat|cie|his|geo|ing)-b[1-4]-[0-9]{2}$/;
export const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
export const BNCC_RE = /^EF(0[6-9]|69|67|89)(LP|MA|CI|HI|GE|LI)\d{2}$/;
export const XSS_RE = /<script|<\/script|<iframe|<object|<embed|<foreignObject|javascript:|data:text\/html|\bon[a-z]+\s*=/i;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const AREAS_VALIDAS = new Set(['por', 'mat', 'cie', 'his', 'geo', 'ing', 'todas']);

export function normalizarUsuario(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^[._-]+|[._-]+$/g, '');
}

export function normalizarSlug(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]/g, '');
}

export function emailSinteticoAluno(usuario: string, slug: string): string {
  return `${usuario}@${slug}.aluno.promover.local`;
}

export function gerarSenhaCurta(len = 8): string {
  // Sem caracteres ambíguos (0, O, 1, I, l)
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < len; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function calcularFaixa(acertos: number, total: number): 1 | 2 | 3 | 4 {
  const pct = total > 0 ? (acertos / total) * 100 : 0;
  if (pct < 33) return 1;
  if (pct < 60) return 2;
  if (pct < 87) return 3;
  return 4;
}

export function sanitizarLogoUrl(raw: unknown): string | null {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (/^https:\/\//i.test(val) || val.startsWith('img/') || val.startsWith('escola-assets/')) {
    if (XSS_RE.test(val) || val.length > 500) return null;
    return val;
  }
  return null;
}

export async function lerJsonBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function selectAllPaginado<T = Record<string, unknown>>(
  queryFactory: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message?: string; code?: string } | null }>,
  pageSize = 1000,
  maxPages = 50,
): Promise<{ data: T[]; error: { message?: string; code?: string } | null; truncado: boolean }> {
  const out: T[] = [];
  let truncado = false;
  for (let page = 0; page < maxPages; page++) {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const { data, error } = await queryFactory(from, to);
    if (error) return { data: [], error, truncado: false };
    const batch = Array.isArray(data) ? data : [];
    out.push(...batch);
    if (batch.length < pageSize) {
      return { data: out, error: null, truncado: false };
    }
    if (page === maxPages - 1) {
      truncado = true;
    }
  }
  return { data: out, error: null, truncado };
}
