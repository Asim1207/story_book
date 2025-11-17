const { StoryProject, Page } = require('../models');
const { Storage } = require('@google-cloud/storage');
const storage = new Storage();

const getDashboardPage = async (req, res) => {
    try {
        const projects = await StoryProject.findAll({
            where: { ownerId: req.user.id },
            order: [['updatedAt', 'DESC']],
        });
        res.render('dashboard', { user: req.user, projects });
    } catch (error) {
        res.status(500).send('Server Error');
    }
};

const getProjectPage = async (req, res) => {
    try {
        const project = await StoryProject.findOne({
            where: { id: req.params.id, ownerId: req.user.id },
            include: [{ model: Page, as: 'pages' }],
            order: [[{ model: Page, as: 'pages' }, 'pageNumber', 'ASC']],
        });

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const signedUrlPromises = [];
        if (project.coverImageFilename) {
            signedUrlPromises.push(
                storage.bucket(process.env.GCS_BUCKET_NAME).file(project.coverImageFilename).getSignedUrl({
                    action: 'read',
                    expires: Date.now() + 15 * 60 * 1000,
                })
            );
        }
        project.pages.forEach(page => {
            signedUrlPromises.push(
                storage.bucket(process.env.GCS_BUCKET_NAME).file(page.imageFilename).getSignedUrl({
                    action: 'read',
                    expires: Date.now() + 15 * 60 * 1000,
                })
            );
        });

        const signedUrlsNested = await Promise.all(signedUrlPromises);
        const signedUrls = signedUrlsNested.flat();

        const projectDataForTemplate = {
            ...project.get({ plain: true }),
            coverImageUrl: project.coverImageFilename ? signedUrls.shift() : null,
            pages: project.pages.map(page => ({
                ...page.get({ plain: true }),
                imageUrl: signedUrls.shift(),
            })),
        };

        res.render('project', { user: req.user, project: projectDataForTemplate });

    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
};

module.exports = { getDashboardPage, getProjectPage };
