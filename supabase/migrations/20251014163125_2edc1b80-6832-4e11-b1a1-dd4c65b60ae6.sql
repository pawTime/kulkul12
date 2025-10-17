-- Create RVC (Revenue Center) table
CREATE TABLE public.rvc (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Tables table (dining tables)
CREATE TABLE public.tables (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  rvc_id UUID NOT NULL REFERENCES public.rvc(id),
  qr_link TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Menu Items table
CREATE TABLE public.menu_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rvc_id UUID NOT NULL REFERENCES public.rvc(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  available BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  short_id TEXT NOT NULL UNIQUE,
  table_id UUID NOT NULL REFERENCES public.tables(id),
  order_type TEXT NOT NULL CHECK (order_type IN ('inhouse', 'walkin')),
  room_number TEXT,
  guest_name TEXT,
  subtotal DECIMAL(10,2) NOT NULL,
  tax DECIMAL(10,2) NOT NULL DEFAULT 0,
  service DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'PRINTED', 'DONE', 'CANCELLED')),
  print_count INTEGER NOT NULL DEFAULT 0,
  last_printed_at TIMESTAMP WITH TIME ZONE,
  special_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Order Items table
CREATE TABLE public.order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id UUID NOT NULL REFERENCES public.menu_items(id),
  menu_item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  item_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Print Logs table for audit
CREATE TABLE public.print_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id),
  action TEXT NOT NULL CHECK (action IN ('PRINT', 'REPRINT', 'DONE', 'CANCEL')),
  user_ip TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.rvc ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.print_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (public read access for guest ordering, no auth required)
CREATE POLICY "Public read access to RVC" ON public.rvc FOR SELECT USING (true);
CREATE POLICY "Public read access to tables" ON public.tables FOR SELECT USING (true);
CREATE POLICY "Public read access to menu items" ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Public read access to orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Public read access to order items" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Public insert access to orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert access to order items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert access to print logs" ON public.print_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update access to orders" ON public.orders FOR UPDATE USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_menu_items_updated_at
BEFORE UPDATE ON public.menu_items
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to generate short order ID
CREATE OR REPLACE FUNCTION public.generate_short_id()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Enable realtime for orders table
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_items;
ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_items;

-- Insert sample data for RVC KULKUL
INSERT INTO public.rvc (code, name) VALUES ('KULKUL', 'Kulkul Restaurant & Bar');

-- Insert sample tables
INSERT INTO public.tables (code, rvc_id, qr_link) 
SELECT 'T' || LPAD(n::TEXT, 2, '0'), r.id, '/order?table=T' || LPAD(n::TEXT, 2, '0')
FROM generate_series(1, 20) AS n, public.rvc r WHERE r.code = 'KULKUL';

-- Insert sample menu items
INSERT INTO public.menu_items (rvc_id, name, category, price, description, available)
SELECT 
  r.id,
  item.name,
  item.category,
  item.price,
  item.description,
  true
FROM public.rvc r, (
  VALUES 
    ('Nasi Goreng Kulkul', 'Main Course', 95000, 'Traditional Indonesian fried rice with chicken'),
    ('Mie Goreng', 'Main Course', 85000, 'Stir-fried noodles with vegetables'),
    ('Gado-Gado', 'Appetizer', 65000, 'Indonesian salad with peanut sauce'),
    ('Satay Ayam', 'Appetizer', 75000, 'Grilled chicken skewers with peanut sauce'),
    ('Beef Rendang', 'Main Course', 125000, 'Slow-cooked beef in coconut curry'),
    ('Fresh Coconut', 'Beverage', 45000, 'Young coconut water'),
    ('Bintang Beer', 'Beverage', 55000, 'Indonesian lager beer'),
    ('Tropical Smoothie', 'Beverage', 65000, 'Mixed tropical fruits smoothie'),
    ('Tiramisu', 'Dessert', 75000, 'Classic Italian dessert'),
    ('Es Campur', 'Dessert', 55000, 'Indonesian mixed ice dessert')
) AS item(name, category, price, description)
WHERE r.code = 'KULKUL';