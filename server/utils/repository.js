const { isMongoConnected, getStore, saveStore } = require('../config/db');

// Helper to generate a 24-char hex string similar to MongoDB ObjectId
function generateId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const randomChars = Math.random().toString(16).substring(2, 18).padStart(16, '0');
  return timestamp + randomChars;
}

// Compare field values supporting primitive, array, and regex matches
function matchField(recordValue, queryValue) {
  if (queryValue === undefined) return true;
  if (queryValue === null) return recordValue === null;
  
  if (typeof queryValue === 'object') {
    if (queryValue.$ne !== undefined) return recordValue !== queryValue.$ne;
    if (queryValue.$in !== undefined && Array.isArray(queryValue.$in)) {
      return queryValue.$in.includes(recordValue);
    }
    if (queryValue.$nin !== undefined && Array.isArray(queryValue.$nin)) {
      return !queryValue.$nin.includes(recordValue);
    }
    if (queryValue.$gte !== undefined && recordValue < queryValue.$gte) return false;
    if (queryValue.$lte !== undefined && recordValue > queryValue.$lte) return false;
    if (queryValue.$gt !== undefined && recordValue <= queryValue.$gt) return false;
    if (queryValue.$lt !== undefined && recordValue >= queryValue.$lt) return false;
    if (queryValue.$regex !== undefined) {
      const reg = new RegExp(queryValue.$regex, queryValue.$options || '');
      return reg.test(String(recordValue));
    }
    return true;
  }

  return recordValue === queryValue;
}

function matchesQuery(record, query) {
  if (!query || Object.keys(query).length === 0) return true;

  if (query.$or && Array.isArray(query.$or)) {
    return query.$or.some(subQuery => matchesQuery(record, subQuery));
  }

  for (const [key, value] of Object.entries(query)) {
    if (key === '_id' || key === 'id') {
      const recId = String(record._id || record.id);
      if (typeof value === 'object' && value.$in) {
        if (!value.$in.map(String).includes(recId)) return false;
      } else if (recId !== String(value)) {
        return false;
      }
      continue;
    }

    if (!matchField(record[key], value)) {
      return false;
    }
  }
  return true;
}

class Repository {
  static getCollectionName(modelName) {
    const map = {
      User: 'users',
      Vehicle: 'vehicles',
      Booking: 'bookings',
      Payment: 'payments',
      KYC: 'kycs',
      Review: 'reviews',
      Maintenance: 'maintenances',
      Complaint: 'complaints',
      PricingSettings: 'pricingSettings'
    };
    return map[modelName] || (modelName.toLowerCase() + 's');
  }

  static async find(modelName, query = {}, sort = null) {
    if (isMongoConnected()) {
      try {
        const Model = require(`../models/${modelName}`);
        let q = Model.find(query);
        if (sort) q = q.sort(sort);
        return await q.lean();
      } catch (e) {
        // Fallback to store if mongoose model query fails
      }
    }

    const col = Repository.getCollectionName(modelName);
    const store = getStore();
    let records = (store[col] || []).filter(r => matchesQuery(r, query));

    // Simple sort support
    if (sort) {
      const [field, order] = Object.entries(sort)[0];
      records.sort((a, b) => {
        if (order === -1 || order === 'desc') return b[field] > a[field] ? 1 : -1;
        return a[field] > b[field] ? 1 : -1;
      });
    }

    return JSON.parse(JSON.stringify(records));
  }

  static async findOne(modelName, query = {}) {
    if (isMongoConnected()) {
      try {
        const Model = require(`../models/${modelName}`);
        let q = Model.findOne(query);
        if (modelName === 'User') {
          q = q.select('+password');
        }
        return await q.lean();
      } catch (e) {}
    }

    const list = await Repository.find(modelName, query);
    return list.length > 0 ? list[0] : null;
  }

  static async findById(modelName, id) {
    if (!id) return null;
    return Repository.findOne(modelName, { _id: String(id) });
  }

  static async create(modelName, data) {
    if (isMongoConnected()) {
      try {
        const Model = require(`../models/${modelName}`);
        const doc = await Model.create(data);
        return doc.toObject();
      } catch (e) {}
    }

    const col = Repository.getCollectionName(modelName);
    const store = getStore();
    if (!store[col]) store[col] = [];

    const now = new Date().toISOString();
    const newRecord = {
      _id: generateId(),
      ...data,
      createdAt: now,
      updatedAt: now
    };

    store[col].push(newRecord);
    saveStore();
    return JSON.parse(JSON.stringify(newRecord));
  }

  static async findByIdAndUpdate(modelName, id, updateData, options = { new: true }) {
    if (isMongoConnected()) {
      try {
        const Model = require(`../models/${modelName}`);
        return await Model.findByIdAndUpdate(id, updateData, options).lean();
      } catch (e) {}
    }

    const col = Repository.getCollectionName(modelName);
    const store = getStore();
    const index = (store[col] || []).findIndex(r => String(r._id) === String(id));

    if (index === -1) return null;

    const current = store[col][index];
    const updated = {
      ...current,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    store[col][index] = updated;
    saveStore();
    return JSON.parse(JSON.stringify(updated));
  }

  static async findByIdAndDelete(modelName, id) {
    if (isMongoConnected()) {
      try {
        const Model = require(`../models/${modelName}`);
        return await Model.findByIdAndDelete(id).lean();
      } catch (e) {}
    }

    const col = Repository.getCollectionName(modelName);
    const store = getStore();
    const index = (store[col] || []).findIndex(r => String(r._id) === String(id));

    if (index === -1) return null;
    const deleted = store[col].splice(index, 1)[0];
    saveStore();
    return deleted;
  }

  static async count(modelName, query = {}) {
    const list = await Repository.find(modelName, query);
    return list.length;
  }

  static async clear(modelName) {
    if (isMongoConnected()) {
      try {
        const Model = require(`../models/${modelName}`);
        await Model.deleteMany({});
      } catch (e) {}
    }
    const col = Repository.getCollectionName(modelName);
    const store = getStore();
    store[col] = [];
    saveStore();
  }
}

module.exports = {
  Repository,
  generateId
};
