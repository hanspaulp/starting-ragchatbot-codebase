-- Create nationalities table
CREATE TABLE IF NOT EXISTS public.nationalities (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create RLS policies
ALTER TABLE public.nationalities ENABLE ROW LEVEL SECURITY;

-- Allow public read access to nationalities
CREATE POLICY "Allow public read access to nationalities"
    ON public.nationalities
    FOR SELECT
    TO authenticated
    USING (true);

-- Add reference to users table
ALTER TABLE public.users
    ADD COLUMN IF NOT EXISTS nationality_id BIGINT REFERENCES public.nationalities(id);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_nationalities_name ON public.nationalities(name); 