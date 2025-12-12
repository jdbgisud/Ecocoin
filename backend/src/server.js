const express = require('express');
const cors = require('cors');
const path = require('path');
const { port } = require('./config');

const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const exchangeRoutes = require('./routes/exchange');
const statsRoutes = require('./routes/stats');



const app = express();

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5500',
    'http://localhost'
  ],
  credentials: false
}));

app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/exchange', exchangeRoutes);
app.use('/api/stats', statsRoutes);
app.use("/api/auth", require("./routes/auth"));




app.get('/', (req, res) => {
  res.send('Ecocoin backend works');
});

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
