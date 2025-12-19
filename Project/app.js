const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

// Static Frontend
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const authRoutes = require('./routes/AuthRoute'); // ✅ هنا
app.use('/api/auth', authRoutes);                // ✅ هنا
const bookRoutes = require('./routes/BookRoute');
app.use('/api/books', bookRoutes);

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
