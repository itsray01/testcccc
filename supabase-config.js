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
      SUPABASE_URL: "",
      SUPABASE_ANON_KEY: "",
      // Passcode for /admin.html (default: wedding date 12 June 2027 -> 120627)
      ADMIN_PASSCODE: "120627",
    },
    global.WEDDING_CONFIG || {}
  );
})(typeof window !== "undefined" ? window : globalThis);
