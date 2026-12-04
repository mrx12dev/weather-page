<div align="center">

# 🌤️ Skyline Weather

**Atmospheric Real-Time Weather Dashboard with Dynamic Canvas Sky Simulations, Hourly Curve & 7-Day Forecast**

[![Live Demo](https://img.shields.io/badge/Live_Demo-mrx12dev.github.io-5aa9e6?style=for-the-badge&logo=githubpages&logoColor=white)](https://mrx12dev.github.io/weather-page/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Open-Meteo](https://img.shields.io/badge/Open--Meteo_API-1f5fbf?style=for-the-badge&logo=icloud&logoColor=white)](https://open-meteo.com/)

</div>

---

### 📖 Overview

**Skyline Weather (`weather-page`)** is an atmospheric, zero-API-key weather web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript** powered by the **Open-Meteo Forecast & Geocoding APIs**[cite: 27, 28, 29]. Its glassmorphic interface dynamically shifts color gradients and full-screen HTML5 `<canvas>` particle effects—sunlight glow, twinkling stars, drifting clouds, fog, rain, snow, and lightning flashes—to match live local conditions[cite: 28, 29].

---

### ✨ Features

- **🌦️ Dynamic Sky Canvas & Adaptive Gradients:** Real-time HTML5 `<canvas>` particle engine (`clear-day`, `clear-night`, `cloud`, `fog`, `rain`, `snow`, and `storm` with lightning flashes) that honors `prefers-reduced-motion`[cite: 28, 29].
- **📈 24-Hour Smooth SVG Temperature Curve:** Scrollable hourly strip rendering a cubic Bézier SVG spline, data nodes, weather icons, and temperatures for the next 24 hours[cite: 28, 29].
- **📅 7-Day Forecast with Thermal Range Bars:** Daily breakdown displaying precipitation probability (`≥ 20%`), min/max temperatures, and proportional thermal gradient bars[cite: 28, 29].
- **📊 Live Atmospheric Telemetry Grid:** Displays real-time **Wind Speed**, **Relative Humidity**, **UV Index** (with severity rating), **Surface Pressure (hPa)**, **Sunrise**, and **Sunset**[cite: 28].
- **🔍 Instant Geocoding Search, GPS & Saved Cities:** Debounced city autocomplete, one-click browser Geolocation (`📍`), `°C` / `°F` unit toggle, and up to 8 saved city pills persisted in `localStorage`[cite: 27, 28].

---

### 📊 Languages Used

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)

---

### 🛠️ Tech Stack & Tools

| Category | Technologies |
| :--- | :--- |
| **Core Markup & Logic** | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript_(ES6+)-F7DF1E?style=flat-square&logo=javascript&logoColor=black) |
| **Graphics & Styling** | HTML5 `<canvas>` 2D Particle Engine, Dynamic Inline `<svg>`, ![CSS3](https://img.shields.io/badge/CSS3_Glassmorphism-1572B6?style=flat-square&logo=css3&logoColor=white) Google Fonts (`Bricolage Grotesque`) |
| **APIs & Storage** | Open-Meteo Forecast API, Open-Meteo Geocoding API, Browser Geolocation API, `localStorage` |
| **Hosting** | ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-181717?style=flat-square&logo=github&logoColor=white) |

---

### 🚀 Getting Started

#### Prerequisites
- Any modern web browser (Chrome, Edge, Firefox, Safari) with an active internet connection

#### Local Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/mrx12dev/weather-page.git](https://github.com/mrx12dev/weather-page.git)
   cd weather-page
   ```

2. **Launch the app:**
   - Open `index.html` directly in your browser, or run it with the **Live Server** extension in Visual Studio Code.

---

### 👤 Author

**Mohamed Kammou (MRX)**
- **GitHub:** [@mrx12dev](https://github.com/mrx12dev)
- **LinkedIn:** [Mohamed Kammou](https://www.linkedin.com/in/mohamedkammou/)
- **Email:** [mrxmk700@gmail.com](mailto:mrxmk700@gmail.com)
