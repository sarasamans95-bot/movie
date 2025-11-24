// Simple API key authentication middleware
module.exports = (req, res, next) => {
  const apiKey = req.header('x-api-key');
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Store user info in request for later use
  req.user = { id: apiKey };
  next();
};
