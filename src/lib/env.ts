/** Feature switches derived from environment variables. Safe to import anywhere. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Simulated social proof ("23 people have this in their cart"). Only ever on
 * with the demo catalogue: showing invented numbers to real shoppers is
 * misleading and unlawful in many markets.
 */
export const demoSignals = !hasSupabase && process.env.NEXT_PUBLIC_DEMO_SIGNALS !== "false";
