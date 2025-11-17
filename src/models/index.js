const sequelize = require('../config/database');
const User = require('./User');
const StoryProject = require('./StoryProject');
const Page = require('./Page');
const StoryVersion = require('./StoryVersion');
const VersionPage = require('./VersionPage');

const models = {
    User,
    StoryProject,
    Page,
    StoryVersion,
    VersionPage,
};

// This is where you could define more complex relationships if needed in the future
// e.g., User.hasMany(Post); Post.belongsTo(User);

module.exports = { sequelize, ...models };
