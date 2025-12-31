import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/articles';

const CreateArticleForm = ({ editingArticle, onArticleSaved, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    content: '',
    tags: '',
    isUpdated: false,
    image: ''
  });

  useEffect(() => {
    if (editingArticle) {
      setFormData({
        title: editingArticle.title || '',
        author: editingArticle.author || '',
        content: editingArticle.content || '',
        tags: editingArticle.tags ? editingArticle.tags.join(', ') : '',
        isUpdated: editingArticle.isUpdated || false,
        image: editingArticle.image || ''
      });
    }
  }, [editingArticle]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const articleData = {
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
      image: formData.image || null
    };

    try {
      if (editingArticle) {
        await axios.put(`${API_URL}/${editingArticle._id}`, articleData);
        alert('Article updated successfully!');
      } else {
        await axios.post(API_URL, articleData);
        alert('Article created successfully!');
      }

      setFormData({
        title: '',
        author: '',
        content: '',
        tags: '',
        isUpdated: false,
        image: ''
      });

      onArticleSaved();
    } catch (error) {
      console.error('Error saving article', error);
      alert('Error saving article.');
    }
  };

  return (
    <div className="create-article-section">
      <h2>{editingArticle ? '✏️ Edit Article' : '➕ Create New Article'}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="author"
          placeholder="Author"
          value={formData.author}
          onChange={handleChange}
        />
        <textarea
          name="content"
          placeholder="Content"
          value={formData.content}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="image"
          placeholder="Image URL"
          value={formData.image}
          onChange={handleChange}
        />
        <input
          type="text"
          name="tags"
          placeholder="Tags (comma separated)"
          value={formData.tags}
          onChange={handleChange}
        />
        <label>
          <input
            type="checkbox"
            name="isUpdated"
            checked={formData.isUpdated}
            onChange={handleChange}
          />
          Mark as Updated
        </label>
        <div className="form-buttons">
          <button type="submit">
            {editingArticle ? 'Update Article' : 'Create Article'}
          </button>
          {editingArticle && (
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CreateArticleForm;