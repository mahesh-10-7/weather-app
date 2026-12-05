# SkyCast Weather App

A responsive weather dashboard built with **HTML, CSS and JavaScript**. It uses the free Open-Meteo API, so no API key or account is required.

## Features
- Search weather by city name
- Current temperature, feels-like temperature, humidity, wind speed and pressure
- 6-hour forecast
- 7-day forecast
- Celsius / Fahrenheit switch
- Optional browser geolocation
- Responsive layout for mobile and desktop

## Run locally
1. Extract the ZIP file.
2. Open the `weather_app` folder in VS Code.
3. Open `index.html` in your browser.

Recommended: use the **Live Server** extension in VS Code and click **Go Live**. Location access generally requires HTTPS or localhost.

## Deploy on GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish your site.

## Weather API
- Geocoding: https://geocoding-api.open-meteo.com/
- Forecast: https://api.open-meteo.com/
- Provider: https://open-meteo.com/

Weather data is fetched directly from the browser. An internet connection is required.
