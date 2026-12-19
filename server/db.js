'use strict';
/**
 * Data layer.
 *
 * Uses MongoDB when MONGODB_URI is set (same API, native driver).
 * Otherwise keeps the demo data in memory so the app runs anywhere
 * (Render free tier has no database attached).
 */
const crypto = require('crypto');

const COLLECTIONS = ['users', 'stores', 'products', 'orders'];

const mem = {
  users: [],
  stores: [],
  products: [],
  orders: [],
};

let mongo = null;

function newId(prefix = '') {
  return prefix + crypto.randomBytes(9).toString('hex');
}

function matches(doc, filter) {
  return Object.entries(filter || {}).every(([key, value]) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if ('$in' in value) return value.$in.includes(doc[key]);
      if ('$ne' in value) return doc[key] !== value.$ne;
      return true;
    }
    return doc[key] === value;
  });
}

async function init(seedFn) {
  if (process.env.MONGODB_URI) {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    mongo = client.db(process.env.MONGODB_DB || 'wasel');
  }
  await seedFn(api);
}

const api = {
  newId,
  async insert(collection, doc) {
    if (mongo) {
      await mongo.collection(collection).insertOne(doc);
      return doc;
    }
    mem[collection].push(doc);
    return doc;
  },
  async insertMany(collection, docs) {
    if (mongo) {
      if (docs.length) await mongo.collection(collection).insertMany(docs);
      return docs;
    }
    mem[collection].push(...docs);
    return docs;
  },
  async find(collection, filter = {}) {
    if (mongo) return mongo.collection(collection).find(filter).toArray();
    return mem[collection].filter((doc) => matches(doc, filter));
  },
  async findOne(collection, filter = {}) {
    if (mongo) return mongo.collection(collection).findOne(filter);
    return mem[collection].find((doc) => matches(doc, filter)) || null;
  },
  async update(collection, filter, patch) {
    if (mongo) {
      await mongo.collection(collection).updateMany(filter, { $set: patch });
      return;
    }
    mem[collection].forEach((doc, index) => {
      if (matches(doc, filter)) mem[collection][index] = { ...doc, ...patch };
    });
  },
  async count(collection, filter = {}) {
    if (mongo) return mongo.collection(collection).countDocuments(filter);
    return mem[collection].filter((doc) => matches(doc, filter)).length;
  },
  isEmpty() {
    return !mongo && mem.users.length === 0;
  },
};

module.exports = { init, db: api, COLLECTIONS, newId };
