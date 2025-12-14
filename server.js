require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/database');
const seedLibraryData = require('./utils/seedLibraryData');  // Changed variable name
const errorHandler = require('./middleware/errorHandler');

// Route imports - CHANGED TO LIBRARY ROUTES
const bookRoutes = require('./routes/bookRoutes');      // Changed from roomRoutes
const memberRoutes = require('./routes/memberRoutes');  // Changed from guestRoutes
const loanRoutes = require('./routes/loanRoutes');      // Changed from bookingRoutes

const app = express();

// ============================
// DATABASE CONNECTION
// ============================
connectDB().then(() => {
  console.log('🗄️  Database ready for operations');
}).catch(err => {
  console.error('❌ Failed to connect to database:', err);
  process.exit(1);
});

// ============================
// MIDDLEWARE
// ============================

// CORS
app.use(cors({
  origin: (process.env.CORS_ORIGIN || '*').split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Request Logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ============================
// SEED DATABASE (OPTIONAL) - CHANGED TO LIBRARY SEED
// ============================
if (process.env.SEED_LIBRARY === 'true') {  // Changed variable
  console.log('🌱 Seeding library database...');
  seedLibraryData().catch(err => console.error('❌ Library seeding failed:', err));
}

// ============================
// ROOT ROUTE - UPDATED MESSAGE
// ============================
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Library Management API',
    version: '1.0.0',
    documentation: 'Visit /api/health to verify API status',
  });
});

// ============================
// SERVER HEALTH CHECK - UPDATED MESSAGE
// ============================
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    status: 'operational',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    database: {
      status: 'connected',
      host: process.env.MONGO_URI?.split('@')[1]?.split('/')[0] || 'unknown',
    },
  });
});

// ============================
// API HEALTH CHECK - UPDATED ENDPOINTS LIST
// ============================
app.get('/api/health', (req, res) => {
  const PORT = process.env.PORT || 5000;

  res.status(200).json({
    success: true,
    message: 'Library Management API is healthy',
    status: 'operational',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    baseURL: `http://localhost:${PORT}/api`,
    endpoints: {
      books: {
        list: 'GET /api/books',
        create: 'POST /api/books',
        get: 'GET /api/books/:id',
        update: 'PUT /api/books/:id',
        delete: 'DELETE /api/books/:id',
      },
      members: {
        list: 'GET /api/members',
        create: 'POST /api/members',
        get: 'GET /api/members/:id',
        update: 'PUT /api/members/:id',
        delete: 'DELETE /api/members/:id',
      },
      loans: {
        list: 'GET /api/loans',
        create: 'POST /api/loans',
        get: 'GET /api/loans/:id',
        update: 'PUT /api/loans/:id',
        delete: 'DELETE /api/loans/:id',
      },
    },
  });
});

// ============================
// API ROUTES - CHANGED TO LIBRARY ROUTES
// ============================
app.use('/api/books', bookRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/loans', loanRoutes);

// ============================
// 404 HANDLER - UPDATED AVAILABLE ROUTES
// ============================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.path} not found`,
    availableRoutes: {
      health: 'GET /health',
      apiHealth: 'GET /api/health',
      documentation: 'GET /',
      books: {
        list: 'GET /api/books',
        create: 'POST /api/books',
        get: 'GET /api/books/:id',
        update: 'PUT /api/books/:id',
        delete: 'DELETE /api/books/:id',
      },
      members: {
        list: 'GET /api/members',
        create: 'POST /api/members',
        get: 'GET /api/members/:id',
        update: 'PUT /api/members/:id',
        delete: 'DELETE /api/members/:id',
      },
      loans: {
        list: 'GET /api/loans',
        create: 'POST /api/loans',
        get: 'GET /api/loans/:id',
        update: 'PUT /api/loans/:id',
        delete: 'DELETE /api/loans/:id',
      },
    },
  });
});

// ============================
// ERROR HANDLER (MUST BE LAST)
// ============================
app.use(errorHandler);

// ============================
// SERVER START - UPDATED CONSOLE MESSAGES
// ============================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🚀 Library Management Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 CORS Origin: ${process.env.CORS_ORIGIN || 'All origins'}`);
  console.log(`📚 Database ready for library operations`);
  console.log(`${'='.repeat(50)}\n`);
  console.log(`📍 Available URLs:`);
  console.log(`   🏠 Home: http://localhost:${PORT}/`);
  console.log(`   ❤️ Health: http://localhost:${PORT}/health`);
  console.log(`   🏥 API Health: http://localhost:${PORT}/api/health`);
  console.log(`📚 API Base URL: http://localhost:${PORT}/api`);
  console.log(`📖 Library endpoints:`);
  console.log(`   • Books:    http://localhost:${PORT}/api/books`);
  console.log(`   • Members:  http://localhost:${PORT}/api/members`);
  console.log(`   • Loans:    http://localhost:${PORT}/api/loans`);
  console.log(`✨ Library API is ready for testing!`);
  console.log(`${'='.repeat(50)}\n`);
});

// ============================
// PROCESS HANDLERS
// ============================
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('📢 SIGTERM signal received: closing HTTP server');
  process.exit(0);
});
