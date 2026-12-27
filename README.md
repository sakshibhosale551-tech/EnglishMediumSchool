# English Medium School

The Vite + React frontend is in the repository root. The Express + MongoDB API is in `server/`.

## Frontend development

```sh
npm install
npm run dev
```

The frontend uses `http://localhost:5000/api` by default. For a deployed API, set `VITE_API_URL` in the root `.env` file, including the `/api` suffix. The main public routes are Home, About, Principal's Message, Academics, Facilities, Staff, Gallery, Admissions, and Contact; `/admin` is the protected management interface.
The frontend is a React/TypeScript SPA using React Router, Tailwind CSS, Framer Motion and Lucide icons. Client-side routes are supported by the SPA fallback in `vercel.json`.

## Backend development

```sh
cd server
npm ci
cp .env.example .env
```

Set `MONGODB_URI` to a MongoDB database URI and set `JWT_SECRET` to a random secret of at least 32 characters. Keep `server/.env` out of source control. Then start the API from `server/`:

```sh
npm run dev
```

Or use `npm start` for production mode. From the repository root, `npm run server` starts the API in watch mode. The API listens on `PORT` (default `5000`) and does not listen until MongoDB connects. Check `/api/health` for the health response.

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) in `server/.env` or the process environment, then run `npm --prefix server run admin:create`. The script creates the account or updates the password for an existing account with that email. Passwords are hashed with bcrypt, and the script does not log them. There is no public admin registration or default administrator account.

### Recover an existing admin password

An authorized project owner with access to the backend environment and its MongoDB database can reset an existing administrator password from the project root:

```sh
npm --prefix server run admin:reset-password
```

The command requires an interactive terminal and the backend's existing `MONGODB_URI` configuration. Enter the existing admin email, then enter and confirm a new password (12–200 characters); password input is hidden. It updates only the matching admin's bcrypt password hash, never creates an account, and does not change JWT settings or public authentication routes. If the email does not match an existing admin, no account is changed. After success, sign in at `/admin` with that email and the new password. For a deployed database, run the command only from an authorized secure environment configured for that database; do not paste credentials into chat, source files, or command-line arguments.

## Backend tests

Run all deterministic frontend and backend checks from the project root:

```sh
npm run typecheck
npm run lint
npm test
```

The backend tests use Node's built-in test runner. The HTTP and validation tests run without MongoDB. The full API/MongoDB integration test uses a dedicated test database, refuses a database whose name does not include `test`, creates uniquely named temporary records, and restores school settings / cleans up those records after the run. To enable it, configure a local or isolated database and run:

```sh
cd server
TEST_MONGODB_URI='mongodb://127.0.0.1:27017/english_medium_school_test' npm test
```

Never point `TEST_MONGODB_URI` at production data. The live Cloudinary upload/delete test is explicitly opt-in: set `RUN_CLOUDINARY_LIVE_TESTS=1` along with all Cloudinary credentials only when you intend to create and remove a temporary remote image.

## Managed school images

The backend stores image files in Cloudinary and saves each secure URL and Cloudinary public ID in MongoDB. Set these only in `server/.env` or the backend deployment's secret environment variables:

```dotenv
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

The admin dashboard manages homepage banner images and copy, gallery/facility/teacher images, school settings, classes, facilities, teachers, admission enquiries, announcements and testimonials in MongoDB. Upload, replacement and deletion require an admin JWT; public pages read published records through the `/api/public/*` endpoints. Uploads accept JPEG, PNG, WebP, and AVIF images up to 5 MB. A Cloudinary account is needed for live image operations; API integration tests use an isolated mock storage adapter.

To add the five sample teacher profiles for demonstration, run `npm --prefix server run seed:demo-teachers` in an environment configured with `MONGODB_URI`. This is an explicit, optional operation: it adds only profiles whose names do not already exist, leaves matching records unchanged, and marks inserted profiles as demonstrations. Their public profiles show a notice that they are not verified school staff. Replace sample details and photos with school-approved content before launch.

## Production deployment

`render.yaml` and `server/Dockerfile` prepare the API for Render using its Docker runtime. `vercel.json` configures the SPA build/output and client-side route fallback.

1. Create a MongoDB database in MongoDB Atlas (or another managed MongoDB service), create a database user limited to the application's database, and allow connections from the API host. Use the provider's TLS connection string as `MONGODB_URI`.
2. Deploy the API from this repository to Render using the included `render.yaml`. Set `MONGODB_URI`, `CLIENT_ORIGIN` (the exact deployed frontend origin), and the three Cloudinary values in the Render environment. Render generates `JWT_SECRET`; retain a random secret of at least 32 characters and never place it in frontend variables.
3. Deploy the frontend to Vercel with the repository root as the project root and configure `VITE_API_URL` to the deployed API's `/api` URL for the production build.
4. Create the first admin by running the bootstrap script against the production API's MongoDB using a secured admin environment, or run the documented command in a one-off environment with the production `MONGODB_URI`. Do not enable public registration or put the password in deployment configuration.
5. After deployment, check `https://<api-host>/api/health`, sign in at `https://<frontend-host>/admin`, and replace preview content and photography with school-approved material.

Do not commit any real environment file or credentials. `.env` and `.env.*` are ignored by Git; only `.env.example` is allowed.

Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the backend environment to enable managed uploads. The values are never sent to the frontend. Without them, the admin image endpoints return a clear service-unavailable response; existing externally hosted teacher photo URLs continue to work.

## School-specific content

Before launch, update the school name, vision/mission, contact details, class offering, staff profiles, school policies, announcements and approved testimonials in the admin dashboard. Replace preview stock photography with school-approved photos. Contact details are blank until supplied; no sample phone number or email is published by default.
