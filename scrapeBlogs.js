const axios = require('axios');
const cheerio = require('cheerio');
const mongoose = require('mongoose');
const Article = require('./models/article');

const URL = 'https://beyondchats.com/blogs/';

async function scrapeBlogs() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/beyondblogs');
    console.log('✅ MongoDB connected for scraping');

    // Fetch blog listing page
    const { data } = await axios.get(URL);
    const $ = cheerio.load(data);

    let articles = [];

    // Collect article titles, links, and snippet
    $('article h2 a').each((i, element) => {
      const title = $(element).text().trim();
      const link = $(element).attr('href');
      if (title && link) articles.push({ title, link });
    });

    // Take 5 oldest articles
    const oldestFive = articles.reverse();

    for (const article of oldestFive) {
      const fullUrl = article.link.startsWith('http') ? article.link : `https://beyondchats.com${article.link}`;
      const articlePage = await axios.get(fullUrl);
      const $$ = cheerio.load(articlePage.data);

      // Get full content
      let content = $$('.entry-content p')
        .map((i, el) => $$(el).text().trim())
        .get()
        .join(' ');
      content = content.replace(/\s+/g, ' ').trim();

      if (!content) {
        console.log('Skipped (no content):', article.title);
        continue;
      }

      // Optional: get image
      const image = $$('.entry-content img').first().attr('src') || '';

      // Optional: get publication date
      const dateText = $$('.post-date').text().trim();
      const date = dateText ? new Date(dateText) : new Date();

      // Skip duplicates
      const exists = await Article.findOne({ title: article.title });
      if (exists) {
        console.log('Skipped (already exists):', article.title);
        continue;
      }

      // Save to DB
      const newArticle = new Article({
        title: article.title,
        author: 'BeyondChats',
        content,
        image,
        date
      });

      await newArticle.save();
      console.log('Saved:', article.title);
    }

    console.log('✅ Scraping & saving completed');
    mongoose.connection.close();

  } catch (error) {
    console.error('❌ Scraping error:', error.message);
    mongoose.connection.close();
  }
}

scrapeBlogs();
