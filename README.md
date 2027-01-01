# BlogSpace

BlogSpace is a full-stack blogging app built with React, Vite, Express, and MongoDB. Users can publish and edit posts, explore tags and author profiles, discuss posts with threaded comments, and upload featured images to Cloudinary.

## Features

- Sign up and log in with JWT authentication
- Create, edit, and delete blog posts
- Write formatted post content with the TipTap editor
- Browse posts by tag and view author profiles
- Add, like, dislike, and delete comments, including replies
- Upload featured images to Cloudinary (up to 5 MB per image)
- Responsive interface styled with Tailwind CSS

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A MongoDB connection string
- A Cloudinary account for image uploads

## Setup

Clone the repository and install dependencies in both app folders:

```bash
git clone https://github.com/AmitSingh511/blogspace.git
cd blogspace
npm install --prefix server
npm install --prefix client
```

Create `server/.env` with the following values:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Keep real credentials in local `.env` files. Do not commit them.

## Run locally

Start the API in one terminal:

```bash
cd server
npm run dev
```

Start the client in another terminal:

```bash
cd client
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The API health endpoint is `http://localhost:5000/`.

## Available scripts

Client (`client/`):

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `client/dist` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

Server (`server/`):

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with nodemon |
| `npm start` | Start the API with Node.js |

## API overview

All API paths are relative to the server origin (default `http://localhost:5000`). Routes that change user data require a JWT bearer token.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Register an account |
| `POST` | `/api/auth/login` | Log in and receive a token |
| `GET` | `/api/posts` | List posts; optional `?tag=...` filter |
| `GET` | `/api/posts/:id` | Get a post |
| `POST` | `/api/posts` | Create a post (authenticated) |
| `PUT` | `/api/posts/:id` | Update a post (authenticated, author only) |
| `DELETE` | `/api/posts/:id` | Delete a post (authenticated, author only) |
| `GET` | `/api/posts/author/:authorId` | List an author's posts |
| `GET` | `/api/posts/:postId/comments` | List post comments |
| `POST` | `/api/posts/:postId/comments` | Add a comment or reply (authenticated) |
| `POST` | `/api/uploads` | Upload an image (authenticated, multipart field `image`) |
| `GET` | `/api/users/:userId` | Get a user profile |

## Troubleshooting

- If posts or login fail, confirm the API is running and `VITE_API_URL` matches its origin.
- If the API exits during startup, check that `MONGO_URI` is valid and MongoDB is reachable.
- If image uploads fail, check the Cloudinary credentials and keep the image under 5 MB.
- Restart the Vite server after changing `client/.env` so it reloads the environment variables.
