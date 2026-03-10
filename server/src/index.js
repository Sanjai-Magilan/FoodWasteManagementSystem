import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, 'data', 'store.json');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const readStore = async () => {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
};

const writeStore = async (store) => {
  await fs.writeFile(DATA_PATH, JSON.stringify(store, null, 2));
};

app.get('/waste-data', async (_req, res) => {
  try {
    const store = await readStore();
    res.json(store.wasteData);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch waste data', error: error.message });
  }
});

app.get('/surplus-list', async (_req, res) => {
  try {
    const store = await readStore();
    res.json(store.surplusListings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch surplus list', error: error.message });
  }
});

app.post('/upload-surplus', async (req, res) => {
  try {
    const { foodType, quantity, pickupDeadline, location, restaurantName } = req.body;

    if (!foodType || !quantity || !pickupDeadline || !location) {
      return res.status(400).json({ message: 'foodType, quantity, pickupDeadline and location are required' });
    }

    const store = await readStore();
    const newEntry = {
      id: `sup-${Date.now()}`,
      restaurantName: restaurantName?.trim() || 'Demo Restaurant',
      foodType,
      quantity: Number(quantity),
      pickupDeadline,
      location,
      distanceKm: Number((Math.random() * 5 + 1).toFixed(1)),
      status: 'Available'
    };

    store.surplusListings.unshift(newEntry);
    await writeStore(store);

    res.status(201).json({ message: 'Nearby NGOs have been notified.', entry: newEntry });
  } catch (error) {
    res.status(500).json({ message: 'Failed to upload surplus food', error: error.message });
  }
});

app.post('/accept-pickup', async (req, res) => {
  try {
    const { id, ngoName } = req.body;

    if (!id) {
      return res.status(400).json({ message: 'Listing id is required' });
    }

    const store = await readStore();
    const listing = store.surplusListings.find((item) => item.id === id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    listing.status = 'Pickup Accepted';
    if (ngoName) {
      listing.acceptedBy = ngoName;
    }

    await writeStore(store);
    res.json({ message: 'Pickup accepted successfully', entry: listing });
  } catch (error) {
    res.status(500).json({ message: 'Failed to accept pickup', error: error.message });
  }
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
