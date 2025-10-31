require('dotenv').config();

const express = require('express');

const fs = require('fs');
const cors = require('cors');
const path = require('path');


const app = express();
app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, 'data', 'posts.json');

// Helper: Read posts safely
function readPosts() {
  try {
    const data = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading posts.json:', err);
    return [];
  }
}

// Helper: Write posts safely
function writePosts(posts) {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(posts, null, 2));
  } catch (err) {
    console.error('Error writing posts.json:', err);
  }
}

// ✅ POST /api/posts - Create a new post
app.post('/api/posts', (req, res) => {
  const { content, author, tags } = req.body;

  // Validation
  if (!content || content.length < 1 || content.length > 280) {
    return res.status(400).json({ error: 'Content must be 1–280 characters.' });
  }
  if (!author) {
    return res.status(400).json({ error: 'Author is required.' });
  }

  let processedTags = [];
  if (Array.isArray(tags)) {
    processedTags = tags.slice(0, 5); // Limit to 5
  }

  const newPost = {
    postId: Date.now().toString(),
    content,
    author,
    tags: processedTags,
    likes: 0,
    status: 'published',
    createdAt: new Date().toISOString()
  };

  const posts = readPosts();
  posts.unshift(newPost); // Add new post to top
  writePosts(posts);

  res.status(201).json(newPost);
});
 
//  GET /api/posts - Fetch all posts
app.get('/api/posts', (req, res) => {
  try {
    const posts = readPosts();
    if (!Array.isArray(posts)) {
      return res.status(500).json({ error: 'Data format error in posts.json' });
    }

    // Sort most recent first
    const sorted = posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read posts data.' });
  }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


