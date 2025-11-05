require('dotenv').config();
const path = require('path');
const { testConnection } = require('../config/database');
const csvService = require('../services/csvService');

async function loadCsvData() {
  try {
    console.log('🔄 Loading CSV data...\n');

    // Test database connection
    await testConnection();

    // Path to CSV file
    const csvPath = path.join(__dirname, '../../data/mining_conditions.csv');
    
    console.log(`📁 Reading CSV file: ${csvPath}\n`);

    // Load and process CSV data
    const result = await csvService.loadCsvData(csvPath);

    console.log('═══════════════════════════════════════');
    console.log('✅ CSV data loading completed!');
    console.log('═══════════════════════════════════════');
    console.log(`\n📊 Summary:`);
    console.log(`   Total rows: ${result.total}`);
    console.log(`   Successfully saved: ${result.saved}`);
    console.log(`   Failed: ${result.failed}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ CSV loading failed:', error.message);
    console.log('\n💡 Make sure the CSV file exists at: server/data/mining_conditions.csv');
    process.exit(1);
  }
}

loadCsvData();

