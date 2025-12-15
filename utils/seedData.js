const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const Order = require('../models/Order');

const seedData = async () => {
  try {
    // Clear existing data
    await Product.deleteMany();
    await Supplier.deleteMany();
    await Order.deleteMany();

    console.log('🗑️  Cleared existing inventory data');

    // Create products
    const products = await Product.insertMany([
      {
        sku: 'LAP001',
        name: 'Laptop Pro 15',
        price: 1200,
        stock: 25,
        category: 'electronics',
        description: '15-inch professional laptop',
      },
      {
        sku: 'PHN001',
        name: 'Smartphone X',
        price: 800,
        stock: 50,
        category: 'electronics',
        description: 'Latest smartphone model',
      },
      {
        sku: 'TAB001',
        name: 'Tablet Air',
        price: 600,
        stock: 30,
        category: 'electronics',
        description: 'Lightweight tablet',
      },
      {
        sku: 'DSK001',
        name: 'Office Desk',
        price: 300,
        stock: 15,
        category: 'furniture',
        description: 'Ergonomic office desk',
      },
      {
        sku: 'CHR001',
        name: 'Ergonomic Chair',
        price: 250,
        stock: 20,
        category: 'furniture',
        description: 'Comfortable office chair',
      },
      {
        sku: 'BOK001',
        name: 'JavaScript Book',
        price: 40,
        stock: 100,
        category: 'books',
        description: 'Learn JavaScript programming',
      },
      {
        sku: 'BOK002',
        name: 'Node.js Guide',
        price: 45,
        stock: 80,
        category: 'books',
        description: 'Complete Node.js development guide',
      },
      {
        sku: 'ACC001',
        name: 'Wireless Mouse',
        price: 30,
        stock: 150,
        category: 'accessories',
        description: 'Bluetooth wireless mouse',
      },
    ]);

    console.log('✅ Created 8 products');

    // Create suppliers
    const suppliers = await Supplier.insertMany([
      {
        name: 'Tech Supplies Inc.',
        contact: 'John Smith - 555-0101',
        email: 'john@techsupplies.com',
        phone: '+1-555-0101',
        address: '123 Tech Street, Silicon Valley, CA',
      },
      {
        name: 'Office Furniture Co.',
        contact: 'Maria Garcia - 555-0102',
        email: 'maria@officefurniture.com',
        phone: '+1-555-0102',
        address: '456 Business Ave, Chicago, IL',
      },
      {
        name: 'Book Publishers Ltd.',
        contact: 'David Chen - 555-0103',
        email: 'david@bookpublishers.com',
        phone: '+1-555-0103',
        address: '789 Knowledge Rd, Boston, MA',
      },
      {
        name: 'Electronics Distributors',
        contact: 'Sarah Johnson - 555-0104',
        email: 'sarah@electronicsdist.com',
        phone: '+1-555-0104',
        address: '321 Circuit Blvd, Austin, TX',
      },
      {
        name: 'Accessory World',
        contact: 'Robert Kim - 555-0105',
        email: 'robert@accessoryworld.com',
        phone: '+1-555-0105',
        address: '654 Gadget Lane, Seattle, WA',
      },
    ]);

    console.log('✅ Created 5 suppliers');

    // Create orders
    await Order.insertMany([
      {
        items: [
          {
            productId: products[0]._id,
            quantity: 2,
            price: 1200,
          },
          {
            productId: products[1]._id,
            quantity: 5,
            price: 800,
          },
        ],
        supplierId: suppliers[0]._id,
        status: 'delivered',
        notes: 'Priority shipping requested',
      },
      {
        items: [
          {
            productId: products[3]._id,
            quantity: 3,
            price: 300,
          },
          {
            productId: products[4]._id,
            quantity: 5,
            price: 250,
          },
        ],
        supplierId: suppliers[1]._id,
        status: 'shipped',
        notes: 'For new office setup',
      },
      {
        items: [
          {
            productId: products[5]._id,
            quantity: 20,
            price: 40,
          },
          {
            productId: products[6]._id,
            quantity: 15,
            price: 45,
          },
        ],
        supplierId: suppliers[2]._id,
        status: 'processing',
      },
      {
        items: [
          {
            productId: products[7]._id,
            quantity: 50,
            price: 30,
          },
        ],
        supplierId: suppliers[4]._id,
        status: 'pending',
        notes: 'Bulk order discount applied',
      },
    ]);

    // Update product stock based on orders
    await Product.findByIdAndUpdate(products[0]._id, { $inc: { stock: -2 } });
    await Product.findByIdAndUpdate(products[1]._id, { $inc: { stock: -5 } });
    await Product.findByIdAndUpdate(products[3]._id, { $inc: { stock: -3 } });
    await Product.findByIdAndUpdate(products[4]._id, { $inc: { stock: -5 } });
    await Product.findByIdAndUpdate(products[5]._id, { $inc: { stock: -20 } });
    await Product.findByIdAndUpdate(products[6]._id, { $inc: { stock: -15 } });
    await Product.findByIdAndUpdate(products[7]._id, { $inc: { stock: -50 } });

    console.log('✅ Created 4 orders');
    console.log('✅ Inventory database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding inventory database:', error.message);
    throw error;
  }
};

module.exports = seedData;
