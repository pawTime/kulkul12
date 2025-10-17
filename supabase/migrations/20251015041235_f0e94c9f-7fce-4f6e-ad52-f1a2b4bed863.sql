-- Clear existing order items and menu items, then insert new menu data
DELETE FROM order_items;
DELETE FROM menu_items;

-- Get RVC ID for KULKUL
DO $$
DECLARE
  kulkul_rvc_id uuid;
BEGIN
  SELECT id INTO kulkul_rvc_id FROM rvc WHERE code = 'KULKUL';

  -- All Day Fav
  INSERT INTO menu_items (rvc_id, category, name, price, available) VALUES
  (kulkul_rvc_id, 'All Day Fav', 'All Day Item 1', 100000, true),
  (kulkul_rvc_id, 'All Day Fav', 'All Day Item 2', 100000, true),
  (kulkul_rvc_id, 'All Day Fav', 'All Day Item 3', 100000, true),
  
  -- Sweets
  (kulkul_rvc_id, 'Sweets', 'Assorted Gelato', 100000, true),
  (kulkul_rvc_id, 'Sweets', 'Fried Banana', 100000, true),
  (kulkul_rvc_id, 'Sweets', 'Fruit Platter', 100000, true),
  
  -- Burg & Sandwich
  (kulkul_rvc_id, 'Burg & Sandwich', 'Caesar Wrap', 100000, true),
  (kulkul_rvc_id, 'Burg & Sandwich', 'Club Sandwich', 100000, true),
  (kulkul_rvc_id, 'Burg & Sandwich', 'Gourmet Hotdog', 100000, true),
  
  -- Pizza & Pasta
  (kulkul_rvc_id, 'Pizza & Pasta', 'Pizza/Pasta Item 1', 100000, true),
  (kulkul_rvc_id, 'Pizza & Pasta', 'Pizza/Pasta Item 2', 100000, true),
  (kulkul_rvc_id, 'Pizza & Pasta', 'Pizza/Pasta Item 3', 100000, true),
  
  -- Main Course
  (kulkul_rvc_id, 'Main Course', 'Main Course Item 1', 100000, true),
  (kulkul_rvc_id, 'Main Course', 'Main Course Item 2', 100000, true),
  (kulkul_rvc_id, 'Main Course', 'Main Course Item 3', 100000, true),
  
  -- Ice Cream
  (kulkul_rvc_id, 'Ice Cream', 'Ice Cream Item 1', 100000, true),
  (kulkul_rvc_id, 'Ice Cream', 'Ice Cream Item 2', 100000, true),
  (kulkul_rvc_id, 'Ice Cream', 'Ice Cream Item 3', 100000, true),
  
  -- Kulkul Special
  (kulkul_rvc_id, 'Kulkul Special', 'Choconut', 100000, true),
  (kulkul_rvc_id, 'Kulkul Special', 'Rapaska', 100000, true),
  (kulkul_rvc_id, 'Kulkul Special', 'Sweetest Moment', 100000, true),
  
  -- Mocktail
  (kulkul_rvc_id, 'Mocktail', 'Mocktail A', 100000, true),
  (kulkul_rvc_id, 'Mocktail', 'Mocktail B', 100000, true),
  (kulkul_rvc_id, 'Mocktail', 'Mocktail C', 100000, true),
  
  -- Milkshake
  (kulkul_rvc_id, 'Milkshake', 'Milkshake A', 100000, true),
  (kulkul_rvc_id, 'Milkshake', 'Milkshake B', 100000, true),
  (kulkul_rvc_id, 'Milkshake', 'Milkshake C', 100000, true),
  
  -- Discovery Signature
  (kulkul_rvc_id, 'Discovery Signature', 'Aperol Spritz', 100000, true),
  (kulkul_rvc_id, 'Discovery Signature', 'Bali Temptation', 100000, true),
  (kulkul_rvc_id, 'Discovery Signature', 'Banana Rama', 100000, true),
  
  -- Classic Cocktails
  (kulkul_rvc_id, 'Classic Cocktails', 'Caipiroska', 100000, true),
  (kulkul_rvc_id, 'Classic Cocktails', 'Illusion', 100000, true),
  (kulkul_rvc_id, 'Classic Cocktails', 'Mai Tai', 100000, true);
END $$;