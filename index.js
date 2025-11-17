const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const path = require('path');
const { sequelize } = require('./src/models');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Web Routes
const authViewRoutes = require('./src/routes/authViewRoutes');
app.use('/', authViewRoutes);
const projectViewRoutes = require('./src/routes/projectViewRoutes');
app.use('/', projectViewRoutes);

// API Routes
const userRoutes = require('./src/routes/userRoutes');
app.use('/api/users', userRoutes);
const storyRoutes = require('./src/routes/storyRoutes');
app.use('/api/stories', storyRoutes);
const storyProjectRoutes = require('./src/routes/storyProjectRoutes');
app.use('/api/projects', storyProjectRoutes);
const storyShareRoutes = require('./src/routes/storyShareRoutes');
app.use('/api', storyShareRoutes.api);
app.use('/', storyShareRoutes.public);


const startServer = async () => {
    try {
        await sequelize.sync({ alter: true }); // Use alter: true to update tables without dropping them
        console.log('Database synchronized successfully.');

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    } catch (error) {
        console.error('Unable to synchronize the database:', error);
    }
};

startServer();
