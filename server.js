'use strict';
const path = require('path');
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Server } = require('socket.io');

const { init, db, newId } = require('./server/db');
const { seed } = require('./server/seed');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'wasel-demo-secret';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'dist')));

/* ------------------------------- helpers -------------------------------- */

const STATUS_FLOW = {
  pending: ['accepted', 'rejected', 'cancelled'],
  accepted: ['preparing', 'cancelled'],
  preparing: ['ready'],
  ready: ['picked'],
  picked: ['on_the_way'],
  on_the_way: ['delivered'],
  delivered: [],
  rejected: [],
  cancelled: [],
};

const ROLE_FOR_STATUS = {
  accepted: ['store'],
  rejected: ['store'],
  preparing: ['store'],
  ready: ['store'],
  picked: ['courier'],
  on_the_way: ['courier'],
  delivered: ['courier'],
  cancelled: ['customer', 'admin'],
};

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

function auth(required = true) {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) {
        if (!required) return next();
        return res.status(401).json({ error: 'unauthorized' });
      }
      const payload = jwt.verify(token, JWT_SECRET);
      const user = await db.findOne('users', { id: payload.id });
      if (!user) return res.status(401).json({ error: 'unauthorized' });
      req.user = user;
      next();
    } catch (error) {
      res.status(401).json({ error: 'unauthorized' });
    }
  };
}

function allow(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'forbidden' });
    }
    next();
  };
}

async function orderView(order) {
  const store = await db.findOne('stores', { id: order.storeId });
  const customer = await db.findOne('users', { id: order.customerId });
  return {
    ...order,
    store: store
      ? { id: store.id, name: store.name, nameEn: store.nameEn, image: store.image, logo: store.logo, eta: store.eta, address: store.address, addressEn: store.addressEn }
      : null,
    customer: customer ? { name: customer.name, nameEn: customer.nameEn, phone: customer.phone } : null,
  };
}

async function broadcastOrder(order) {
  const view = await orderView(order);
  io.emit('order:update', view);
}

/* -------------------------------- auth ---------------------------------- */

app.post('/api/auth/login', async (req, res) => {
  const { phone, password } = req.body || {};
  const user = await db.findOne('users', { phone: String(phone || '').trim() });
  if (!user || !bcrypt.compareSync(String(password || ''), user.password)) {
    return res.status(401).json({ error: 'bad_credentials' });
  }
  res.json({ token: sign(user), user: publicUser(user) });
});

app.get('/api/auth/me', auth(), async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

/* ------------------------------- catalog -------------------------------- */

app.get('/api/stores', async (req, res) => {
  const { category } = req.query;
  const stores = await db.find('stores', category ? { category } : {});
  const products = await db.find('products', {});
  res.json({
    stores: stores.map((store) => ({
      ...store,
      productsCount: products.filter((p) => p.storeId === store.id).length,
    })),
  });
});

app.get('/api/products', async (req, res) => {
  const products = await db.find('products', req.query.storeId ? { storeId: req.query.storeId } : {});
  res.json({ products });
});

app.get('/api/stores/:id', async (req, res) => {
  const store = await db.findOne('stores', { id: req.params.id });
  if (!store) return res.status(404).json({ error: 'not_found' });
  const products = await db.find('products', { storeId: store.id });
  res.json({ store, products });
});

app.patch('/api/products/:id', auth(), allow('store'), async (req, res) => {
  const product = await db.findOne('products', { id: req.params.id });
  if (!product) return res.status(404).json({ error: 'not_found' });
  if (product.storeId !== req.user.storeId) return res.status(403).json({ error: 'forbidden' });
  await db.update('products', { id: product.id }, { available: !!req.body.available });
  res.json({ product: { ...product, available: !!req.body.available } });
});

/* -------------------------------- orders -------------------------------- */

app.post('/api/orders', auth(), allow('customer'), async (req, res) => {
  const { storeId, items, address, paymentMethod, note } = req.body || {};
  if (!storeId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'invalid_order' });
  }
  const store = await db.findOne('stores', { id: storeId });
  if (!store) return res.status(404).json({ error: 'store_not_found' });

  const lines = [];
  for (const item of items) {
    const product = await db.findOne('products', { id: item.productId });
    if (!product) continue;
    lines.push({
      productId: product.id,
      name: product.name,
      nameEn: product.nameEn,
      price: product.price,
      qty: Math.max(1, Number(item.qty) || 1),
      image: product.image,
    });
  }
  if (!lines.length) return res.status(400).json({ error: 'invalid_order' });

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const count = await db.count('orders');
  const now = new Date().toISOString();
  const order = {
    id: newId('o_'),
    code: 'WS-' + (1050 + count),
    customerId: req.user.id,
    storeId,
    courierId: null,
    items: lines,
    subtotal,
    deliveryFee: store.deliveryFee,
    total: subtotal + store.deliveryFee,
    commission: Math.round(subtotal * store.commissionRate),
    status: 'pending',
    address: address || req.user.address || '',
    addressEn: req.user.addressEn || '',
    paymentMethod: paymentMethod === 'card' ? 'card' : 'cash',
    note: note || '',
    createdAt: now,
    updatedAt: now,
    timeline: [{ status: 'pending', at: now }],
    courier: null,
  };
  await db.insert('orders', order);
  await broadcastOrder(order);
  res.status(201).json({ order: await orderView(order) });
});

app.get('/api/orders', auth(), async (req, res) => {
  let filter = {};
  if (req.user.role === 'customer') filter = { customerId: req.user.id };
  else if (req.user.role === 'store') filter = { storeId: req.user.storeId };
  else if (req.user.role === 'courier') {
    filter = { courierId: req.user.id };
    if (req.query.available === '1') filter = { status: 'ready', courierId: null };
  }
  const orders = await db.find('orders', filter);
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ orders: await Promise.all(orders.map(orderView)) });
});

app.get('/api/orders/:id', auth(), async (req, res) => {
  const order = await db.findOne('orders', { id: req.params.id });
  if (!order) return res.status(404).json({ error: 'not_found' });
  const owner = order.customerId === req.user.id;
  const storeOwner = req.user.role === 'store' && order.storeId === req.user.storeId;
  const courierOwner = order.courierId === req.user.id;
  if (!owner && !storeOwner && !courierOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  res.json({ order: await orderView(order) });
});

app.patch('/api/orders/:id/status', auth(), async (req, res) => {
  const { status } = req.body || {};
  const order = await db.findOne('orders', { id: req.params.id });
  if (!order) return res.status(404).json({ error: 'not_found' });
  const allowed = STATUS_FLOW[order.status] || [];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'invalid_transition' });

  const roles = ROLE_FOR_STATUS[status] || [];
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'forbidden' });
  if (req.user.role === 'store' && order.storeId !== req.user.storeId) return res.status(403).json({ error: 'forbidden' });
  if (req.user.role === 'courier' && order.courierId !== req.user.id) return res.status(403).json({ error: 'forbidden' });

  const patch = {
    status,
    updatedAt: new Date().toISOString(),
    timeline: [...order.timeline, { status, at: new Date().toISOString() }],
  };
  await db.update('orders', { id: order.id }, patch);
  const updated = await db.findOne('orders', { id: order.id });
  await broadcastOrder(updated);
  res.json({ order: await orderView(updated) });
});

app.post('/api/orders/:id/accept', auth(), allow('courier'), async (req, res) => {
  const order = await db.findOne('orders', { id: req.params.id });
  if (!order) return res.status(404).json({ error: 'not_found' });
  if (order.status !== 'ready' || order.courierId) return res.status(400).json({ error: 'not_available' });
  const now = new Date().toISOString();
  const patch = {
    courierId: req.user.id,
    status: 'picked',
    updatedAt: now,
    timeline: [...order.timeline, { status: 'picked', at: now }],
    courier: {
      name: req.user.name,
      nameEn: req.user.nameEn,
      phone: req.user.phone,
      rating: req.user.rating || 4.8,
      vehicle: req.user.vehicle || '',
      vehicleEn: req.user.vehicleEn || '',
    },
  };
  await db.update('orders', { id: order.id }, patch);
  await db.update('users', { id: req.user.id }, { deliveries: (req.user.deliveries || 0) + 1 });
  const updated = await db.findOne('orders', { id: order.id });
  await broadcastOrder(updated);
  res.json({ order: await orderView(updated) });
});

/* -------------------------------- admin --------------------------------- */

app.get('/api/admin/overview', auth(), allow('admin'), async (req, res) => {
  const [orders, stores, users] = await Promise.all([
    db.find('orders', {}),
    db.find('stores', {}),
    db.find('users', {}),
  ]);
  const couriers = users.filter((user) => user.role === 'courier');
  const delivered = orders.filter((order) => order.status === 'delivered');
  const active = orders.filter((order) => ['pending', 'accepted', 'preparing', 'ready', 'picked', 'on_the_way'].includes(order.status));

  const revenue = delivered.reduce((sum, order) => sum + order.total, 0);
  const commission = delivered.reduce((sum, order) => sum + order.commission, 0);
  const avgOrder = delivered.length ? Math.round(revenue / delivered.length) : 0;

  const statusBreakdown = {};
  for (const order of orders) statusBreakdown[order.status] = (statusBreakdown[order.status] || 0) + 1;

  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = date.toISOString().slice(0, 10);
    const dayOrders = orders.filter((order) => order.createdAt.slice(0, 10) === key);
    days.push({
      date: key,
      orders: dayOrders.length,
      revenue: dayOrders.reduce((sum, order) => sum + order.total, 0),
    });
  }

  const topStores = stores
    .map((store) => {
      const storeOrders = orders.filter((order) => order.storeId === store.id);
      return {
        id: store.id,
        name: store.name,
        nameEn: store.nameEn,
        logo: store.logo,
        orders: storeOrders.length,
        commission: storeOrders.reduce((sum, order) => sum + order.commission, 0),
        sales: storeOrders.reduce((sum, order) => sum + order.total, 0),
      };
    })
    .sort((a, b) => b.sales - a.sales);

  res.json({
    stats: {
      orders: orders.length,
      activeOrders: active.length,
      delivered: delivered.length,
      revenue,
      commission,
      avgOrder,
      stores: stores.length,
      couriers: couriers.length,
      customers: users.filter((user) => user.role === 'customer').length,
    },
    statusBreakdown,
    days,
    topStores,
  });
});

app.get('/api/admin/orders', auth(), allow('admin'), async (req, res) => {
  const orders = await db.find('orders', {});
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ orders: await Promise.all(orders.map(orderView)) });
});

app.get('/api/admin/stores', auth(), allow('admin'), async (req, res) => {
  const stores = await db.find('stores', {});
  const orders = await db.find('orders', {});
  res.json({
    stores: stores.map((store) => {
      const storeOrders = orders.filter((order) => order.storeId === store.id);
      return {
        ...store,
        orders: storeOrders.length,
        sales: storeOrders.reduce((sum, order) => sum + order.total, 0),
        commission: storeOrders.reduce((sum, order) => sum + order.commission, 0),
      };
    }),
  });
});

app.get('/api/admin/couriers', auth(), allow('admin'), async (req, res) => {
  const users = await db.find('users', { role: 'courier' });
  const orders = await db.find('orders', {});
  res.json({
    couriers: users.map((user) => {
      const mine = orders.filter((order) => order.courierId === user.id);
      const done = mine.filter((order) => order.status === 'delivered');
      return {
        id: user.id,
        name: user.name,
        nameEn: user.nameEn,
        phone: user.phone,
        avatar: user.avatar,
        vehicle: user.vehicle,
        vehicleEn: user.vehicleEn,
        rating: user.rating,
        deliveries: done.length || user.deliveries,
        active: mine.filter((order) => ['picked', 'on_the_way'].includes(order.status)).length,
        earnings: done.reduce((sum, order) => sum + Math.round(order.deliveryFee * 0.8), 0),
      };
    }),
  });
});

// SPA fallback (any non-API route renders the React app)
app.get(/^(?!\/api|\/socket\.io).*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

/* ------------------------------- sockets -------------------------------- */

io.on('connection', (socket) => {
  socket.emit('hello', { ok: true });
});

/* --------------------------------- boot --------------------------------- */

init(seed)
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Wasel running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start', error);
    process.exit(1);
  });
