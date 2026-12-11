export const SUPABASE_SQL_SNIPPET = `-- 1. Create Employees Table (20 Crystal Group Team Members)
CREATE TABLE employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  department TEXT NOT NULL,
  role TEXT DEFAULT 'employee' CHECK (role IN ('manager', 'employee')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Monthly Performance Reviews Table (One row per employee per month)
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  month VARCHAR(7) NOT NULL, -- Format: 'YYYY-MM'
  output_quality SMALLINT NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance SMALLINT NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork SMALLINT NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  flagged_discrepancy BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, month)
);

-- Enable Row Level Security (Prototype permissive policy)
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow prototype read/write" ON reviews FOR ALL USING (true) WITH CHECK (true);`;

export const SUPABASE_CLIENT_SNIPPET = `// src/lib/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Fetch all reviews ordered newest first
export async function fetchReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('month', { ascending: false });
  if (error) throw error;
  return data;
}

// Upsert monthly check-in
export async function upsertMonthlyReview(reviewPayload) {
  const { data, error } = await supabase
    .from('reviews')
    .upsert(reviewPayload, { onConflict: 'employee_id,month' })
    .select()
    .single();
  if (error) throw error;
  return data;
}`;
