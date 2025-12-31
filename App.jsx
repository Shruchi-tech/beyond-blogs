import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ArticleCard from './components/ArticleCard';
import ArticleModal from './components/ArticleModal';
import FilterButtons from './components/FilterButtons';
import CreateArticleForm from './components/CreateArticleForm';
import './App.css';

const API_URL = 'http://localhost:3000/articles';

function App() {
  const [articles, setArticles] = useState([]);
  const [filteredArticles, setFilteredArticles] = useState([]);
  const [currentFilter, setCurrentFilter] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingArticle, setEditingArticle] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  useEffect(() => {
    filterArticles();
  }, [currentFilter, articles]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setArticles(response.data);
    } catch (error) {
      console.error('Failed to fetch articles', error);
      alert('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  const filterArticles = () => {
    let filtered = articles;
    if (currentFilter === 'updated') {
      filtered = articles.filter(article => article.isUpdated);
    } else if (currentFilter === 'original') {
      filtered = articles.filter(article => !article.isUpdated);
    }
    setFilteredArticles(filtered);
  };

  const handleFilterChange = (filter) => {
    setCurrentFilter(filter);
  };

  const handleOpenModal = (article) => {
    setSelectedArticle(article);
  };

  const handleCloseModal = () => {
    setSelectedArticle(null);
  };

  const handleEditArticle = (article) => {
    setEditingArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setArticles(articles.filter(article => article._id !== id));
      alert('Article deleted successfully!');
    } catch (error) {
      console.error('Failed to delete article', error);
      alert('Error deleting article.');
    }
  };

  const handleArticleSaved = () => {
    setEditingArticle(null);
    fetchArticles();
  };

  return (
    <div className="App">
      <header className="header">
        <h1>📚 BeyondChats Blog Articles</h1>
        <p>Explore the latest insights on AI chatbots and technology</p>
      </header>

      <div className="container">
        <CreateArticleForm
          editingArticle={editingArticle}
          onArticleSaved={handleArticleSaved}
          onCancel={() => setEditingArticle(null)}
        />

        <div className="filter-section">
          <FilterButtons
            currentFilter={currentFilter}
            onFilterChange={handleFilterChange}
          />
        </div>

        {loading ? (
          <div className="loading">Loading articles...</div>
        ) : (
          <div className="articles-grid">
            {filteredArticles.map(article => (
              <ArticleCard
                key={article._id}
                article={article}
                onReadMore={handleOpenModal}
                onEdit={handleEditArticle}
                onDelete={handleDeleteArticle}
              />
            ))}
          </div>
        )}

        {selectedArticle && (
          <ArticleModal
            article={selectedArticle}
            onClose={handleCloseModal}
          />
        )}
      </div>
    </div>
  );
}

export default App;