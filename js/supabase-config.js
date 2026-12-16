// 1) Supabase dashboard -> Project Settings -> API dan qiymatlarni oling.
// 2) Quyidagi placeholderlarni o'zingizning Project URL va anon/public key bilan almashtiring.
// Hech qachon service_role key ni brauzer kodiga joylamang.
window.BRIDGE_SUPABASE_URL = "https://jojyliauckqmwegwodbs.supabase.co";
window.BRIDGE_SUPABASE_ANON_KEY = "sb_publishable_0XcfaMph8csox7o7cy8-nA_wHjGySIY";
window.bridgeSupabase = null;
if (window.supabase && !window.BRIDGE_SUPABASE_URL.startsWith("YOUR_") &&
    !window.BRIDGE_SUPABASE_ANON_KEY.startsWith("YOUR_")) {
  window.bridgeSupabase = window.supabase.createClient(
    window.BRIDGE_SUPABASE_URL,
    window.BRIDGE_SUPABASE_ANON_KEY
  );
}