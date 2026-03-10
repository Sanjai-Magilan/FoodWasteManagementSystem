import bcrypt from "bcryptjs";
import { demoStore } from "./db.js";

const defaultStore = demoStore;

const cloneDefaultStore = () => JSON.parse(JSON.stringify(defaultStore));

const parseQuantityKg = (quantity) => {
  if (typeof quantity === "number") {
    return quantity;
  }

  const parsed = parseFloat(String(quantity).replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const withDefaultUsers = async (store) => {
  if (Array.isArray(store.users) && store.users.length > 0) {
    return store;
  }

  const now = new Date().toISOString();
  const demoUsers = [
    {
      id: "hotel-1",
      name: "Hotel Paradise",
      email: "hotel@demo.com",
      passwordHash: await bcrypt.hash("hotel123", 10),
      role: "hotel",
      createdAt: now,
    },
    {
      id: "ngo-2",
      name: "Hope Relief NGO",
      email: "ngo@demo.com",
      passwordHash: await bcrypt.hash("ngo123", 10),
      role: "ngo",
      createdAt: now,
    },
    {
      id: "admin-3",
      name: "Platform Admin",
      email: "admin@demo.com",
      passwordHash: await bcrypt.hash("admin123", 10),
      role: "admin",
      createdAt: now,
    },
    {
      id: "hotel-4",
      name: "Sunrise Diner",
      email: "sunrise@demo.com",
      passwordHash: await bcrypt.hash("hotel123", 10),
      role: "hotel",
      createdAt: now,
    },
  ];

  return { ...store, users: demoUsers };
};

const normalizeStore = (store) => store;

const readRawStore = async () => {
  return cloneDefaultStore();
};

export const readStore = async () => {
  const existing = await readRawStore();
  const hydrated = await withDefaultUsers(existing);
  return hydrated;
};

export const writeStore = async (store) => {
  // No-op for frontend-only demo store
  return store;
};

export const ensureStoreInitialized = async () => {
  await readStore();
};

export const getPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

export { parseQuantityKg };
