const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Page = sequelize.define('Page', {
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

module.exports = Page;
