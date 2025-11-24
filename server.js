const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const filePath = path.join(__dirname, 'data', 'movies.json');

// Read movies from file
const readMovies = () => {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

// Write movies to file
const writeMovies = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// GET: List all movies with optional filters
app.get('/api/movies', (req, res) => {
  let movies = readMovies();
  const { director, rating, tag, sort } = req.query;

  if (director) movies = movies.filter(m => m.director.toLowerCase() === director.toLowerCase());
  if (rating) movies = movies.filter(m => m.rating == Number(rating));
  if (tag) movies = movies.filter(m => m.tags && m.tags.includes(tag));

  if (sort) {
    const [field, order] = sort.split(':'); // e.g., rating:asc
    movies.sort((a, b) => {
      if (field === 'date') {
        return order === 'desc' ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date);
      } else {
        return order === 'desc' ? b[field] - a[field] : a[field] - b[field];
      }
    });
  }

  res.json(movies);
});

// POST: Add new movie review
app.post('/api/movies', (req, res) => {
  const apiKey = req.header('x-api-key');
  if (!apiKey || apiKey !== process.env.API_KEY)
    return res.status(401).json({ error: 'Unauthorized' });

  const { movieTitle, director, reviewText, rating, tags } = req.body;
  if (!movieTitle || !director || !reviewText || !rating)
    return res.status(400).json({ error: 'All fields required' });

  const movies = readMovies();
  if (movies.find(m => m.movieTitle === movieTitle && m.userId === apiKey))
    return res.status(409).json({ error: 'Duplicate review' });

  const newReview = {
    id: Date.now().toString(),
    movieTitle,
    director,
    reviewText,
    rating,
    tags: tags || [],
    userId: apiKey,
    date: new Date()
  };

  movies.push(newReview);
  writeMovies(movies);
  res.status(201).json(newReview);
});

// PUT: Update a movie review
app.put('/api/movies/:id', (req, res) => {
  const apiKey = req.header('x-api-key');
  if (!apiKey || apiKey !== process.env.API_KEY)
    return res.status(401).json({ error: 'Unauthorized' });

  const movies = readMovies();
  const review = movies.find(m => m.id === req.params.id);
  if (!review) return res.status(404).json({ error: 'Review not found' });
  if (review.userId !== apiKey) return res.status(403).json({ error: 'Unauthorized' });

  const { reviewText, rating, tags } = req.body;
  if (reviewText) review.reviewText = reviewText;
  if (rating) review.rating = rating;
  if (tags) review.tags = tags;

  writeMovies(movies);
  res.json(review);
});

// DELETE: Remove a movie review
app.delete('/api/movies/:id', (req, res) => {
  const apiKey = req.header('x-api-key');
  if (!apiKey || apiKey !== process.env.API_KEY)
    return res.status(401).json({ error: 'Unauthorized' });

  const movies = readMovies();
  const index = movies.findIndex(m => m.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Review not found' });
  if (movies[index].userId !== apiKey) return res.status(403).json({ error: 'Unauthorized' });

  movies.splice(index, 1);
  writeMovies(movies);
  res.json({ message: 'Review deleted successfully' });
});

// Test server
app.get('/', (req, res) => res.send('Server is running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
