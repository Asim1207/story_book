const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const VersionPage = sequelize.define('VersionPage', {
    text: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    imageFilename: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    pageNumber: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
});

module.exports = VersionPage;
