// ============================================================
// WeatherVerse — index.js
// Dashboard mode: every action syncs map + weather + forecast
// ============================================================

// ─── API Configuration ───────────────────────────────────────────
const API_KEY  = 'ebf7048e3cmsha5c5705b15a826dp131942jsn2efbbeaf4e2d';
const API_HOST = 'open-weather13.p.rapidapi.com';
const BASE_URL = `https://${API_HOST}`;

// Shared options — only the URL changes per feature
const FETCH_OPTIONS = {
    method: 'GET',
    headers: {
        'x-rapidapi-key': API_KEY,
        'x-rapidapi-host': API_HOST
    }
};

// ─── Map State ───────────────────────────────────────────────────
let leafletMap    = null;
let leafletMarker = null;

// ─────────────────────────────────────────────────────────────────
// CORE: Generic fetch helper — only URL is dynamic
// ─────────────────────────────────────────────────────────────────
async function fetchData(url) {
    const response = await fetch(url, FETCH_OPTIONS);
    if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown error');
        throw new Error(`API ${response.status}: ${errText}`);
    }
    return response.json();
}

// ─── URL Builders ────────────────────────────────────────────────
const buildCityUrl     = (city)      => `${BASE_URL}/city?city=${encodeURIComponent(city)}&lang=EN`;
const buildCoordsUrl   = (lat, lon)  => `${BASE_URL}/latlon?latitude=${lat}&longitude=${lon}&lang=EN`;
const buildForecastUrl = (lat, lon)  => `${BASE_URL}/fivedaysforcast?latitude=${lat}&longitude=${lon}&lang=EN`;

// ─────────────────────────────────────────────────────────────────
// CENTRAL ORCHESTRATOR
// Called by ALL features — syncs map + weather card + forecast row
// Pass either { city } OR { lat, lon }
// ─────────────────────────────────────────────────────────────────
async function updateDashboard({ city = '', lat = null, lon = null } = {}) {
    // 1. Show loading states immediately
    showWeatherLoading();
    showForecastLoading();

    try {
        let weatherData;

        if (city) {
            weatherData = await fetchData(buildCityUrl(city));
        } else {
            weatherData = await fetchData(buildCoordsUrl(lat, lon));
        }

        // 2. Extract resolved coordinates from the API response
        const resolvedLat = weatherData.coord.lat;
        const resolvedLon = weatherData.coord.lon;
        const resolvedCity = weatherData.name || city || 'Unknown';
        const resolvedCountry = weatherData.sys?.country || '';

        // 3. Sync the search bar with the resolved city name
        document.getElementById('city-input').value = resolvedCity;

        // 4. Move map marker to the resolved location
        flyMapTo(resolvedLat, resolvedLon, `${resolvedCity}${resolvedCountry ? ', ' + resolvedCountry : ''}`);

        // 5. Render the weather panel
        renderWeatherPanel(weatherData);

        // 6. Fetch + render forecast (non-blocking from weather display perspective)
        try {
            const forecastData = await fetchData(buildForecastUrl(resolvedLat, resolvedLon));
            renderForecastRow(forecastData, resolvedCity, resolvedCountry);
        } catch (forecastErr) {
            showForecastError('Could not load forecast.');
            console.error('[forecast]', forecastErr);
        }

    } catch (err) {
        showWeatherError(
            city
                ? `City "${city}" not found. Please check the spelling.`
                : 'Could not fetch weather for this location.'
        );
        showForecastError('');
        console.error('[updateDashboard]', err);
    }
}

// ─────────────────────────────────────────────────────────────────
// FEATURE: Search by City Name
// ─────────────────────────────────────────────────────────────────
function searchByCity() {
    const city = document.getElementById('city-input').value.trim();
    if (!city) {
        shakeInput('city-input');
        return;
    }
    updateDashboard({ city });
}

function handleSearchKeydown(e) {
    if (e.key === 'Enter') searchByCity();
}

// ─────────────────────────────────────────────────────────────────
// FEATURE: Use Current GPS Location
// ─────────────────────────────────────────────────────────────────
function useCurrentLocation() {
    if (!navigator.geolocation) {
        showWeatherError('Geolocation is not supported by your browser.');
        return;
    }

    const btn = document.getElementById('location-btn');
    btn.classList.add('loading');
    btn.innerHTML = '<span class="spinner"></span><span>Detecting…</span>';

    navigator.geolocation.getCurrentPosition(
        async ({ coords: { latitude: lat, longitude: lon } }) => {
            btn.classList.remove('loading');
            btn.innerHTML = '<span>📡</span><span>My Location</span>';
            await updateDashboard({ lat, lon });
        },
        (err) => {
            btn.classList.remove('loading');
            btn.innerHTML = '<span>📡</span><span>My Location</span>';
            const messages = {
                1: 'Location access denied. Please enable location permissions in your browser.',
                2: 'Your location is currently unavailable. Please try again.',
                3: 'Location request timed out. Please try again.'
            };
            showWeatherError(messages[err.code] || 'Could not detect your location.');
            showForecastError('');
            console.error('[geolocation]', err);
        },
        { timeout: 10000, maximumAge: 300000 }
    );
}

// ─────────────────────────────────────────────────────────────────
// MAP (Leaflet.js) — initialized on page load, always visible
// ─────────────────────────────────────────────────────────────────
function initMap() {
    leafletMap = L.map('map-container', { zoomControl: true }).setView([20, 0], 2);

    // OpenStreetMap tiles (no API key needed)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
    }).addTo(leafletMap);

    // Map click → fetch weather & sync entire dashboard
    leafletMap.on('click', async function (e) {
        const { lat, lng: lon } = e.latlng;
        // Place a temporary loading marker
        if (leafletMarker) leafletMap.removeLayer(leafletMarker);
        leafletMarker = L.marker([lat, lon])
            .addTo(leafletMap)
            .bindPopup('⏳ Loading weather…')
            .openPopup();
        await updateDashboard({ lat, lon });
    });
}

// Fly the map to coordinates and update the marker label
function flyMapTo(lat, lon, label = '') {
    if (!leafletMap) return;
    leafletMap.flyTo([lat, lon], 10, { animate: true, duration: 1.2 });

    if (leafletMarker) leafletMap.removeLayer(leafletMarker);
    leafletMarker = L.marker([lat, lon])
        .addTo(leafletMap)
        .bindPopup(`📍 ${label}`)
        .openPopup();
}

// ─────────────────────────────────────────────────────────────────
// RENDERER: Weather Panel (right column)
// ─────────────────────────────────────────────────────────────────
function renderWeatherPanel(data) {
    const weather    = data.weather[0];
    const main       = data.main;
    const wind       = data.wind;
    const cityName   = data.name || '';
    const country    = data.sys?.country || '';
    const iconUrl    = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
    const temp       = Math.round(main.temp);
    const feelsLike  = Math.round(main.feels_like);
    const visKm      = data.visibility ? (data.visibility / 1000).toFixed(1) + ' km' : 'N/A';
    const windDir    = data.wind?.deg != null ? degToCompass(data.wind.deg) : '';

    // Trigger weather background animation
    setWeatherBackground(weather.id, wind?.speed ?? 5);

    document.getElementById('weather-display').innerHTML = `
    <div class="wc-content animate-in">

        <div class="wc-location-row">
            <div class="wc-loc-text">
                <span class="wc-city">${cityName}${country ? ', ' + country : ''}</span>
                <span class="wc-condition">${capitalize(weather.description)}</span>
            </div>
            <img class="wc-icon" src="${iconUrl}" alt="${weather.description}"
                 onerror="this.style.display='none'">
        </div>

        <div class="wc-temp-block">
            <span class="wc-temp">${temp}°</span>
            <span class="wc-feels">Feels like ${feelsLike}°</span>
        </div>

        <div class="wc-stats">
            <div class="stat-item">
                <span class="stat-icon">💧</span>
                <span class="stat-label">Humidity</span>
                <span class="stat-value">${main.humidity}%</span>
            </div>
            <div class="stat-item">
                <span class="stat-icon">🌬️</span>
                <span class="stat-label">Wind</span>
                <span class="stat-value">${wind.speed} m/s ${windDir}</span>
            </div>
            <div class="stat-item">
                <span class="stat-icon">📊</span>
                <span class="stat-label">Pressure</span>
                <span class="stat-value">${main.pressure} hPa</span>
            </div>
            <div class="stat-item">
                <span class="stat-icon">👁️</span>
                <span class="stat-label">Visibility</span>
                <span class="stat-value">${visKm}</span>
            </div>
        </div>

        <div class="wc-footer-bar">
            <span>🕐 Updated just now</span>
        </div>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────
// RENDERER: Forecast Row (bottom section)
// ─────────────────────────────────────────────────────────────────
function renderForecastRow(data, cityName, country) {
    if (!data.list?.length) {
        showForecastError('No forecast data available.');
        return;
    }

    // Pick one entry per calendar day — prefer 12:00:00, else first available
    const dailyMap = {};
    data.list.forEach(item => {
        const date = item.dt_txt.split(' ')[0];
        const time = item.dt_txt.split(' ')[1];
        if (!dailyMap[date] || time === '12:00:00') dailyMap[date] = item;
    });

    const days = Object.values(dailyMap).slice(0, 5);

    const cards = days.map(item => {
        const date    = new Date(item.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const weather = item.weather[0];
        const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
        const emoji   = getWeatherEmoji(weather.id);
        const tempMax = Math.round(item.main.temp_max);
        const tempMin = Math.round(item.main.temp_min);

        return `
        <div class="forecast-card">
            <span class="fc-day">${dayName}</span>
            <span class="fc-date">${dateStr}</span>
            <img class="fc-icon" src="${iconUrl}" alt="${weather.description}"
                 onerror="this.replaceWith(Object.assign(document.createElement('span'), {textContent:'${emoji}', className:'fc-emoji'}))">
            <span class="fc-condition">${capitalize(weather.description)}</span>
            <div class="fc-temps">
                <span class="fc-max">${tempMax}°</span>
                <span class="fc-sep">/</span>
                <span class="fc-min">${tempMin}°</span>
            </div>
        </div>`;
    }).join('');

    document.getElementById('forecast-display').innerHTML = `
    <div class="forecast-inner animate-in">
        <div class="forecast-header">
            <span class="forecast-title">📅 5-Day Forecast</span>
            <span class="forecast-loc">${cityName}${country ? ', ' + country : ''}</span>
        </div>
        <div class="forecast-grid">${cards}</div>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────
// UI STATE HELPERS
// ─────────────────────────────────────────────────────────────────
function showWeatherLoading() {
    document.getElementById('weather-display').innerHTML = `
    <div class="panel-state">
        <div class="loading-spinner"></div>
        <p>Fetching weather data…</p>
    </div>`;
}

function showForecastLoading() {
    document.getElementById('forecast-display').innerHTML = `
    <div class="forecast-loading">
        <div class="loading-spinner"></div>
        <p>Loading 5-day forecast…</p>
    </div>`;
}

function showWeatherError(msg) {
    document.getElementById('weather-display').innerHTML = `
    <div class="panel-state panel-state--error">
        <span class="state-icon">⚠️</span>
        <p>${msg}</p>
    </div>`;
}

function showForecastError(msg = '') {
    document.getElementById('forecast-display').innerHTML = msg
        ? `<div class="forecast-loading"><span>⚠️</span><p>${msg}</p></div>`
        : '';
}

function shakeInput(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth; // force reflow to restart animation
    el.classList.add('shake');
    el.focus();
    setTimeout(() => el.classList.remove('shake'), 600);
}

// ─────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────
function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function getWeatherEmoji(id) {
    if (id >= 200 && id < 300) return '⛈️';
    if (id >= 300 && id < 400) return '🌦️';
    if (id >= 500 && id < 600) return '🌧️';
    if (id >= 600 && id < 700) return '❄️';
    if (id >= 700 && id < 800) return '🌫️';
    if (id === 800)             return '☀️';
    if (id  > 800)              return '⛅';
    return '🌡️';
}

function degToCompass(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
}

// ─────────────────────────────────────────────────────────────────
// INIT — start the map as soon as DOM is ready
// ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', initMap);


// =================================================================
// WEATHER BACKGROUND ANIMATION SYSTEM
// Sets animated background elements based on current weather condition.
// Cloud speed is driven by real wind_speed from the API.
// =================================================================

function setWeatherBackground(conditionId, windSpeedMs = 5) {
    const bg = document.getElementById('weather-bg');
    if (!bg) return;

    // Fade out → swap → fade in
    bg.style.opacity = '0';
    setTimeout(() => {
        bg.innerHTML = '';

        // Remove previous weather body class
        const wClasses = ['weather-clear', 'weather-rain', 'weather-drizzle',
                          'weather-thunder', 'weather-snow', 'weather-fog', 'weather-clouds'];
        document.body.classList.remove(...wClasses);

        if (conditionId >= 200 && conditionId < 300) {
            // ⛈ Thunderstorm
            document.body.classList.add('weather-thunder');
            spawnClouds(bg, windSpeedMs, 5, true);
            spawnRainDrops(bg, 130, windSpeedMs);
            spawnLightning(bg);

        } else if (conditionId >= 300 && conditionId < 400) {
            // 🌦 Drizzle
            document.body.classList.add('weather-drizzle');
            spawnClouds(bg, windSpeedMs, 4);
            spawnRainDrops(bg, 45, windSpeedMs);

        } else if (conditionId >= 500 && conditionId < 600) {
            // 🌧 Rain — intensity scales with condition code
            document.body.classList.add('weather-rain');
            const intensity = conditionId <= 500 ? 65 : conditionId <= 501 ? 100 : 145;
            spawnClouds(bg, windSpeedMs, 4, true);
            spawnRainDrops(bg, intensity, windSpeedMs);

        } else if (conditionId >= 600 && conditionId < 700) {
            // ❄ Snow
            document.body.classList.add('weather-snow');
            spawnSnowflakes(bg, 65, windSpeedMs);

        } else if (conditionId >= 700 && conditionId < 800) {
            // 🌫 Fog / Mist / Haze
            document.body.classList.add('weather-fog');
            spawnFogBands(bg);

        } else if (conditionId === 800) {
            // ☀ Clear sky
            document.body.classList.add('weather-clear');
            spawnSunbeams(bg);
            spawnParticles(bg);

        } else {
            // ⛅ Cloudy (801–804)
            document.body.classList.add('weather-clouds');
            // Explicit count per sub-condition: 801=few, 802=scattered, 803=broken, 804=overcast
            const count = conditionId === 801 ? 3
                        : conditionId === 802 ? 5
                        : conditionId === 803 ? 7   // broken clouds — many large clouds
                        : 9;                        // 804 overcast
            spawnClouds(bg, windSpeedMs, count);
        }

        bg.style.opacity = '1';
    }, 280);
}

// ─── Helpers ─────────────────────────────────────────────────────
function rand(min, max) { return Math.random() * (max - min) + min; }

// Cloud animation duration based on real wind speed
function cloudDuration(windSpeedMs) {
    if (windSpeedMs < 2)  return 65;
    if (windSpeedMs < 5)  return 42;
    if (windSpeedMs < 10) return 24;
    if (windSpeedMs < 18) return 13;
    return 7;
}

// ─── Rain ────────────────────────────────────────────────────────
function spawnRainDrops(container, count, windSpeedMs) {
    const angle      = Math.min(windSpeedMs * 2.8, 28);  // tilt up to 28°
    const baseDur    = Math.max(0.35, 1.1 - windSpeedMs * 0.035);

    for (let i = 0; i < count; i++) {
        const el = document.createElement('div');
        el.className = 'wx-rain';
        const h   = rand(14, 34);
        const dur = rand(baseDur, baseDur + 0.55);
        el.style.cssText = `
            left:${rand(-2, 103)}%;
            height:${h}px;
            animation-duration:${dur}s;
            animation-delay:${rand(0, 3.5)}s;
            opacity:${rand(0.3, 0.6)};
        `;
        el.style.setProperty('--angle', `${angle}deg`);
        container.appendChild(el);
    }
}

// ─── Lightning ───────────────────────────────────────────────────
function spawnLightning(container) {
    for (let i = 0; i < 2; i++) {
        const el = document.createElement('div');
        el.className = 'wx-lightning';
        el.style.cssText = `
            animation-duration:${rand(5, 11)}s;
            animation-delay:${rand(0.5, 6)}s;
        `;
        container.appendChild(el);
    }
}

// ─── Clouds (SVG) ─────────────────────────────────────────────────
// Each cloud is a self-contained inline SVG:
//   • 6–7 overlapping ellipses → puffy natural cloud shape
//   • Shared radial gradient → solid centre, transparent soft edges
//   • feGaussianBlur filter  → atmospheric softness
//   • Shape jitter           → every cloud is unique
//   • Storm clouds get gray-blue fill instead of white
function spawnClouds(container, windSpeedMs, count, dark = false) {
    const dur = cloudDuration(windSpeedMs);

    for (let i = 0; i < count; i++) {
        const w   = rand(260, 520);
        const h   = w * 0.46;
        // Unique IDs so multiple clouds don't share the same SVG defs
        const uid = 'wxc' + Math.random().toString(36).slice(2, 9);
        const op  = dark ? rand(0.58, 0.84) : rand(0.42, 0.72);
        const top = rand(2, 44);

        const animDur = (dur + rand(-5, 5)).toFixed(1);
        const animDel = rand(-dur, 0).toFixed(1);

        // Cloud fill colour — white for normal, cold gray-blue for storm
        const [cr, cg, cb] = dark ? [148, 162, 185] : [255, 255, 255];

        // Small random shape variations so no two clouds look identical
        const j = () => Math.round(rand(-12, 12));

        // Ellipse layout (viewBox 0 0 400 155)
        //  [cx,  cy,   rx,  ry]  — forms bottom base + puffy bumps
        const ellipses = [
            [200 + j(), 128,         182 + j(), 30 + j()],   // wide flat base
            [108 + j(), 102 + j(),   88 + j(),  52 + j()],   // left lower bump
            [200 + j(),  80 + j(),  108 + j(),  65 + j()],   // tall centre dome
            [295 + j(), 105 + j(),   88 + j(),  48 + j()],   // right lower bump
            [148 + j(),  63 + j(),   68 + j(),  50 + j()],   // upper-left lobe
            [250 + j(),  66 + j(),   62 + j(),  46 + j()],   // upper-right lobe
            [200 + j(),  50 + j(),   46 + j(),  36 + j()],   // top peak
        ];

        const ellipseMarkup = ellipses
            .map(([cx, cy, rx, ry]) =>
                `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${uid}g)"/>`)
            .join('');

        // Build the SVG string — position + animation live in the style attribute
        const svgStr = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 400 155"
             aria-hidden="true"
             style="
                 position:absolute;
                 top:${top}%;
                 left:-${Math.ceil(w) + 40}px;
                 width:${Math.ceil(w)}px;
                 height:${Math.ceil(h)}px;
                 opacity:${op.toFixed(2)};
                 display:block;
                 overflow:visible;
                 pointer-events:none;
                 will-change:transform;
                 animation:wxCloudDrift ${animDur}s linear ${animDel}s infinite;
             ">
            <defs>
                <!-- Gradient: solid cloud centre fading to transparent at edges -->
                <radialGradient id="${uid}g"
                    cx="200" cy="88" r="195"
                    gradientUnits="userSpaceOnUse">
                    <stop offset="0%"    stop-color="rgb(${cr},${cg},${cb})" stop-opacity="1"/>
                    <stop offset="60%"   stop-color="rgb(${cr},${cg},${cb})" stop-opacity="0.82"/>
                    <stop offset="88%"   stop-color="rgb(${cr},${cg},${cb})" stop-opacity="0.35"/>
                    <stop offset="100%"  stop-color="rgb(${cr},${cg},${cb})" stop-opacity="0"/>
                </radialGradient>
                <!-- Soft blur makes edges atmospheric -->
                <filter id="${uid}f" x="-15%" y="-15%" width="130%" height="130%">
                    <feGaussianBlur stdDeviation="4.5"/>
                </filter>
            </defs>
            <g filter="url(#${uid}f)">
                ${ellipseMarkup}
            </g>
        </svg>`;

        // Parse & attach — innerHTML on a div handles SVG namespace correctly
        const tmp = document.createElement('div');
        tmp.innerHTML = svgStr.trim();
        container.appendChild(tmp.firstElementChild);
    }
}

// ─── Snow ────────────────────────────────────────────────────────
function spawnSnowflakes(container, count, windSpeedMs) {
    const glyphs = ['❄', '❅', '❆', '·', '•'];
    for (let i = 0; i < count; i++) {
        const el = document.createElement('div');
        el.className = 'wx-snow';
        el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        const drift = windSpeedMs * 4;
        el.style.cssText = `
            left:${rand(-2, 100)}%;
            font-size:${rand(9, 22)}px;
            animation-duration:${rand(5, 14)}s;
            animation-delay:${rand(0, 9)}s;
        `;
        el.style.setProperty('--drift', `${rand(-drift, drift)}px`);
        container.appendChild(el);
    }
}

// ─── Fog ─────────────────────────────────────────────────────────
function spawnFogBands(container) {
    for (let i = 0; i < 7; i++) {
        const el = document.createElement('div');
        el.className = 'wx-fog';
        el.style.cssText = `
            top:${rand(0, 95)}%;
            height:${rand(90, 220)}px;
            animation-duration:${rand(18, 42)}s;
            animation-delay:${rand(0, 20)}s;
            opacity:${rand(0.03, 0.07)};
        `;
        container.appendChild(el);
    }
}

// ─── Sunny beams ─────────────────────────────────────────────────
function spawnSunbeams(container) {
    for (let i = 0; i < 10; i++) {
        const el = document.createElement('div');
        el.className = 'wx-sunbeam';
        el.style.cssText = `
            animation-duration:${rand(6, 14)}s;
            animation-delay:${rand(0, 5)}s;
            opacity:${rand(0.04, 0.1)};
        `;
        el.style.setProperty('--rot', `${-60 + i * 13 + rand(-4, 4)}deg`);
        container.appendChild(el);
    }
}

// ─── Sunny particles ─────────────────────────────────────────────
function spawnParticles(container) {
    for (let i = 0; i < 22; i++) {
        const el = document.createElement('div');
        el.className = 'wx-particle';
        const s = rand(3, 9);
        el.style.cssText = `
            left:${rand(0, 100)}%;
            bottom:${rand(0, 50)}%;
            width:${s}px;
            height:${s}px;
            animation-duration:${rand(7, 20)}s;
            animation-delay:${rand(0, 12)}s;
        `;
        container.appendChild(el);
    }
}