import express from 'express';
import cors from 'cors';
import { comparePassword, hashPassword, signAuthToken } from './lib/auth.js';
import { generateReport, reportToCsv, reportToPdfBuffer } from './lib/reports.js';
import { ensureStoreInitialized, getPublicUser, parseQuantityKg, readStore, writeStore } from './lib/store.js';
import { authenticate, authorize } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const createId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

const addActivity = (store, actorRole, action, details = {}) => {
  store.systemActivity.unshift({
    id: createId('act'),
    actorRole,
    action,
    details,
    at: new Date().toISOString()
  });

  store.systemActivity = store.systemActivity.slice(0, 200);
};

const getItemsForSupplier = (store, supplierId) =>
  store.foodItems.filter((item) => item.supplierId === supplierId);

const withSupplierDetails = (store, supplier) => {
  const items = getItemsForSupplier(store, supplier.id);
  const hotel = store.users.find((user) => user.id === supplier.hotelId);

  return {
    ...supplier,
    hotelName: hotel?.name || 'Unknown Hotel',
    items,
    totalQuantityKg: Number(items.reduce((sum, item) => sum + (item.quantityKg || 0), 0).toFixed(2))
  };
};

const getScopedStoreForReporting = (store, user) => {
  if (user.role === 'hotel') {
    const suppliers = store.suppliers.filter((supplier) => supplier.hotelId === user.id);
    const supplierIds = new Set(suppliers.map((supplier) => supplier.id));

    return {
      ...store,
      suppliers,
      foodItems: store.foodItems.filter((item) => supplierIds.has(item.supplierId)),
      pickups: store.pickups.filter((pickup) => supplierIds.has(pickup.supplierId))
    };
  }

  if (user.role === 'ngo') {
    const pickups = store.pickups.filter((pickup) => pickup.ngoId === user.id);
    const supplierIds = new Set(pickups.map((pickup) => pickup.supplierId));

    return {
      ...store,
      pickups,
      suppliers: store.suppliers.filter((supplier) => supplierIds.has(supplier.id)),
      foodItems: store.foodItems.filter((item) => supplierIds.has(item.supplierId))
    };
  }

  return store;
};

app.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'name, email, password and role are required' });
    }

    const normalizedRole = String(role).toLowerCase();
    if (!['hotel', 'ngo'].includes(normalizedRole)) {
      return res.status(400).json({ message: 'Registration supports hotel or ngo roles only' });
    }

    const store = await readStore();
    const exists = store.users.some((user) => user.email.toLowerCase() === String(email).toLowerCase());

    if (exists) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const newUser = {
      id: createId(normalizedRole),
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash: await hashPassword(password),
      role: normalizedRole,
      createdAt: new Date().toISOString()
    };

    store.users.push(newUser);
    addActivity(store, 'system', 'User registered', { userId: newUser.id, role: newUser.role });
    await writeStore(store);

    const token = signAuthToken(newUser);
    return res.status(201).json({ token, user: getPublicUser(newUser) });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const store = await readStore();
    const user = store.users.find((entry) => entry.email.toLowerCase() === String(email).toLowerCase());

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (role && user.role !== String(role).toLowerCase()) {
      return res.status(403).json({ message: 'Role mismatch for this login portal' });
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signAuthToken(user);
    addActivity(store, user.role, 'User logged in', { userId: user.id });
    await writeStore(store);

    return res.json({ token, user: getPublicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

app.get('/dashboard/summary', authenticate, authorize('hotel', 'ngo', 'admin'), async (req, res) => {
  try {
    const store = await readStore();

    if (req.user.role === 'hotel') {
      const suppliers = store.suppliers.filter((supplier) => supplier.hotelId === req.user.id);
      const supplierIds = new Set(suppliers.map((supplier) => supplier.id));
      const totalDonatedKg = store.foodItems
        .filter((item) => supplierIds.has(item.supplierId))
        .reduce((sum, item) => sum + (item.quantityKg || 0), 0);
      const pickupCompleted = store.pickups.filter(
        (pickup) => supplierIds.has(pickup.supplierId) && pickup.status === 'Completed'
      ).length;

      return res.json({
        role: 'hotel',
        totalUploads: suppliers.length,
        availableUploads: suppliers.filter((supplier) => supplier.status === 'Available').length,
        pickupsCompleted: pickupCompleted,
        totalDonatedKg: Number(totalDonatedKg.toFixed(2))
      });
    }

    if (req.user.role === 'ngo') {
      const pickups = store.pickups.filter((pickup) => pickup.ngoId === req.user.id);
      const totalCollectedKg = pickups.reduce((sum, pickup) => sum + (pickup.collectedKg || 0), 0);

      return res.json({
        role: 'ngo',
        availableFoodUploads: store.suppliers.filter((supplier) => supplier.status === 'Available').length,
        pickupsCompleted: pickups.filter((pickup) => pickup.status === 'Completed').length,
        totalCollectedKg: Number(totalCollectedKg.toFixed(2))
      });
    }

    return res.json({
      role: 'admin',
      totalUsers: store.users.length,
      hotels: store.users.filter((user) => user.role === 'hotel').length,
      ngos: store.users.filter((user) => user.role === 'ngo').length,
      activeUploads: store.suppliers.filter((supplier) => supplier.status === 'Available').length,
      totalPickups: store.pickups.length
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load dashboard summary', error: error.message });
  }
});

app.post('/food/upload', authenticate, authorize('hotel', 'admin'), async (req, res) => {
  try {
    const { supplier_name, supplierName, contact, pickup_location, pickupLocation, hotel_id, items } = req.body;
    const normalizedItems = Array.isArray(items) ? items : [];

    if (!normalizedItems.length) {
      return res.status(400).json({ message: 'At least one item is required' });
    }

    const isValid = normalizedItems.every(
      (item) => item?.name && item?.category && item?.quantity && item?.expiry
    );

    if (!isValid) {
      return res.status(400).json({ message: 'Each item needs name, category, quantity, and expiry' });
    }

    const store = await readStore();
    const ownerId = req.user.role === 'hotel' ? req.user.id : hotel_id || req.user.id;

    const supplier = {
      id: createId('sup'),
      hotelId: ownerId,
      supplierName: supplier_name || supplierName || req.user.name,
      contact: contact || 'N/A',
      pickupLocation: pickup_location || pickupLocation || 'Not specified',
      status: 'Available',
      createdAt: new Date().toISOString()
    };

    const uploadItems = normalizedItems.map((item) => ({
      id: createId('item'),
      supplierId: supplier.id,
      itemName: item.name,
      category: item.category,
      quantity: String(item.quantity),
      quantityKg: parseQuantityKg(item.quantity),
      expiryTime: String(item.expiry)
    }));

    store.suppliers.unshift(supplier);
    store.foodItems.unshift(...uploadItems);

    addActivity(store, req.user.role, 'Food upload created', {
      supplierId: supplier.id,
      totalItems: uploadItems.length
    });

    await writeStore(store);

    return res.status(201).json({
      message: 'Supplier upload created successfully',
      supplier: withSupplierDetails(store, supplier)
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to upload food', error: error.message });
  }
});

app.get('/food/list', authenticate, authorize('hotel', 'ngo', 'admin'), async (req, res) => {
  try {
    const store = await readStore();
    let suppliers = [...store.suppliers];

    if (req.user.role === 'hotel') {
      suppliers = suppliers.filter((supplier) => supplier.hotelId === req.user.id);
    }

    const data = suppliers
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((supplier) => withSupplierDetails(store, supplier));

    return res.json({ count: data.length, data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch food listings', error: error.message });
  }
});

app.post('/pickup/request', authenticate, authorize('ngo', 'admin'), async (req, res) => {
  try {
    const { supplier_id, pickup_time, status, ngo_id } = req.body;

    if (!supplier_id) {
      return res.status(400).json({ message: 'supplier_id is required' });
    }

    const store = await readStore();
    const supplier = store.suppliers.find((entry) => entry.id === supplier_id);

    if (!supplier) {
      return res.status(404).json({ message: 'Supplier upload not found' });
    }

    if (supplier.status === 'Pickup Completed') {
      return res.status(409).json({ message: 'Pickup already completed for this supplier upload' });
    }

    const ngoId = req.user.role === 'ngo' ? req.user.id : ngo_id;
    if (!ngoId) {
      return res.status(400).json({ message: 'ngo_id is required when admin requests pickup' });
    }

    const pickupStatus = status === 'Scheduled' ? 'Scheduled' : 'Completed';
    const collectedKg =
      pickupStatus === 'Completed'
        ? getItemsForSupplier(store, supplier_id).reduce((sum, item) => sum + (item.quantityKg || 0), 0)
        : 0;

    const pickup = {
      id: createId('pick'),
      ngoId,
      supplierId: supplier_id,
      status: pickupStatus,
      pickupTime: pickup_time || new Date().toISOString(),
      requestedAt: new Date().toISOString(),
      collectedKg: Number(collectedKg.toFixed(2))
    };

    store.pickups.unshift(pickup);

    supplier.status = pickupStatus === 'Completed' ? 'Pickup Completed' : 'Pickup Scheduled';
    supplier.completedByNgoId = ngoId;

    addActivity(store, req.user.role, 'Pickup requested', {
      supplierId: supplier_id,
      pickupId: pickup.id,
      status: pickupStatus
    });

    await writeStore(store);

    return res.status(201).json({
      message: pickupStatus === 'Completed' ? 'Pickup completed' : 'Pickup scheduled',
      pickup
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to request pickup', error: error.message });
  }
});

app.get('/pickup/history', authenticate, authorize('ngo', 'hotel', 'admin'), async (req, res) => {
  try {
    const store = await readStore();
    let pickups = [...store.pickups];

    if (req.user.role === 'ngo') {
      pickups = pickups.filter((pickup) => pickup.ngoId === req.user.id);
    }

    if (req.user.role === 'hotel') {
      const supplierIds = new Set(
        store.suppliers.filter((supplier) => supplier.hotelId === req.user.id).map((supplier) => supplier.id)
      );
      pickups = pickups.filter((pickup) => supplierIds.has(pickup.supplierId));
    }

    const data = pickups
      .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
      .map((pickup) => {
        const supplier = store.suppliers.find((entry) => entry.id === pickup.supplierId);
        const ngo = store.users.find((entry) => entry.id === pickup.ngoId);

        return {
          ...pickup,
          supplierName: supplier?.supplierName || 'Unknown Supplier',
          pickupLocation: supplier?.pickupLocation || 'Unknown',
          ngoName: ngo?.name || 'Unknown NGO'
        };
      });

    return res.json({ count: data.length, data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch pickup history', error: error.message });
  }
});

const handleReport = (period) => async (req, res) => {
  try {
    const format = String(req.query.format || 'json').toLowerCase();
    const store = await readStore();
    const scopedStore = getScopedStoreForReporting(store, req.user);

    const report = generateReport(scopedStore, period);

    store.reports.unshift({
      id: createId('rep'),
      generatedBy: req.user.id,
      type: period,
      createdAt: new Date().toISOString()
    });
    addActivity(store, req.user.role, 'Report generated', { period, format });
    await writeStore(store);

    if (format === 'csv') {
      const csv = reportToCsv(report);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${period}-report.csv"`);
      return res.send(csv);
    }

    if (format === 'pdf') {
      const pdf = await reportToPdfBuffer(report);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${period}-report.pdf"`);
      return res.send(pdf);
    }

    return res.json(report);
  } catch (error) {
    return res.status(500).json({ message: `Failed to generate ${period} report`, error: error.message });
  }
};

app.get('/reports/weekly', authenticate, authorize('hotel', 'ngo', 'admin'), handleReport('weekly'));
app.get('/reports/monthly', authenticate, authorize('hotel', 'ngo', 'admin'), handleReport('monthly'));

app.get('/admin/users', authenticate, authorize('admin'), async (_req, res) => {
  try {
    const store = await readStore();
    return res.json({
      count: store.users.length,
      data: store.users.map(getPublicUser)
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

app.get('/admin/activity', authenticate, authorize('admin'), async (_req, res) => {
  try {
    const store = await readStore();
    return res.json({
      activity: store.systemActivity.slice(0, 30),
      totals: {
        suppliers: store.suppliers.length,
        foodItems: store.foodItems.length,
        pickups: store.pickups.length,
        reportsGenerated: store.reports.length
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch activity', error: error.message });
  }
});

// Legacy compatibility endpoints kept for existing integrations.
app.get('/waste-data', async (_req, res) => {
  try {
    const store = await readStore();
    return res.json(store.wasteData);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch waste data', error: error.message });
  }
});

app.get('/surplus-list', async (_req, res) => {
  try {
    const store = await readStore();
    const data = store.suppliers.map((supplier) => {
      const first = getItemsForSupplier(store, supplier.id)[0];
      return {
        id: supplier.id,
        restaurantName: supplier.supplierName,
        foodType: first?.itemName || 'Mixed Food',
        quantity: first?.quantityKg || 0,
        pickupDeadline: first?.expiryTime || '4 hours',
        location: supplier.pickupLocation,
        distanceKm: Number((Math.random() * 5 + 1).toFixed(1)),
        status: supplier.status === 'Pickup Completed' ? 'Pickup Accepted' : 'Available'
      };
    });

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch surplus list', error: error.message });
  }
});

app.post('/upload-surplus', async (req, res) => {
  try {
    const { restaurantName, foodType, quantity, pickupDeadline, location } = req.body;

    if (!restaurantName || !foodType || !quantity || !pickupDeadline || !location) {
      return res.status(400).json({ message: 'restaurantName, foodType, quantity, pickupDeadline and location are required' });
    }

    const store = await readStore();
    const supplier = {
      id: createId('sup'),
      hotelId: 'hotel-1',
      supplierName: restaurantName,
      contact: 'N/A',
      pickupLocation: location,
      status: 'Available',
      createdAt: new Date().toISOString()
    };

    const item = {
      id: createId('item'),
      supplierId: supplier.id,
      itemName: foodType,
      category: foodType,
      quantity: `${quantity} kg`,
      quantityKg: parseQuantityKg(quantity),
      expiryTime: pickupDeadline
    };

    store.suppliers.unshift(supplier);
    store.foodItems.unshift(item);
    addActivity(store, 'hotel', 'Legacy upload-surplus used', { supplierId: supplier.id });
    await writeStore(store);

    return res.status(201).json({ message: 'Nearby NGOs have been notified.', entry: withSupplierDetails(store, supplier) });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to upload surplus food', error: error.message });
  }
});

app.post('/accept-pickup', async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ message: 'Listing id is required' });
    }

    const store = await readStore();
    const supplier = store.suppliers.find((entry) => entry.id === id);

    if (!supplier) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const pickup = {
      id: createId('pick'),
      ngoId: 'ngo-2',
      supplierId: id,
      status: 'Completed',
      pickupTime: new Date().toISOString(),
      requestedAt: new Date().toISOString(),
      collectedKg: getItemsForSupplier(store, id).reduce((sum, item) => sum + (item.quantityKg || 0), 0)
    };

    store.pickups.unshift(pickup);
    supplier.status = 'Pickup Completed';
    addActivity(store, 'ngo', 'Legacy accept-pickup used', { pickupId: pickup.id, supplierId: id });
    await writeStore(store);

    return res.json({ message: 'Pickup accepted successfully', entry: pickup });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to accept pickup', error: error.message });
  }
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

ensureStoreInitialized().then(() => {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to initialize MongoDB store:', error.message);
  process.exit(1);
});
