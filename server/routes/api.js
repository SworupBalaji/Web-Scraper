const router = require('express').Router();
const c = require('../controllers/scrapeController');
const auth = require('../controllers/authController');
const requireAuth = require('../middleware/requireAuth');
const { requireDb } = require('../middleware/errorHandler');

router.get('/health', c.health);

// Accounts
router.post('/auth/register', requireDb, auth.register);
router.post('/auth/login', requireDb, auth.login);
router.get('/auth/me', requireDb, requireAuth, auth.me);

// Scraping records (login required)
router.post('/scrape', requireDb, requireAuth, c.createScrape);
router.get('/history', requireDb, requireAuth, c.getHistory);
router.get('/history/:id', requireDb, requireAuth, c.getRecord);
router.delete('/history/:id', requireDb, requireAuth, c.deleteRecord);

module.exports = router;
