const mong = require('mongoose');

const articleSchema = new mong.Schema({
  title: { type: String, required: true },
  author: { type: String },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  isUpdated: { type: Boolean, default: false },
  tags: { type: [String], default: [] } // NEW
});


module.exports = mong.model('Article', articleSchema);
