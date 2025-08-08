const express = require('express')
const app = express()
const authRoutes = require('./routes/auth')

app.use('/',authRoutes)

const port = process.env.PORT
app.listen(port, () => console.log(`Server Listening on port ${port}`))