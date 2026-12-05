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


VEHICLESBAZAAR - PDF FIX INSTALLATION

Replace these files in your existing project:

1) src/App.jsx
2) src/Admin.css
3) backend/models/Vehicle.js
4) backend/routes/vehicleRoutes.js

IMPORTANT BACKEND REQUIREMENTS
- Node.js 18 or newer is required (Node 22 is fine). The PDF proxy uses built-in fetch and Readable.fromWeb.
- Keep your existing backend/middleware/auth.js and backend server.js. The route uses the same auth middleware already used by the existing admin vehicle endpoints.
- Keep Cloudinary credentials in backend/.env:
  CLOUDINARY_CLOUD_NAME=...
  CLOUDINARY_API_KEY=...
  CLOUDINARY_API_SECRET=...
- Do not commit .env to GitHub.
- Ensure the backend mounts this router at /api/vehicles.

INSTALL STEPS
1) Make a backup of your existing four files.
2) Copy the four files from this package into the matching locations above.
3) Restart the backend: open backend folder and run npm run dev (or npm start).
4) Restart the frontend: run npm run dev in the React project root.
5) Log in as admin, open Edit for each existing vehicle with an old PDF, select that PDF again, and click Save Changes. This re-uploads it with a proper .pdf extension and stores its original filename.
6) Test View and Download from the Admin Dashboard.

WHAT THIS FIX DOES
- Cloudinary raw PDF public IDs are created with a .pdf extension.
- The backend streams the document with Content-Type: application/pdf and a safe .pdf filename.
- View opens inline; Download sends an attachment with a .pdf filename.
- The PDF route is protected by the existing admin auth middleware.
- The public vehicle API omits PDF URL, public ID and filename metadata.
- Public vehicle cards and the public vehicle details modal do not show PDF controls.

NOTE
Previously uploaded PDFs may still have extensionless Cloudinary public IDs. Re-upload those PDFs from the Admin Dashboard after installing this update. This update does not delete old Cloudinary files automatically.
