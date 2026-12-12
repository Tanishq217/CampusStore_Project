INSERT INTO public.category (name, image)
VALUES
  ('Stationery', 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400'),
  ('Campus Snacks', 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400'),
  ('Study Gear', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400'),
  ('Bottles & Mugs', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'),
  ('Room Essentials', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400'),
  ('Coffee & Drinks', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.products (name, category_id, quantity, price, image, stock, is_available)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock, true
FROM (
  VALUES
    ('Stationery', 'Spiral A4 Notebook', '200 pages', 110.00, 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400', 40),
    ('Stationery', 'Smooth Gel Pen Pack', '5 pcs', 65.00, 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400', 60),
    ('Stationery', 'Pastel Highlighter Set', '4 pcs', 140.00, 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400', 25),
    ('Campus Snacks', 'Sea Salt Kettle Chips', '60 g', 45.00, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400', 50),
    ('Campus Snacks', 'Roasted Nut Trail Mix', '150 g', 160.00, 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400', 30),
    ('Campus Snacks', 'Instant Cup Noodles', '70 g', 50.00, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', 45),
    ('Study Gear', 'Foldable Laptop Stand', '1 unit', 549.00, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400', 15),
    ('Study Gear', 'USB-C Braided Cable', '1.5 m', 249.00, 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400', 35),
    ('Study Gear', 'Ruled Study Pad', '120 pages', 85.00, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=400', 55),
    ('Bottles & Mugs', 'Insulated Steel Flask', '750 ml', 499.00, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400', 20),
    ('Bottles & Mugs', 'Ceramic Campus Mug', '350 ml', 220.00, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400', 28),
    ('Room Essentials', 'Rechargeable Desk Lamp', '1 unit', 699.00, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', 12),
    ('Room Essentials', 'Cotton Hand Towel', '2 pcs', 180.00, 'https://images.unsplash.com/photo-1583845112203-29329902332e?w=400', 32),
    ('Coffee & Drinks', 'Cold Brew Coffee Can', '250 ml', 95.00, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', 48),
    ('Coffee & Drinks', 'Classic Masala Chai', '10 sachets', 130.00, 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400', 36)
) AS v(category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1
  FROM public.products AS existing
  WHERE existing.name = v.name
    AND existing.category_id = c.id
);
