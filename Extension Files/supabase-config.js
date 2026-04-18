// supabase-config.js
// Replace these placeholders with your Supabase project credentials.
const SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

// Expose for both window and service worker contexts.
self.SUPABASE_URL = SUPABASE_URL;
self.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;
