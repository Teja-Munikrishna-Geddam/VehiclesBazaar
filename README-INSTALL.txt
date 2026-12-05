# VehiclesBazaar Admin Vehicle Management Update

## Files
- `src/App.jsx` — replace your existing frontend file.
- `src/Admin.css` — replace your existing admin stylesheet.
- `backend/models/Vehicle.js` — replace your vehicle model.
- `backend/routes/vehicleRoutes.js` — replace your vehicle routes.
- `backend/server.js` — your current server.js can remain unchanged.

## Required environment variables
Your backend `.env` must already contain:
- `MONGO_URI`
- `SESSION_SECRET`
- `FRONTEND_URL`
- `ADMIN_MOBILE`
- `ADMIN_PASSWORD`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Never commit `.env` to GitHub.

## Install / restart
From the backend folder:
    npm install multer cloudinary
    npm run dev

From the frontend project folder (in a second terminal):
    npm run dev

Open your Vite local URL. If it shows `/VehiclesBazaar/` at the end, keep using that URL.

## What is included
- Admin add/edit/delete vehicle records.
- Multiple image upload (maximum 10 images per listing).
- Optional PDF upload (maximum 15 MB).
- View/download PDF links in admin and public vehicle details.
- Publish/unpublish controls.
- Public API only returns published listings.

## Important notes
- Cloudinary must be configured with valid credentials in backend `.env`.
- New images replace the existing image gallery when editing. If no new images are selected, current images remain.
- Existing vehicle documents gain `pdfUrl` and `pdfPublicId` fields automatically through MongoDB's flexible schema; no manual migration is normally required.
- Deleting a vehicle removes its MongoDB record. This version does not automatically delete its old media assets from Cloudinary.
- The public site now reads published vehicles from MongoDB. Your previous hard-coded sample cards are not automatically inserted into MongoDB; add them through the Admin Dashboard if you want them to remain live.
- If you deploy to GitHub Pages, a backend API must be hosted separately and `VITE_API_URL` must point to that hosted backend. GitHub Pages cannot run the Express backend.
