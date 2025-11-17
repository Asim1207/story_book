const { Sequelize } = require('sequelize');
const path = require('path');

// Initialize Sequelize with SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', '..', 'database.sqlite'), // Store the database file in the root of the project
  logging: false, // Disable logging for cleaner output
});

module.exports = sequelize;
