import React from 'react';

const ArticleModal = ({ article, onClose }) => {
  if (!article) return null;

  return (
    <div className="modal active" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <button className="close-btn" onClick={onClose}>&times;</button>
          <h2>{article.title}</h2>
          <p>By {article.author || 'Unknown Author'}</p>
          <p>{new Date(article.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="modal-body">
          {article.tags && article.tags.length > 0 && (
            <div className="article-tags">
              {article.tags.map((tag, index) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>
          )}
          <div className="article-content-full">
            {article.content}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleModal;