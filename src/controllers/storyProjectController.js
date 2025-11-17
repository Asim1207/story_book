const { StoryProject, StoryVersion, Page, VersionPage } = require('../models');
const aiService = require('../services/aiService');
const pdfService = require('../services/pdfService');
const { Storage } = require('@google-cloud/storage');
const storage = new Storage();

const createStoryProject = async (req, res) => {
    const { title, authorName } = req.body;
    try {
        const project = await StoryProject.create({
            title,
            authorName,
            ownerId: req.user.id,
        });
        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const getStoryProjects = async (req, res) => {
    try {
        const projects = await StoryProject.findAll({ where: { ownerId: req.user.id } });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const updateStoryProject = async (req, res) => {
    const { title, authorName, pages, coverImageFilename } = req.body;
    try {
        const project = await StoryProject.findByPk(req.params.id);
        if (!project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Project not found or not authorized.' });
        }

        if (req.user.role === 'Author' || req.user.role === 'Admin') {
            const currentPages = await project.getPages();
            const version = await StoryVersion.create({
                StoryProjectId: project.id,
                title: project.title,
                authorName: project.authorName,
                coverImageFilename: project.coverImageFilename,
            });
            for (const page of currentPages) {
                await VersionPage.create({
                    StoryVersionId: version.id,
                    text: page.text,
                    imageFilename: page.imageFilename,
                    pageNumber: page.pageNumber,
                });
            }
        }

        project.title = title || project.title;
        project.authorName = authorName || project.authorName;
        project.coverImageFilename = coverImageFilename || project.coverImageFilename;
        await project.save();

        if (pages) {
            await Page.destroy({ where: { StoryProjectId: project.id } });
            for (let i = 0; i < pages.length; i++) {
                await Page.create({
                    StoryProjectId: project.id,
                    text: pages[i].text,
                    imageFilename: pages[i].imageFilename,
                    pageNumber: i + 1,
                });
            }
        }
        res.json(project);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const deleteStoryProject = async (req, res) => {
    try {
        const project = await StoryProject.findByPk(req.params.id);
        if (!project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Project not found or not authorized.' });
        }
        await project.destroy(); // This will cascade delete pages and versions
        res.json({ message: 'Project removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const updatePageText = async (req, res) => {
    try {
        const page = await Page.findOne({ where: { id: req.params.pageId, StoryProjectId: req.params.id } });
        const project = await StoryProject.findByPk(req.params.id);
        if (!page || !project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Page not found or not authorized.' });
        }
        page.text = req.body.text;
        await page.save();
        res.json(page);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const regeneratePageImage = async (req, res) => {
    try {
        const page = await Page.findOne({ where: { id: req.params.pageId, StoryProjectId: req.params.id } });
        const project = await StoryProject.findByPk(req.params.id);
        if (!page || !project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Page not found or not authorized.' });
        }
        const newImageFilename = await aiService.generateImageFromText(page.text);
        page.imageFilename = newImageFilename;
        await page.save();
        res.json(page);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const uploadPageImage = async (req, res) => {
    try {
        const page = await Page.findOne({ where: { id: req.params.pageId, StoryProjectId: req.params.id } });
        const project = await StoryProject.findByPk(req.params.id);
        if (!page || !project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Page not found or not authorized.' });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a file.' });
        }
        page.imageFilename = req.file.filename;
        await page.save();
        res.json(page);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const addPage = async (req, res) => {
    try {
        const project = await StoryProject.findByPk(req.params.id);
        if (!project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Project not found or not authorized.' });
        }
        const newPage = await Page.create({
            ...req.body,
            StoryProjectId: project.id,
        });
        res.status(201).json(newPage);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const deletePage = async (req, res) => {
    try {
        const page = await Page.findOne({ where: { id: req.params.pageId, StoryProjectId: req.params.id } });
        const project = await StoryProject.findByPk(req.params.id);
        if (!page || !project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Page not found or not authorized.' });
        }
        await page.destroy();
        res.json({ message: 'Page removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const upscalePageImage = async (req, res) => {
    try {
        const page = await Page.findOne({ where: { id: req.params.pageId, StoryProjectId: req.params.id } });
        const project = await StoryProject.findByPk(req.params.id);
        if (!page || !project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Page not found or not authorized.' });
        }
        const newImageFilename = await aiService.upscaleImage(page.imageFilename);
        page.imageFilename = newImageFilename;
        await page.save();
        res.json(page);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

const exportStoryAsPdf = async (req, res) => {
    try {
        const project = await StoryProject.findByPk(req.params.id, { include: 'pages' });
        if (!project || project.ownerId !== req.user.id) {
            return res.status(404).json({ message: 'Project not found or not authorized.' });
        }
        const pdfFilename = await pdfService.generatePdfFromStory(project);
        const [signedUrl] = await storage.bucket(process.env.GCS_BUCKET_NAME).file(pdfFilename).getSignedUrl({
            action: 'read',
            expires: Date.now() + 15 * 60 * 1000,
        });
        res.json({ downloadUrl: signedUrl });
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

module.exports = { createStoryProject, getStoryProjects, updateStoryProject, deleteStoryProject, updatePageText, regeneratePageImage, uploadPageImage, addPage, deletePage, upscalePageImage, exportStoryAsPdf };
