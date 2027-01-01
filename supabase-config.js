/* ==========================================================================
   Seah Yi & Charlene — Shared Supabase & Admin Configuration
   ==========================================================================
   Leave SUPABASE_URL and SUPABASE_ANON_KEY blank to run in instant Demo +
   Local Sync mode (perfect for trying out Group RSVPs and the Glasshouse
   Seating Chart right away).

   To go live with a free Supabase database (zero credit card):
   1. Create a free project at https://supabase.com
   2. Run supabase/schema.sql, then 01-add-admin-login.sql and
      02-lock-down.sql, in Supabase -> SQL Editor
   3. Paste your Project URL and Publishable/Anon Key below

   Every visitor can read this file, so never put a password or secret here.
   Admin logins live in Supabase -> Authentication -> Users.
   ========================================================================== */

(function (global) {
  "use strict";

  global.WEDDING_CONFIG = Object.assign(
    {
      SUPABASE_URL: "https://fsvqxbzukihwxrolezbh.supabase.co",
      SUPABASE_ANON_KEY: "sb_publishable_WEdVY1A0wl8dvIRafza_Pw_T9VHNtl8",
      // Live Google Apps Script Web App (/exec) URL from google-sheets/Code.gs
      GOOGLE_SHEETS_WEBHOOK_URL:
        "https://script.google.com/macros/s/AKfycbyEOe-kPPeVwGGXI40KZbqHdljognvxKRL9Un84dpcYHj5sxlDTYnnzuVHTc9eu0jRs/exec",
      GOOGLE_SHEET_URL:
        "https://docs.google.com/spreadsheets/d/1Ev-YEwesxtwcGLlig31Sbyqi3sGrXdV7XJF4EEqDsbI/edit?gid=0#gid=0",
    },
    global.WEDDING_CONFIG || {}
  );
})(typeof window !== "undefined" ? window : globalThis);
