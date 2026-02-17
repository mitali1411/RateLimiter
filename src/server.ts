const express = require('express');
require('dotenv').config();

const app = express();
const PORT = 8000;

app.use('/', require('./routes/dataRoutes'))

app.listen(PORT, () => {
    console.log(`Server is running at ${PORT}`)
})