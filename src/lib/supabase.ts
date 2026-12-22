import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://uukbzgbqzwigwkoewxaa.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1a2J6Z2JxendpZ3drb2V3eGFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4OTkwMjgsImV4cCI6MjExMzQ3NTAyOH0.RnC7WGrrMQ8-xjXfKP7sUzb1hZjd8nEFR2zgf7db-UA';

function cleanEnv(raw: string | undefined): string {
  return (raw || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

function normalizeSupabaseUrl(raw: string | undefined): string {
  const cleaned = cleanEnv(raw);
  if (!cleaned) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().replace(/\/$/, '');
    }
  } catch {
    // Ignore malformed/placeholder env values and fall back cleanly
  }
  return '';
}

function firstValidUrl(candidates: Array<string | undefined>): string {
  for (const candidate of candidates) {
    const valid = normalizeSupabaseUrl(candidate);
    if (valid) return valid;
  }
  return DEFAULT_SUPABASE_URL;
}

function firstNonEmpty(candidates: Array<string | undefined>): string {
  for (const candidate of candidates) {
    const cleaned = cleanEnv(candidate);
    if (cleaned) return cleaned;
  }
  return DEFAULT_SUPABASE_ANON_KEY;
}

const metaEnv = import.meta.env as Record<string, string | undefined>;
const nodeEnv =
  typeof process !== 'undefined' && process.env
    ? (process.env as Record<string, string | undefined>)
    : {};

const supabaseUrl = firstValidUrl([
  metaEnv.VITE_SUPABASE_URL,
  nodeEnv.VITE_SUPABASE_URL,
  nodeEnv.SUPABASE_URL,
  metaEnv.NEXT_PUBLIC_SUPABASE_URL,
  nodeEnv.NEXT_PUBLIC_SUPABASE_URL,
]);

const supabaseAnonKey = firstNonEmpty([
  metaEnv.VITE_SUPABASE_ANON_KEY,
  nodeEnv.VITE_SUPABASE_ANON_KEY,
  nodeEnv.SUPABASE_ANON_KEY,
  metaEnv.VITE_SUPABASE_PUBLISHABLE_KEY,
  metaEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  nodeEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  metaEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  nodeEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
]);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
