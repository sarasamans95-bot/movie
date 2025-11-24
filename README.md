# Movie Review API

## Local Run
1. Install dependencies: `npm install`
2. Create `.env` file based on `.env.example`
3. Run server: `npm start`
4. API runs at: `http://localhost:3000`

## Endpoints

- **GET /api/movies**: Get all movies with optional filters (`director`, `rating`, `tag`, `sort`)
- **POST /api/movies**: Add a new review (API key required in header `x-api-key`)
- **PUT /api/movies/:id**: Update review (API key required)
- **DELETE /api/movies/:id**: Delete review (API key required)

