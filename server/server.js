/**
 * Server Entry Point
 * Initializes database and starts Express server
 */
require('dotenv').config({ override: true });
const app = require('./app');
const { initializeDB } = require('./config/database');

const PORT = process.env.PORT || 5000;

/**
 * Start server
 */
async function startServer() {
  try {
    // Initialize database
    console.log('🔄 Initializing database...');
    await initializeDB();

    // Start server
    app.listen(PORT, () => {
      console.log(`✓ Server running at http://localhost:${PORT}`);
      console.log(`✓ Frontend: http://localhost:${PORT}`);
      console.log(`✓ API Health: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
