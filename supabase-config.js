/* ==========================================================================
   Seah Yi & Charlene — Shared Supabase & Admin Configuration
   ==========================================================================
   Leave SUPABASE_URL and SUPABASE_ANON_KEY blank to run in instant Demo +
   Local Sync mode (perfect for trying out Group RSVPs and the Glasshouse
   Seating Chart right away).

   To go live with a free Supabase database (zero credit card):
   1. Create a free project at https://supabase.com
   2. Run supabase/schema.sql in Supabase -> SQL Editor
   3. Paste your Project URL and Publishable/Anon Key below
   ========================================================================== */

(function (global) {
  "use strict";

  global.WEDDING_CONFIG = Object.assign(
    {
      SUPABASE_URL: "https://fsvqxbzukihwxrolezbh.supabase.co",
      SUPABASE_ANON_KEY: "sb_publishable_WEdVY1A0wl8dvIRafza_Pw_T9VHNtl8",
      // Passcode for /admin (Couple Admin & Glasshouse Seating Chart)
      ADMIN_PASSCODE: "Seahlene",
    },
    global.WEDDING_CONFIG || {}
  );
})(typeof window !== "undefined" ? window : globalThis);
