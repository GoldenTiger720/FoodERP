// Mock data for Natural Food Store ERP System

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  category: string;
  paymentTerms: string;
  rating: number;
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  category: string;
  supplier: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  minimumStock: number;
  optimalStock: number;
  unit: string;
  weight?: number;
  organic: boolean;
  vegan: boolean;
  glutenFree: boolean;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  manager: string;
}

export interface StockLevel {
  productId: string;
  branchId: string;
  currentStock: number;
  lastUpdated: string;
}

export interface Sale {
  id: string;
  date: string;
  branchId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

// Mock branches
export const branches: Branch[] = [
  { id: "br1", name: "Downtown Store", location: "123 Main St", manager: "Maria Garcia" },
  { id: "br2", name: "Westside Market", location: "456 Oak Ave", manager: "John Smith" },
  { id: "br3", name: "Northgate Branch", location: "789 Pine Rd", manager: "Sarah Johnson" }
];

// Generate 80 suppliers
export const suppliers: Supplier[] = Array.from({ length: 80 }, (_, i) => {
  const categories = ["Organic Produce", "Dairy & Alternatives", "Grains & Cereals", "Nuts & Seeds", 
                     "Supplements", "Herbal Teas", "Spices", "Natural Snacks", "Superfoods", "Beverages"];
  const companies = ["Green Valley", "Nature's Best", "Organic Farm", "Pure Earth", "EcoLife", 
                    "Natural Choice", "Harvest Moon", "Fresh Fields", "Wholesome Foods", "Earth's Bounty"];
  
  const category = categories[i % categories.length];
  const company = companies[i % companies.length];
  
  return {
    id: `sup${i + 1}`,
    name: `${company} ${category.split(' ')[0]} ${i + 1}`,
    contact: `Contact Person ${i + 1}`,
    email: `contact${i + 1}@${company.toLowerCase().replace(' ', '')}.com`,
    phone: `+1-555-${String(i + 1000).padStart(4, '0')}`,
    category,
    paymentTerms: ["Net 30", "Net 45", "COD", "Net 15"][i % 4],
    rating: 3 + Math.random() * 2 // 3-5 rating
  };
});

// Generate 4,000 natural food products
export const products: Product[] = Array.from({ length: 4000 }, (_, i) => {
  const categories = [
    "Fresh Produce", "Dairy & Alternatives", "Grains & Cereals", "Nuts & Seeds", 
    "Supplements & Vitamins", "Herbal Teas & Beverages", "Spices & Seasonings", 
    "Natural Snacks", "Superfoods", "Plant-Based Proteins", "Natural Sweeteners",
    "Essential Oils", "Natural Beauty", "Gluten-Free Products", "Raw Foods"
  ];
  
  const productNames = [
    "Organic Almonds", "Raw Cashews", "Quinoa Grain", "Chia Seeds", "Spirulina Powder",
    "Coconut Oil", "Himalayan Salt", "Turmeric Root", "Goji Berries", "Cacao Powder",
    "Almond Milk", "Oat Flour", "Hemp Hearts", "Flax Seeds", "Maca Powder",
    "Coconut Flour", "Arrowroot Powder", "Nutritional Yeast", "Kelp Noodles", "Kombucha",
    "Green Tea", "Chamomile Tea", "Echinacea Tincture", "Probiotics", "Vitamin D3",
    "Omega-3 Fish Oil", "Magnesium Supplement", "Zinc Tablets", "B-Complex", "Iron Pills"
  ];
  
  const units = ["kg", "g", "L", "ml", "pieces", "bottles", "packets", "boxes"];
  
  const category = categories[i % categories.length];
  const baseName = productNames[i % productNames.length];
  const costPrice = 5 + Math.random() * 45;
  const margin = 1.3 + Math.random() * 0.7; // 30-100% margin
  
  return {
    id: `prod${i + 1}`,
    barcode: `${7800000000000 + i}`,
    name: `${baseName} ${Math.floor(i / productNames.length) + 1}`,
    category,
    supplier: suppliers[i % suppliers.length].id,
    costPrice: Math.round(costPrice * 100) / 100,
    sellingPrice: Math.round(costPrice * margin * 100) / 100,
    currentStock: Math.floor(Math.random() * 100),
    minimumStock: 5 + Math.floor(Math.random() * 15),
    optimalStock: 25 + Math.floor(Math.random() * 75),
    unit: units[i % units.length],
    weight: Math.random() > 0.5 ? Math.round((Math.random() * 2 + 0.1) * 100) / 100 : undefined,
    organic: Math.random() > 0.4,
    vegan: Math.random() > 0.3,
    glutenFree: Math.random() > 0.6
  };
});

// Generate stock levels for all products across all branches
export const stockLevels: StockLevel[] = products.flatMap(product => 
  branches.map(branch => ({
    productId: product.id,
    branchId: branch.id,
    currentStock: Math.floor(Math.random() * 100),
    lastUpdated: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
  }))
);

// Generate sales data for the last 90 days
export const sales: Sale[] = Array.from({ length: 15000 }, (_, i) => {
  const product = products[Math.floor(Math.random() * products.length)];
  const branch = branches[Math.floor(Math.random() * branches.length)];
  const daysAgo = Math.floor(Math.random() * 90);
  
  return {
    id: `sale${i + 1}`,
    date: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
    branchId: branch.id,
    productId: product.id,
    quantity: 1 + Math.floor(Math.random() * 5),
    unitPrice: product.sellingPrice,
    total: 0 // Will be calculated
  };
}).map(sale => ({
  ...sale,
  total: Math.round(sale.quantity * sale.unitPrice * 100) / 100
}));

// Analytics helper functions
export const getKPIMetrics = () => {
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => p.currentStock < p.minimumStock).length;
  const totalSuppliers = suppliers.length;
  
  return {
    totalRevenue: Math.round(totalRevenue),
    totalProducts,
    lowStockProducts,
    totalSuppliers,
    averageTicket: Math.round((totalRevenue / sales.length) * 100) / 100,
    profitMargin: 35.2 // Mock profit margin
  };
};

export const getSalesByPeriod = (days: number = 30) => {
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return sales.filter(sale => new Date(sale.date) >= cutoffDate);
};

export const getTopProducts = (limit: number = 10) => {
  const productSales = new Map<string, { product: Product; totalSales: number; quantity: number }>();
  
  sales.forEach(sale => {
    const product = products.find(p => p.id === sale.productId);
    if (product) {
      const current = productSales.get(sale.productId) || { product, totalSales: 0, quantity: 0 };
      current.totalSales += sale.total;
      current.quantity += sale.quantity;
      productSales.set(sale.productId, current);
    }
  });
  
  return Array.from(productSales.values())
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, limit);
};

export const getBranchPerformance = () => {
  return branches.map(branch => {
    const branchSales = sales.filter(sale => sale.branchId === branch.id);
    const totalRevenue = branchSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalOrders = branchSales.length;
    
    return {
      branch,
      totalRevenue: Math.round(totalRevenue),
      totalOrders,
      averageTicket: totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0
    };
  });
};