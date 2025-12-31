import React from 'react';

const ArticleCard = ({ article, onReadMore, onEdit, onDelete }) => {
  const getExcerpt = () => {
    if (article.excerpt) return article.excerpt;
    return article.content.length > 120 
      ? article.content.slice(0, 120) + '...'
      : article.content;
  };

  return (
    <div className="article-card">
      <div className="article-image">
        <img 
          src={article.image || 'https://via.placeholder.com/350x200?text=Article+Image'} 
          alt={article.title}
        />
      </div>
      <div className="article-content">
        <span className={`article-badge ${article.isUpdated ? 'updated' : ''}`}>
          {article.isUpdated ? '✨ Updated' : '📝 Original'}
        </span>
        <h2 className="article-title">{article.title}</h2>
        <p className="article-excerpt">{getExcerpt()}</p>
        
        <div className="article-footer">
          <div className="article-tags">
            {article.tags && article.tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
          <div className="article-actions">
            <button 
              className="read-more-btn" 
              onClick={() => onReadMore(article)}
            >
              Read More →
            </button>
            <button 
              className="edit-btn" 
              onClick={() => onEdit(article)}
            >
              ✏️ Edit
            </button>
            <button 
              className="delete-btn" 
              onClick={() => onDelete(article._id)}
            >
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleCard;