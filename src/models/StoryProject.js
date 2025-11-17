const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Page = require('./Page');

const StoryProject = sequelize.define('StoryProject', {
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
    isPublic: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    shareId: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true,
    },
});

// Define relationships
User.hasMany(StoryProject, { foreignKey: 'ownerId' });
StoryProject.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });

StoryProject.hasMany(Page, { as: 'pages', onDelete: 'CASCADE' }); // CASCADE means if a project is deleted, its pages are also deleted.
Page.belongsTo(StoryProject);

module.exports = StoryProject;
