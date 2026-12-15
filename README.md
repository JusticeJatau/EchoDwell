# EchoDwell

EchoDwell is a MERN rental marketplace and property-management platform under Echo8V. It connects house seekers with verified property owners, authorized agents and agencies.

## Stack

- React, Vite and Tailwind CSS
- Node.js and Express
- MongoDB with Mongoose and geospatial search
- Paystack for activation and renewal payments
- Backblaze B2 private object storage for property images, with short-lived signed read URLs\n- Cloudinary for verification documents\n- Delivrie for email verification and password recovery\n- Upstash Redis for short-lived public listing and signed URL caching
- Socket.IO for live conversation updates

## Local setup

1. Install Node.js 20+ and MongoDB, or create a MongoDB Atlas database.
2. Run `npm install` from the project root.
3. Copy `backend/.env.example` to `backend/.env` and add your credentials.
4. Copy `frontend/.env.example` to `frontend/.env`.
5. Run `npm run seed:admin` to create the first platform administrator.
6. Run `npm run dev`.
7. Open `http://localhost:5173`.

The API runs at `http://localhost:5000`.

## Important payment behavior

Activation includes the first month. After expiry, organizations receive a 14-day grace period. When that ends, listings are hidden while dashboard access and data remain available. Paystack secrets must only be stored in the backend environment file.

## Scripts

- `npm run dev` — start frontend and backend
- `npm run build` — create the frontend production build
- `npm test` — run backend tests
- `npm run seed:admin` — create or update the platform admin from environment values
\n## External services\n\nSet these values in the backend environment (never in frontend variables):\n\n- `DELIVRIE_API_KEY` and `DELIVRIE_FROM_EMAIL`: use a Delivrie sending key and a sender address on a verified domain.\n- `B2_ENDPOINT`, `B2_REGION`, `B2_KEY_ID`, `B2_APPLICATION_KEY`, and `B2_BUCKET_NAME`: use an S3-compatible Backblaze B2 bucket. Keep the bucket private.\n- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: Upstash REST credentials. Redis is optional at runtime; the API continues without cache when these are absent.\n- `CLOUDINARY_*`: retained for account verification documents only.\n\nProperty images are uploaded by the backend to B2. The database stores object keys, not permanent public links. Property API responses generate signed read URLs that expire after 15 minutes. Public listing responses are cached briefly in Redis and invalidated after listing changes.\n\nNew accounts must verify their email before signing in. Password reset links expire after 30 minutes and can only be used once. Resetting a password revokes existing sessions.\n