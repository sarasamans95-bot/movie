const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'data', 'movies.json');

const readMovies = () => {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writeMovies = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

module.exports = { readMovies, writeMovies };
