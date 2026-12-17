import { createClient, SupabaseClient } from "@supabase/supabase-js";

function getSupabaseEnv(): { url: string; anonKey: string } {
  // Pembacaan langsung agar Next.js melakukan inline untuk browser,
  // sekaligus fallback bracket lookup agar server route selalu membaca runtime env.
  const url = (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env["NEXT_PUBLIC_SUPABASE_URL"] ||
    ""
  ).trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] ||
    ""
  ).trim();

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return (
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes("your-project-id") &&
    !anonKey.includes("your-supabase-anon-key")
  );
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = "";

/**
 * Mengembalikan Supabase client jika env sudah diisi, atau `null` jika belum
 * sehingga mode demo / localStorage fallback tetap berjalan aman tanpa crash.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const { url, anonKey } = getSupabaseEnv();
  const pairKey = `${url}::${anonKey}`;
  if (!cachedClient || cachedKey !== pairKey) {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
      },
    });
    cachedKey = pairKey;
  }
  return cachedClient;
}

const initialEnv = getSupabaseEnv();
export const supabase =
  initialEnv.url &&
  initialEnv.anonKey &&
  !initialEnv.url.includes("your-project-id") &&
  !initialEnv.anonKey.includes("your-supabase-anon-key")
    ? createClient(initialEnv.url, initialEnv.anonKey)
    : null;
