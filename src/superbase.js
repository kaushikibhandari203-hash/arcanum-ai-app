import { createClient } from '@supabase/supabase-js'

// These tell your code where your specific Arcanum database is
const supabaseUrl = 'https://yfsjnusbtilhutusdzyf.supabase.co'
const supabaseAnonKey = 'sb_publishable_rll7pMiZKuTxeZQoVAm_2w_aG1_hE3I' 

export const supabase = createClient(supabaseUrl, supabaseAnonKey)