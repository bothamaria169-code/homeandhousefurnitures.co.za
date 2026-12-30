/** Feature switches derived from environment variables. Safe to import anywhere. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);
/** True while the built-in sample products are showing. The site then says so on every page. */
export const isPreview = !hasSupabase;
