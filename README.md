# User REST API with PostgreSQL (Saiket Task 5)

Task 4's Express API, now storing users in a PostgreSQL database hosted on Neon. Users survive server restarts.

## Tech Stack
- Node.js and Express
- PostgreSQL (Neon) with the `pg` driver
- `dotenv` for environment variables

## Setup
1. Clone the repository and open the folder.
2. Install dependencies: `npm install`
3. Create a `.env` file (see `.env.example`) and set `DATABASE_URL` to your Neon connection string.
4. Start the server: `node server.js`
   The `users` table is created automatically on first start.
5. The API runs at `http://localhost:3000`.

## Endpoints
| Method | URL          | Description    | Success Status |
|--------|--------------|----------------|----------------|
| GET    | `/`          | API status     | 200            |
| POST   | `/users`     | Create a user  | 201            |
| GET    | `/users`     | Get all users  | 200            |
| GET    | `/users/:id` | Get one user   | 200            |
| PUT    | `/users/:id` | Update a user  | 200            |
| DELETE | `/users/:id` | Delete a user  | 200            |

## Database Schema
```sql
CREATE TABLE users (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  age   INTEGER NOT NULL
);
```

## Error Responses
- **400**: invalid data (name, email or age)
- **404**: user not found
- **409**: email already exists
- **500**: unexpected server error (This field was handled by the code, not triggered in testing)

## Security
- All SQL uses parameterized queries ($1, $2, ...) to prevent SQL injection.
- The database URL lives in `.env`, which is excluded from git.

## Testing
Tested with the REST Client extension in VS Code (`requests.http`). Screenshots are in the `screenshots` folder.

## Author
Aondowase Zachariah Ushahemba