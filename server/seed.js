'use strict';
const bcrypt = require('bcryptjs');


const DEMO_PASSWORD = '123456';

const stores = [
  {
    id: 'st_baraka',
    name: 'مطعم البركة',
    nameEn: 'Al Baraka Restaurant',
    category: 'food',
    rating: 4.7,
    reviews: 1284,
    deliveryFee: 15,
    minOrder: 60,
    eta: 30,
    image: '/img/store_food.jpg',
    logo: '🍽️',
    isOpen: true,
    commissionRate: 0.12,
    address: 'شارع الجيش، الزقازيق',
    addressEn: 'El Geish St, Zagazig',
    lat: 30.5877,
    lng: 31.502,
  },
  {
    id: 'st_nour',
    name: 'صيدلية النور',
    nameEn: 'Al Nour Pharmacy',
    category: 'pharmacy',
    rating: 4.9,
    reviews: 642,
    deliveryFee: 12,
    minOrder: 25,
    eta: 20,
    image: '/img/pills1.jpg',
    logo: '💊',
    isOpen: true,
    commissionRate: 0.08,
    address: 'ميدان المحطة، الزقازيق',
    addressEn: 'Station Square, Zagazig',
    lat: 30.5905,
    lng: 31.4985,
  },
  {
    id: 'st_amana',
    name: 'سوبر ماركت الأمانة',
    nameEn: 'Al Amana Market',
    category: 'grocery',
    rating: 4.5,
    reviews: 938,
    deliveryFee: 10,
    minOrder: 50,
    eta: 25,
    image: '/img/veg1.jpg',
    logo: '🛒',
    isOpen: true,
    commissionRate: 0.07,
    address: 'شارع المديرية، الزقازيق',
    addressEn: 'El Modiria St, Zagazig',
    lat: 30.5849,
    lng: 31.5051,
  },
  {
    id: 'st_tahrir',
    name: 'كشري التحرير',
    nameEn: 'Tahrir Koshary',
    category: 'food',
    rating: 4.8,
    reviews: 2110,
    deliveryFee: 12,
    minOrder: 40,
    eta: 22,
    image: '/img/koshary1.jpg',
    logo: '🍲',
    isOpen: true,
    commissionRate: 0.12,
    address: 'شارع التحرير، الزقازيق',
    addressEn: 'Tahrir St, Zagazig',
    lat: 30.5921,
    lng: 31.5093,
  },
  {
    id: 'st_chef',
    name: 'مشويات الشيف',
    nameEn: 'Chef Grill',
    category: 'food',
    rating: 4.6,
    reviews: 517,
    deliveryFee: 18,
    minOrder: 90,
    eta: 35,
    image: '/img/chicken1.jpg',
    logo: '🔥',
    isOpen: true,
    commissionRate: 0.13,
    address: 'طريق بلبيس، الزقازيق',
    addressEn: 'Bilbeis Rd, Zagazig',
    lat: 30.6012,
    lng: 31.4958,
  },
  {
    id: 'st_fresh',
    name: 'عصائر فريش',
    nameEn: 'Fresh Juice',
    category: 'drinks',
    rating: 4.4,
    reviews: 389,
    deliveryFee: 10,
    minOrder: 30,
    eta: 18,
    image: '/img/juice1.jpg',
    logo: '🥤',
    isOpen: true,
    commissionRate: 0.1,
    address: 'شارع القومية، الزقازيق',
    addressEn: 'El Qawmeya St, Zagazig',
    lat: 30.5868,
    lng: 31.5042,
  },
];

const products = [
  // Al Baraka
  ['p_burger', 'st_baraka', 'برجر لحم مزدوج', 'Double Beef Burger', 95, 115, 'burger1.jpg', 'لحم بلدي مشوي مع جبنة شيدر وصوص خاص', 'Local beef with cheddar and our special sauce'],
  ['p_chicken_burger', 'st_baraka', 'برجر دجاج كرسبي', 'Crispy Chicken Burger', 85, null, 'burger2.jpg', 'دجاج مقرمش، خس وطماطم وصوص الثوم', 'Crispy chicken, lettuce, tomato and garlic sauce'],
  ['p_pizza_marg', 'st_baraka', 'بيتزا مارجريتا', 'Margherita Pizza', 110, null, 'pizza1.jpg', 'عجينة إيطالية، صوص طماطم وموتزاريلا', 'Italian dough, tomato sauce and mozzarella'],
  ['p_pizza_veg', 'st_baraka', 'بيتزا خضار', 'Veggie Pizza', 120, null, 'pizza2.jpg', 'فلفل ألوان، زيتون، مشروم وجبنة', 'Peppers, olives, mushroom and cheese'],
  ['p_salad', 'st_baraka', 'سلطة سيزر', 'Caesar Salad', 55, null, 'salad1.jpg', 'خس، بارميزان، قطع دجاج وصوص سيزر', 'Lettuce, parmesan, chicken and caesar dressing'],
  ['p_bread', 'st_baraka', 'عيش بلدي', 'Baladi Bread', 8, null, 'bread1.jpg', 'عيش بلدي طازج من الفرن', 'Fresh baladi bread'],
  // Al Nour
  ['p_vitc', 'st_nour', 'فيتامين سي فوار', 'Vitamin C Effervescent', 65, null, 'vitamins1.jpg', '20 قرص فوار 1000 مجم', '20 effervescent tablets 1000mg'],
  ['p_pain', 'st_nour', 'مسكن للألم', 'Pain Relief Tablets', 28, null, 'pills1.jpg', 'علبة 20 قرص', '20 tablets'],
  ['p_band', 'st_nour', 'شاش طبي معقم', 'Sterile Gauze', 18, null, 'pills1.jpg', 'عبوة 10 قطع', 'Pack of 10'],
  // Al Amana
  ['p_tomato', 'st_amana', 'طماطم طازجة', 'Fresh Tomatoes', 14, null, 'veg1.jpg', 'كيلو', 'Per kg'],
  ['p_apple', 'st_amana', 'تفاح أحمر', 'Red Apples', 42, null, 'fruit1.jpg', 'كيلو', 'Per kg'],
  ['p_milk', 'st_amana', 'لبن طازج', 'Fresh Milk', 24, null, 'milk1.jpg', 'لتر', '1 liter'],
  ['p_eggs', 'st_amana', 'بيض بلدي', 'Farm Eggs', 78, null, 'eggs1.jpg', 'طبق 30 بيضة', 'Tray of 30'],
  ['p_cucumber', 'st_amana', 'خيار', 'Cucumber', 12, null, 'veg1.jpg', 'كيلو', 'Per kg'],
  // Tahrir Koshary
  ['p_koshary', 'st_tahrir', 'كشري مميز', 'Special Koshary', 45, 55, 'koshary1.jpg', 'أرز، مكرونة، عدس وصوص الشطة', 'Rice, pasta, lentils and chili sauce'],
  ['p_koshary_big', 'st_tahrir', 'كشري عائلي', 'Family Koshary', 95, null, 'koshary1.jpg', 'يكفي ٣ أفراد', 'Serves 3'],
  // Chef Grill
  ['p_chicken_grill', 'st_chef', 'فراخ مشوية', 'Grilled Chicken', 165, null, 'chicken1.jpg', 'فرخة كاملة على الفحم', 'Whole charcoal chicken'],
  ['p_fish', 'st_chef', 'سمك مشوي', 'Grilled Fish', 180, null, 'fish1.jpg', 'سمك بلطي طازج', 'Fresh tilapia'],
  ['p_shawarma', 'st_chef', 'شاورما لحم', 'Beef Shawarma', 75, null, 'shawarma1.jpg', 'ساندوتش شاورما مع بطاطس', 'Shawarma sandwich with fries'],
  // Fresh Juice
  ['p_mango', 'st_fresh', 'عصير مانجو', 'Mango Juice', 38, null, 'juice1.jpg', 'مانجو طبيعي ٤٠٠ مل', 'Fresh mango 400ml'],
  ['p_coffee', 'st_fresh', 'قهوة تركي', 'Turkish Coffee', 30, null, 'coffee1.jpg', 'بن محمص طازج', 'Freshly roasted beans'],
  ['p_dessert', 'st_fresh', 'تشيز كيك', 'Cheesecake', 48, null, 'dessert1.jpg', 'قطعة تشيز كيك بصوص الفراولة', 'Cheesecake slice with strawberry sauce'],
];

const ADDRESS = '7 شارع أحمد عرابي، الزقازيق، الشرقية';
const ADDRESS_EN = '7 Ahmed Orabi St, Zagazig, Sharqia';

function order({
  id,
  code,
  customerId,
  storeId,
  courierId = null,
  items,
  status,
  minutesAgo,
  address = ADDRESS,
  addressEn = ADDRESS_EN,
  paymentMethod = 'cash',
  courier = null,
  note = '',
}) {
  const store = stores.find((s) => s.id === storeId);
  const lineItems = items.map(([productId, qty]) => {
    const product = products.find((p) => p[0] === productId);
    return {
      productId,
      name: product[2],
      nameEn: product[3],
      price: product[4],
      qty,
      image: '/img/' + product[6],
    };
  });
  const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = store.deliveryFee;
  const createdAt = new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();
  const STEPS = ['pending', 'accepted', 'preparing', 'ready', 'picked', 'on_the_way', 'delivered'];
  const target = STEPS.indexOf(status);
  const timeline = [];
  if (target >= 0) {
    for (let i = 0; i <= target; i += 1) {
      timeline.push({ status: STEPS[i], at: new Date(new Date(createdAt).getTime() + i * 4 * 60000).toISOString() });
    }
  } else {
    timeline.push({ status: 'pending', at: createdAt });
    timeline.push({ status, at: new Date(new Date(createdAt).getTime() + 8 * 60000).toISOString() });
  }
  const updatedAt = timeline[timeline.length - 1].at;
  return {
    id,
    code,
    customerId,
    storeId,
    courierId,
    items: lineItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    commission: Math.round(subtotal * store.commissionRate),
    status,
    address,
    addressEn,
    paymentMethod,
    note,
    createdAt,
    updatedAt,
    timeline,
    courier,
  };
}

async function seed(db) {
  const existing = await db.count('users');
  if (existing > 0) return;

  const hash = bcrypt.hashSync(DEMO_PASSWORD, 10);

  const users = [
    { id: 'u_customer', name: 'أسامة عاطف', nameEn: 'Osama Atef', phone: '01000000001', password: hash, role: 'customer', avatar: '👨‍💻', address: ADDRESS, addressEn: ADDRESS_EN },
    { id: 'u_store', name: 'مطعم البركة', nameEn: 'Al Baraka Restaurant', phone: '01000000002', password: hash, role: 'store', storeId: 'st_baraka', avatar: '🍽️' },
    { id: 'u_courier', name: 'كريم محمود', nameEn: 'Karim Mahmoud', phone: '01000000003', password: hash, role: 'courier', vehicle: 'موتوسيكل', vehicleEn: 'Motorbike', rating: 4.9, deliveries: 412, online: true, avatar: '🛵' },
    { id: 'u_courier2', name: 'أحمد صابر', nameEn: 'Ahmed Saber', phone: '01000000004', password: hash, role: 'courier', vehicle: 'دراجة', vehicleEn: 'Bicycle', rating: 4.6, deliveries: 187, online: true, avatar: '🚲' },
    { id: 'u_admin', name: 'إدارة واصل', nameEn: 'Wasel Admin', phone: '01000000009', password: hash, role: 'admin', avatar: '🛡️' },
  ];

  const orders = [
    order({ id: 'o_1042', code: 'WS-1042', customerId: 'u_customer', storeId: 'st_baraka', courierId: 'u_courier', items: [['p_burger', 2], ['p_salad', 1]], status: 'on_the_way', minutesAgo: 26, courier: { name: 'كريم محمود', nameEn: 'Karim Mahmoud', phone: '01000000003', rating: 4.9, vehicle: 'موتوسيكل', vehicleEn: 'Motorbike' } }),
    order({ id: 'o_1041', code: 'WS-1041', customerId: 'u_customer', storeId: 'st_tahrir', items: [['p_koshary', 2]], status: 'ready', minutesAgo: 12 }),
    order({ id: 'o_1040', code: 'WS-1040', customerId: 'u_customer', storeId: 'st_amana', items: [['p_apple', 1], ['p_milk', 2], ['p_eggs', 1]], status: 'preparing', minutesAgo: 18, paymentMethod: 'card' }),
    order({ id: 'o_1039', code: 'WS-1039', customerId: 'u_customer', storeId: 'st_nour', items: [['p_vitc', 1], ['p_pain', 1]], status: 'delivered', minutesAgo: 1440, courier: { name: 'أحمد صابر', nameEn: 'Ahmed Saber', phone: '01000000004', rating: 4.6, vehicle: 'دراجة', vehicleEn: 'Bicycle' } }),
    order({ id: 'o_1038', code: 'WS-1038', customerId: 'u_customer', storeId: 'st_chef', items: [['p_chicken_grill', 1], ['p_shawarma', 2]], status: 'delivered', minutesAgo: 2900, courier: { name: 'كريم محمود', nameEn: 'Karim Mahmoud', phone: '01000000003', rating: 4.9, vehicle: 'موتوسيكل', vehicleEn: 'Motorbike' } }),
    order({ id: 'o_1043', code: 'WS-1043', customerId: 'u_customer', storeId: 'st_baraka', items: [['p_pizza_marg', 1], ['p_bread', 2]], status: 'pending', minutesAgo: 2 }),
    order({ id: 'o_1044', code: 'WS-1044', customerId: 'u_customer', storeId: 'st_baraka', items: [['p_chicken_burger', 1]], status: 'pending', minutesAgo: 1 }),
  ];


  const HISTORY_STORES = [
    ['st_baraka', [['p_burger', 1], ['p_salad', 1]]],
    ['st_tahrir', [['p_koshary', 2]]],
    ['st_chef', [['p_chicken_grill', 1]]],
    ['st_amana', [['p_apple', 1], ['p_milk', 2]]],
    ['st_fresh', [['p_mango', 2]]],
    ['st_nour', [['p_vitc', 1]]],
    ['st_baraka', [['p_pizza_marg', 1], ['p_pizza_veg', 1]]],
    ['st_tahrir', [['p_koshary_big', 1], ['p_bread', 2]]],
  ];
  const couriers = [
    { name: 'كريم محمود', nameEn: 'Karim Mahmoud', phone: '01000000003', rating: 4.9, vehicle: 'موتوسيكل', vehicleEn: 'Motorbike' },
    { name: 'أحمد صابر', nameEn: 'Ahmed Saber', phone: '01000000004', rating: 4.6, vehicle: 'دراجة', vehicleEn: 'Bicycle' },
  ];
  let historyIndex = 0;
  for (let day = 1; day <= 6; day += 1) {
    const count = 2 + ((day + 1) % 3);
    for (let i = 0; i < count; i += 1) {
      const [storeId, items] = HISTORY_STORES[historyIndex % HISTORY_STORES.length];
      historyIndex += 1;
      orders.push(
        order({
          id: `o_h${day}${i}`,
          code: `WS-${1040 - historyIndex}`,
          customerId: 'u_customer',
          storeId,
          items,
          status: 'delivered',
          minutesAgo: day * 1440 + i * 95 + 30,
          courierId: historyIndex % 2 === 0 ? 'u_courier' : 'u_courier2',
          courier: couriers[historyIndex % 2],
        }),
      );
    }
  }

  const productDocs = products.map((p) => ({
    id: p[0],
    storeId: p[1],
    name: p[2],
    nameEn: p[3],
    price: p[4],
    oldPrice: p[5],
    image: '/img/' + p[6],
    desc: p[7],
    descEn: p[8],
    available: true,
  }));

  await db.insertMany('users', users);
  await db.insertMany('stores', stores);
  await db.insertMany('products', productDocs);
  await db.insertMany('orders', orders);
}

module.exports = { seed, DEMO_PASSWORD };
