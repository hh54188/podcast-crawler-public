const express = require('express');
const app = express();
const port = 80;

app.get('/', (req, res) => {
    // Error: [object Object]
    throw new Error({
        message: 'This is a test error',
        code: 500
    });
});

app.listen(port, () => {
    console.log(`Web server listening on port ${port}`)
});

