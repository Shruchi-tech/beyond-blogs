const mong = require('mongoose');

mong.connect('mongodb://localhost:27017/beyondblogs')
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.log('MongoDB connection error:', err));
