const express = require('express')
const app = express()
const authRoutes = require('./routes/auth')
const { sequelize } = require('./models');
require('dotenv').config(); 
app.use(express.json())

app.use('/',authRoutes)

sequelize.sync({ alter: true });

const port = process.env.PORT
app.listen(port, () => console.log(`Server Listening on port ${port}`))