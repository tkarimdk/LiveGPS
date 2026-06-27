# LiveGPS - Realtime Location Tracker

LiveGPS is a React-based realtime location tracking web app. It allows a user to broadcast their real location or simulate movement around Dhaka. The map page listens to Firebase Firestore updates and displays active users live on an OpenStreetMap view.

## Features

* Realtime location broadcasting
* Real GPS location sharing using browser geolocation
* Simulated movement mode around Dhaka
* Live map view using OpenStreetMap and Leaflet
* Firebase anonymous authentication
* Firestore realtime location updates
* Active tracker side panel
* Custom dark GPS-style UI
* CSS-based animated map markers
* Broadcast state preserved when switching between pages

## Tech Stack

* React
* Vite
* Firebase Authentication
* Firebase Firestore
* React Router DOM
* React Leaflet
* Leaflet
* Material UI

## Project Structure

```txt
src/
├─ App.jsx
├─ BroadcastPage.jsx
├─ MapViewPage.jsx
├─ NavBar.jsx
├─ constants.js
├─ firebase.js
├─ index.css
└─ main.jsx
```

## Installation

Install dependencies:

```bash
npm install
```

If required, install the main packages manually:

```bash
npm install react-router-dom firebase react-leaflet leaflet @mui/material @emotion/react @emotion/styled @mui/icons-material
```

## Run the Project

Start the development server:

```bash
npm run dev
```

Then open the local URL shown in the terminal, usually:

```txt
http://localhost:5173/
```

## Pages

```txt
/      → Broadcast page
/map   → Live map page
```

## How to Use

1. Open the Broadcast page.
2. Enter your name.
3. Keep Simulate Movement off to share real GPS location.
4. Turn Simulate Movement on to generate moving coordinates around Dhaka.
5. Click Start Broadcasting.
6. Go to the Map page to see the live marker.
7. Return to the Broadcast page to stop broadcasting.

## Notes

* Real GPS requires browser location permission.
* Simulated movement updates coordinates automatically.
* Active locations are stored temporarily in Firestore.
* When broadcasting stops, the user's location document is removed from Firestore.

## Firebase

This project uses Firebase Authentication and Firestore. The Firebase configuration is stored in:

```txt
src/firebase.js
```

Make sure Firebase Authentication allows anonymous sign-in and Firestore rules allow the required read/write access for development.

## Development Commands

```bash
npm run dev
npm run build
npm run preview
```

## Status

Current version: working realtime broadcast and map tracking system with redesigned dark UI.
