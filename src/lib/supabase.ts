import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://yqwwnwdelelczvfrxwxg.supabase.co'

const supabaseKey = 'sb_publishable_f8cy-ZK5TDTlvJDqglZxlA_h0_vLrKj'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)