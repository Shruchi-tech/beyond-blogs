const express = require('express');
const mong = require('mongoose');
const Article = require('./models/article.js'); // import your model
const cors = require('cors');


const app = express();
app.use(cors());
app.use(express.json()); // to parse JSON requests


// Connect to MongoDB
mong.connect('mongodb://localhost:27017/beyondblogs')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));


// Create a new article
app.post('/articles', async (req, res) => {
  try {
    const article = new Article(req.body); // get data from request body
    await article.save();                  // save to MongoDB
    res.status(201).json(article);        // respond with the saved article
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get single article by ID
app.get('/articles/:id', async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.status(200).json(article);
  } catch (err) {
    res.status(400).json({ error: 'Invalid article ID' });
  }
});
// Update article by ID
app.put('/articles/:id', async (req, res) => {
  try {
    const updatedArticle = await Article.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedArticle) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.status(200).json(updatedArticle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Delete article by ID
app.delete('/articles/:id', async (req, res) => {
  try {
    const deletedArticle = await Article.findByIdAndDelete(req.params.id);

    if (!deletedArticle) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.status(200).json({ message: 'Article deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid article ID' });
  }
});

app.get('/articles', async (req, res) => {
  try {
    const articles = await Article.find();
    res.status(200).json(articles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

