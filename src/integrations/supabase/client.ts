import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mmnisskfrsnqdxgbnjvb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ANrT2qrfDHtV65B_u_nQDw_QLJ1TpZ8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
