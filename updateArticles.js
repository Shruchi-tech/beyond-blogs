require('dotenv').config();
const mongoose = require('mongoose');
const Article = require('./models/article');
const SerpApi = require('google-search-results-nodejs');
const axios = require('axios');
const cheerio = require('cheerio');
const OpenAI = require('openai');
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ======= CLIENTS =======
const serpApiClient = new SerpApi.GoogleSearch(process.env.SERP_API_KEY);
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// ======= GOOGLE SEARCH =======
async function searchGoogle(title) {
  return new Promise((resolve) => {
    serpApiClient.json({ q: title, num: 2 }, (result) => {
      const links = result?.organic_results?.map(r => r.link) || [];
      resolve(links.slice(0, 2));
    });
  });
}

// ======= SCRAPE CONTENT =======
async function scrapeContent(url) {
  try {
    const { data } = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    const $ = cheerio.load(data);
    const text = $('article p, p')
      .map((i, el) => $(el).text().trim())
      .get()
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    return text;
  } catch {
    return '';
  }
}

// ======= REWRITE =======
async function rewriteArticle(original, references, urls) {
  if (!original || references.length === 0) return null;

  const prompt = `
Rewrite the article in clear, original language.
Use references only for style and clarity.

Article:
${original.slice(0, 4000)}

References:
${references.join('\n\n')}

Add a "References" section using:
${urls.join('\n')}
`;

  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7
    });

    return res.choices[0].message.content.trim();
  } catch {
    return null;
  }
}

// ======= MAIN =======
async function processArticles() {
  try {
    await mongoose.connect('mongodb://localhost:27017/beyondblogs');
    console.log('✅ MongoDB connected');

    const articles = await Article.find({
     $or: [
       { isUpdated: false },
       { isUpdated: { $exists: false } }
     ]
    });


    for (const article of articles) {
     console.log(`\n➡ Processing: ${article.title}`);

      if (!article.content) {
       console.log('⚠ Empty article content, skipped');
       continue;
      }

     const links = await searchGoogle(article.title);
     if (!links.length) {
       console.log('⚠ No search results, skipped');
       continue;
      }

      const referenceContents = [];
      for (const link of links) {
        const text = await scrapeContent(link);
       if (text) referenceContents.push(text.slice(0, 500));

       await delay(1500); // ⏳ wait between scrapes
      }

      if (!referenceContents.length) {
       console.log('⚠ No reference content, skipped');
        continue;
      }

     const rewritten = await rewriteArticle(
       article.content,
       referenceContents,
        links
     );

      if (!rewritten) {
       console.log('⚠ Rewrite failed, skipped');
        continue;
      }

      await Article.findByIdAndUpdate(
       article._id,
        {
          content: rewritten,
          isUpdated: true
        }
      );

     console.log('✅ Article updated');

      await delay(3000); // ⏳ wait before next article
    }


  } catch (err) {
    console.error('Fatal error:', err.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ MongoDB connection closed');
  }
}

// ======= RUN =======
processArticles();

