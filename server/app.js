const express = require('express');
const cors = require('cors');
const routes = require('./routes/api');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim());

app.disable('x-powered-by');
app.use(cors({ origin: origins, methods: ['GET', 'POST', 'DELETE', 'OPTIONS'] }));
app.use(express.json({ limit: '10kb' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
