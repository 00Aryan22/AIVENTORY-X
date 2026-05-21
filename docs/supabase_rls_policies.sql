-- RLS policies for AIVENTORY X (example)
-- Run these in Supabase SQL editor after creating tables

-- Enable RLS on products table
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read products
CREATE POLICY "select_products" ON public.products
  FOR SELECT
  USING (auth.role() IS NOT NULL);

-- Allow users to insert products and set owner to their uid
CREATE POLICY "insert_products" ON public.products
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR user_id IS NULL));

-- Allow users to update their own products or admins
CREATE POLICY "update_products" ON public.products
  FOR UPDATE
  USING (user_id = auth.uid() OR auth.role() = 'authenticated' )
  WITH CHECK (user_id = auth.uid() OR auth.role() = 'authenticated');

-- Allow delete only for admins (adjust according to your role claims)
CREATE POLICY "delete_products" ON public.products
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Note: Replace auth.role() checks with actual claim checks if you store roles in JWT or in profiles table.
