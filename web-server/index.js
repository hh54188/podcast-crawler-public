const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const pageRouter = require('./router/page');
const statsRouter = require('./router/stats');
const topicRouter = require('./router/topic');
const healthRouter = require('./router/health');
const toolRouter = require('./router/tool');

const app = express();
const port = 80;

// CORS allow all:
// app.use(cors({
//     methods: ['GET', 'POST'],
//     origin: '*',
//     credentials: true,
// }));

app.use(cors({
    methods: ['GET', 'POST'],
    origin: [/pcspy\.net$/],
    credentials: true,
}));
app.use(helmet());
app.use(express.json());
app.set('trust proxy', true);
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1/page', pageRouter);
app.use('/api/v1/stats', statsRouter);
app.use('/api/v1/topic', topicRouter);
app.use('/api/v1/health', healthRouter);
app.use('/api/v1/tool', toolRouter);

app.use('/*', async (req, res) => {
    return res.sendStatus(404);
});
app.use(function (err, req, res, next) {
    console.error(err);
    res.sendStatus(500);
});

async function runServer() {
    app.listen(port, () => {
        console.log(`Web server listening on port ${port}`)
    });
}

module.exports = {
    runServer,
}
