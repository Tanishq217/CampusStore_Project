export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

export const products: Product[] = [
  {
    id: 'prod-1',
    categoryId: '1',
    name: 'Spiral A4 Notebook',
    price: 110,
    quantity: '200 pages',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400',
  },
  {
    id: 'prod-2',
    categoryId: '1',
    name: 'Smooth Gel Pen Pack',
    price: 65,
    quantity: '5 pcs',
    image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400',
  },
  {
    id: 'prod-3',
    categoryId: '1',
    name: 'Pastel Highlighter Set',
    price: 140,
    quantity: '4 pcs',
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=400',
  },
  {
    id: 'prod-4',
    categoryId: '2',
    name: 'Sea Salt Kettle Chips',
    price: 45,
    quantity: '60 g',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400',
  },
  {
    id: 'prod-5',
    categoryId: '2',
    name: 'Roasted Nut Trail Mix',
    price: 160,
    quantity: '150 g',
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400',
  },
  {
    id: 'prod-6',
    categoryId: '2',
    name: 'Instant Cup Noodles',
    price: 50,
    quantity: '70 g',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
  },
  {
    id: 'prod-7',
    categoryId: '3',
    name: 'Foldable Laptop Stand',
    price: 549,
    quantity: '1 unit',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400',
  },
  {
    id: 'prod-8',
    categoryId: '3',
    name: 'USB-C Braided Cable',
    price: 249,
    quantity: '1.5 m',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400',
  },
  {
    id: 'prod-9',
    categoryId: '3',
    name: 'Ruled Study Pad',
    price: 85,
    quantity: '120 pages',
    image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=400',
  },
  {
    id: 'prod-10',
    categoryId: '4',
    name: 'Insulated Steel Flask',
    price: 499,
    quantity: '750 ml',
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
  },
  {
    id: 'prod-11',
    categoryId: '4',
    name: 'Ceramic Campus Mug',
    price: 220,
    quantity: '350 ml',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
  },
  {
    id: 'prod-12',
    categoryId: '5',
    name: 'Rechargeable Desk Lamp',
    price: 699,
    quantity: '1 unit',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
  },
  {
    id: 'prod-13',
    categoryId: '5',
    name: 'Cotton Hand Towel',
    price: 180,
    quantity: '2 pcs',
    image: 'https://images.unsplash.com/photo-1583845112203-29329902332e?w=400',
  },
  {
    id: 'prod-14',
    categoryId: '6',
    name: 'Cold Brew Coffee Can',
    price: 95,
    quantity: '250 ml',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
  },
  {
    id: 'prod-15',
    categoryId: '6',
    name: 'Classic Masala Chai',
    price: 130,
    quantity: '10 sachets',
    image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400',
  },
];
