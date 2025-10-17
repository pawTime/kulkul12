-- Clear existing menu items and order items
DELETE FROM order_items;
DELETE FROM menu_items;

-- Get the RVC ID (assuming there's at least one RVC)
DO $$
DECLARE
  default_rvc_id uuid;
BEGIN
  SELECT id INTO default_rvc_id FROM rvc LIMIT 1;
  
  -- ALL DAY FAV
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('CAESAR SID CHICK', 'ALL DAY FAV', 100000, true, default_rvc_id),
  ('CAESAR SID CLASSIC', 'ALL DAY FAV', 100000, true, default_rvc_id),
  ('CAESAR SID PRAWN', 'ALL DAY FAV', 100000, true, default_rvc_id);
  
  -- SWEETS
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('ASSORTED GELATO', 'SWEETS', 100000, true, default_rvc_id),
  ('FRIED BANANA', 'SWEETS', 100000, true, default_rvc_id),
  ('FRUIT PLATTER', 'SWEETS', 100000, true, default_rvc_id);
  
  -- BURGER & SANDWICH
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('CAESAR WRAP', 'BURGER & SANDWICH', 100000, true, default_rvc_id),
  ('CLUB SANDWICH', 'BURGER & SANDWICH', 100000, true, default_rvc_id),
  ('GOURMET HOTDOG', 'BURGER & SANDWICH', 100000, true, default_rvc_id);
  
  -- PIZZA & PASTA
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('Pizza/Pasta Item 1', 'PIZZA & PASTA', 100000, true, default_rvc_id),
  ('Pizza/Pasta Item 2', 'PIZZA & PASTA', 100000, true, default_rvc_id),
  ('Pizza/Pasta Item 3', 'PIZZA & PASTA', 100000, true, default_rvc_id);
  
  -- MAIN COURSE
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('Main Course Item 1', 'MAIN COURSE', 100000, true, default_rvc_id),
  ('Main Course Item 2', 'MAIN COURSE', 100000, true, default_rvc_id),
  ('Main Course Item 3', 'MAIN COURSE', 100000, true, default_rvc_id);
  
  -- ICE CREAM
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('Ice Cream Item 1', 'ICE CREAM', 100000, true, default_rvc_id),
  ('Ice Cream Item 2', 'ICE CREAM', 100000, true, default_rvc_id),
  ('Ice Cream Item 3', 'ICE CREAM', 100000, true, default_rvc_id);
  
  -- KULKUL SPECIAL
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('CHOCONUT', 'KULKUL SPECIAL', 100000, true, default_rvc_id),
  ('RAPASKA', 'KULKUL SPECIAL', 100000, true, default_rvc_id),
  ('SWEETEST MOMENT', 'KULKUL SPECIAL', 100000, true, default_rvc_id);
  
  -- DISCOVERY SIG
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('APEROL SPRITZ', 'DISCOVERY SIG', 100000, true, default_rvc_id),
  ('BALI TEMPTATION', 'DISCOVERY SIG', 100000, true, default_rvc_id),
  ('BANANA RAMA', 'DISCOVERY SIG', 100000, true, default_rvc_id);
  
  -- CLASSIC COCKT
  INSERT INTO menu_items (name, category, price, available, rvc_id) VALUES
  ('CAIPIROSKA', 'CLASSIC COCKT', 100000, true, default_rvc_id),
  ('MAI TAI', 'CLASSIC COCKT', 100000, true, default_rvc_id),
  ('LONG ISLAND', 'CLASSIC COCKT', 100000, true, default_rvc_id);
END $$;