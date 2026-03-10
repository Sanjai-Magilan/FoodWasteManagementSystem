// Mongo shell initialization script for Food Waste Management platform
// Run with: mongosh < server/db/migrations/001_init_collections.mongodb.js

use('food_waste_platform');

db.createCollection('storestates');
db.storestates.createIndex({ key: 1 }, { unique: true });

print('MongoDB collections initialized for food_waste_platform');
