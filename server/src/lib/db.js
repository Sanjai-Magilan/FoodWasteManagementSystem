// Demo data store for frontend use
export const demoStore = {
  users: [],
  suppliers: [
    {
      id: "sup-101",
      hotelId: "hotel-1",
      supplierName: "Green Leaf Bistro",
      contact: "9876543210",
      pickupLocation: "MG Road, Bengaluru",
      status: "Available",
      createdAt: "2026-03-08T10:00:00.000Z",
    },
  ],
  foodItems: [
    {
      id: "item-201",
      supplierId: "sup-101",
      itemName: "Rice",
      category: "Grains",
      quantity: "5 kg",
      quantityKg: 5,
      expiryTime: "4 hours",
    },
  ],
  pickups: [],
  reports: [],
  systemActivity: [],
  wasteData: {
    todayWasteKg: 128,
    weeklyWasteKg: 774,
    mostWastedItem: "Rice",
    weeklyTrend: [92, 105, 118, 101, 125, 116, 117],
    categories: {
      Rice: 280,
      Curry: 180,
      Bread: 140,
      Vegetables: 174,
    },
    aiRecommendations: {
      Rice: "180 servings",
      Curry: "160 servings",
      Bread: "150 servings",
    },
  },
};
