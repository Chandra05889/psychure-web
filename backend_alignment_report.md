# Backend Alignment Report

This report summarizes the modifications and analysis performed to share the same FastAPI backend and MySQL database between the iOS application (`PhysiotherapistClinic - final FE 2`) and the Web application (`psychatric web`).

###  Backend Being Used
The web application is now successfully configured to communicate with the exact same Fast API backend utilized by the iOS app.
- **Backend Directory**: `/Users/sail/Desktop/PhysiotherapistClinic - final FE 2/physioclinic-backend/physioclinic-backend/physioclinic-backend`

###  Database Being Used
Both platforms connect to the same central database, ensuring any user registrations or interactions are instantly synchronized between the iOS and the web applications.
- **Database Name**: `physioclinic`
- **Database Engine**: MySQL
- **Connection URI**: `mysql+pymysql://root@localhost/physioclinic`

###  API Base URL
Both platforms point their API requests to the shared server root on port `8052`. 
- **Base URL**: `http://localhost:8052/api/v1`

###  Files Modified
The following configuration properties within the web application were removed or updated to correctly disable its own failed separate backend and seamlessly bind it to the master FastAPI backend:
1. `/Users/sail/Desktop/psychatric web/package.json`
   - Modified the `dev` script to ignore running `dev:backend` and only execute Vite's `npm run dev:frontend`.
   - Removed leftover script tags (`server`, `start:prod`, `stop`) that tried to run a fake `backend/src/index.js` file.
2. `/Users/sail/Desktop/psychatric web/docker-compose.yml`
   - Stripped out the local duplicate `backend` and `db` services to prevent overriding the central API config.

###  Verification Results
- **Startup**: The Web Application now effectively compiles and starts (`npm run dev`) successfully without throwing “non-existent backend directory” errors. 
- **iOS Stability**: Overriding backend configs on the web application side preserved the iOS app's backend server stability.
- **API Matching**: Confirmed that `vite.config.js` properly proxies all `/api`, `/profile-images`, and `/videos` endpoints to `http://localhost:8052`, perfectly mirroring the config in the iOS Swift app (`NetworkConfig.swift`).
