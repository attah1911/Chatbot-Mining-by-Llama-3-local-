const fs = require('fs');
const csv = require('csv-parser');
const { MiningCondition } = require('../models');

class CsvService {
  async loadCsvData(filePath) {
    return new Promise((resolve, reject) => {
      const results = [];
      
      if (!fs.existsSync(filePath)) {
        reject(new Error(`CSV file not found: ${filePath}`));
        return;
      }

      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
          results.push(data);
        })
        .on('end', async () => {
          try {
            const processed = await this.processCsvData(results);
            resolve(processed);
          } catch (error) {
            reject(error);
          }
        })
        .on('error', (error) => {
          reject(error);
        });
    });
  }

  async processCsvData(data) {
    const saved = [];
    
    for (const row of data) {
      try {
        if (!row.location || row.location.trim() === '') {
          console.log('Skipping empty row');
          continue;
        }

        const condition = await MiningCondition.create({
          location: row.location || row.Location,
          equipment_status: row.equipment_status || row['Equipment Status'],
          weather_condition: row.weather_condition || row['Weather Condition'],
          production_rate: parseFloat(row.production_rate || row['Production Rate']) || 0,
          safety_incidents: parseInt(row.safety_incidents || row['Safety Incidents']) || 0,
          recommendations: row.recommendations || row.Recommendations,
          date_recorded: row.date_recorded || row['Date Recorded'] || new Date()
        });
        saved.push(condition);
      } catch (error) {
        console.error('Error saving row:', error.message);
      }
    }

    return {
      total: data.length,
      saved: saved.length,
      failed: data.length - saved.length
    };
  }

  async getRecentConditions(limit = 10) {
    try {
      const conditions = await MiningCondition.findAll({
        order: [['date_recorded', 'DESC']],
        limit: limit
      });
      return conditions;
    } catch (error) {
      console.error('Error fetching conditions:', error.message);
      return [];
    }
  }

  async getConditionsByLocation(location) {
    try {
      const conditions = await MiningCondition.findAll({
        where: { location },
        order: [['date_recorded', 'DESC']],
        limit: 20
      });
      return conditions;
    } catch (error) {
      console.error('Error fetching conditions by location:', error.message);
      return [];
    }
  }

  async getSummaryStats() {
    try {
      const { Sequelize } = require('sequelize');
      const stats = await MiningCondition.findAll({
        attributes: [
          'location',
          [Sequelize.fn('AVG', Sequelize.col('production_rate')), 'avg_production'],
          [Sequelize.fn('SUM', Sequelize.col('safety_incidents')), 'total_incidents'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'record_count']
        ],
        group: ['location']
      });
      return stats;
    } catch (error) {
      console.error('Error fetching summary stats:', error.message);
      return [];
    }
  }
}

module.exports = new CsvService();
