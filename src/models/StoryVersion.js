const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const StoryProject = require('./StoryProject');
const VersionPage = require('./VersionPage');

const StoryVersion = sequelize.define('StoryVersion', {
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    authorName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    coverImageFilename: {
        type: DataTypes.STRING,
        allowNull: true,
    },
});

// Define relationships
StoryProject.hasMany(StoryVersion, { onDelete: 'CASCADE' });
StoryVersion.belongsTo(StoryProject);

StoryVersion.hasMany(VersionPage, { as: 'pages', onDelete: 'CASCADE' });
VersionPage.belongsTo(StoryVersion);

module.exports = StoryVersion;
