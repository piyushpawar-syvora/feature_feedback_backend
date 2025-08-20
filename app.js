const express = require('express');
const app = express();
const routes = require('./routes');
const { sequelize } = require('./models');
const bodyParser = require('body-parser');
require('dotenv').config();

if (!process.env.PORT) {
  console.warn('Warning: PORT env var not set, using default 3000');
  process.env.PORT = '3000';
} 

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/feature-requests', routes);

app.set('view engine', 'ejs');
app.get('/', (req, res) => {
  res.render('index');
});

sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synced successfully with model changes.');
  })
  .catch((error) => {
    console.error('Error syncing database:', error);
  });

sequelize.authenticate()
  .then(() => console.log('Database connection established successfully.'))
  .catch(err => console.error('Unable to connect to DB:', err));

const port = process.env.PORT;
app.listen(port, () => console.log(`Server Listening on port http://localhost:${port}`));
