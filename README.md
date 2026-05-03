# SkillSwap

SkillSwap is a local skills exchange app where people trade time and know-how instead of money. This starter includes:

- A Flutter frontend for discovery, sessions, inbox, profile, ratings, and time credits
- A lightweight Node microservices backend with seeded data and REST endpoints
- A simple API contract that is ready for a real database, auth, and live chat/video later

## Project structure

- `backend/server.js` - main API/web gateway service
- `backend/auth-service.js` - auth microservice for login and signup
- `backend/db.json` - shared demo data used by the local services
- `frontend/lib` - Flutter app code
- `frontend/pubspec.yaml` - Flutter package manifest

## Run with Docker

1. Open the project folder
2. Start everything with one command:

```powershell
docker compose up --build
```

3. Open the app in a browser:

```text
http://localhost:8080
```

```powershell
docker build -t skillswap .
docker run -p 8080:8080 skillswap
```

Docker Compose now starts two services:

- `skillswap-api` on `http://localhost:8080` for the Flutter web app and main REST API
- `auth-service` on `http://localhost:8081` for login and signup

The Flutter app still talks to `http://localhost:8080`. The main API forwards `/api/auth/login` and `/api/auth/signup` to the auth microservice, so the app has one public entry point while auth runs separately.

Both services share the saved demo data in `backend/db.json`.

Demo account:

- `zohra@skillswap.app`
- `zohra123`

## Backend features

- Auth microservice for account login and signup
- User profiles with offered and wanted skills
- Geolocation-style local matching using seeded coordinates
- Ratings and review feed
- Time-credit balances and session history
- Chat thread preview data
- Trade request endpoint for creating a new session request

## Run the backend

```powershell
& 'C:\Users\zb77377\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' .\backend\server.js
```

The API starts on `http://localhost:8080`.

To run the auth microservice separately:

```powershell
$env:PORT='8081'; & 'C:\Users\zb77377\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' .\backend\auth-service.js
```

The auth service starts on `http://localhost:8081`.

## Flutter notes

1. Open `frontend/pubspec.yaml`
2. Add the `http` package dependency if it is not already installed in your environment
3. Run `flutter pub get`
4. Run the app on your target device or emulator

For Android emulators the frontend is configured to reach the backend at `http://10.0.2.2:8080`. If you run on iOS, web, or a physical device, update the base URL in `frontend/lib/app.dart`.
