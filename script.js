const $ = (id) => document.getElementById(id);

const state = { unit: "celsius", weather: null };
const weatherCodes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Freezing drizzle", "🌧️"],
  61: ["Light rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "❄️"], 75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "❄️"], 80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Thunderstorm with hail", "⛈️"]
};

function weatherInfo(code) { return weatherCodes[code] || ["Unknown", "🌡️"]; }
function toDisplay(tempC) {
  const value = state.unit === "celsius" ? tempC : (tempC * 9 / 5) + 32;
  return `${Math.round(value)}°`;
}
function setMessage(text, isError = false) {
  $("message").textContent = text;
  $("message").style.color = isError ? "#ff9b9b" : "";
}
function prettyTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", hour12: true });
}
function prettyDay(iso, index) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  return new Date(`${iso}T12:00:00`).toLocaleDateString([], { weekday: "short" });
}

async function searchCity(city) {
  if (!city.trim()) return setMessage("Please enter a city name.", true);
  setMessage("Finding your city…");
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not search for that city.");
    const data = await response.json();
    if (!data.results?.length) throw new Error("City not found. Check the spelling and try again.");
    const place = data.results[0];
    await loadWeather(place.latitude, place.longitude, [place.name, place.admin1, place.country].filter(Boolean).join(", "));
  } catch (error) { setMessage(error.message, true); }
}

async function loadWeather(latitude, longitude, placeName) {
  setMessage("Loading the latest forecast…");
  try {
    const params = new URLSearchParams({
      latitude, longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,pressure_msl,wind_speed_10m",
      hourly: "temperature_2m,weather_code",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto", forecast_days: "7"
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!response.ok) throw new Error("Weather data is temporarily unavailable.");
    state.weather = await response.json();
    $("cityName").textContent = placeName;
    renderWeather();
    $("weatherContent").classList.remove("hidden");
    setMessage(`Updated just now · Local time ${prettyTime(state.weather.current.time)}`);
  } catch (error) { setMessage(error.message, true); }
}

function renderWeather() {
  const data = state.weather, current = data.current;
  const [condition, icon] = weatherInfo(current.weather_code);
  $("weatherIcon").textContent = icon;
  $("temperature").textContent = toDisplay(current.temperature_2m);
  $("condition").textContent = condition;
  $("feelsLike").textContent = toDisplay(current.apparent_temperature);
  $("humidity").textContent = `${current.relative_humidity_2m}%`;
  $("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  $("pressure").textContent = `${Math.round(current.pressure_msl)} hPa`;
  $("currentDate").textContent = new Date(current.time).toLocaleString([], { weekday:"long", month:"long", day:"numeric", hour:"numeric", minute:"2-digit" });

  const hourly = data.hourly;
  const start = hourly.time.findIndex(t => t >= current.time);
  $("hourlyForecast").innerHTML = Array.from({length:6}, (_, i) => {
    const index = Math.min(start + i, hourly.time.length - 1);
    const info = weatherInfo(hourly.weather_code[index]);
    return `<div class="hour-card"><small>${i === 0 ? "Now" : prettyTime(hourly.time[index])}</small><span class="icon">${info[1]}</span><strong>${toDisplay(hourly.temperature_2m[index])}</strong></div>`;
  }).join("");

  const daily = data.daily;
  $("dailyForecast").innerHTML = daily.time.map((day, i) => {
    const info = weatherInfo(daily.weather_code[i]);
    return `<div class="day-row"><span class="day-name">${prettyDay(day, i)}</span><span><span class="day-icon">${info[1]}</span></span><span class="day-condition">${info[0]}</span><span class="day-temps"><strong>${toDisplay(daily.temperature_2m_max[i])}</strong><span>${toDisplay(daily.temperature_2m_min[i])}</span></span></div>`;
  }).join("");
}

$("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  searchCity($("cityInput").value);
});
$("locationBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return setMessage("Your browser does not support location.", true);
  setMessage("Requesting your location…");
  navigator.geolocation.getCurrentPosition(
    position => loadWeather(position.coords.latitude, position.coords.longitude, "Your location"),
    () => setMessage("Location permission was denied. Search for a city instead.", true),
    { enableHighAccuracy: false, timeout: 10000 }
  );
});
$("celsiusBtn").addEventListener("click", () => setUnit("celsius"));
$("fahrenheitBtn").addEventListener("click", () => setUnit("fahrenheit"));
function setUnit(unit) {
  state.unit = unit;
  $("celsiusBtn").classList.toggle("active", unit === "celsius");
  $("fahrenheitBtn").classList.toggle("active", unit === "fahrenheit");
  if (state.weather) renderWeather();
}

// Show a useful starting forecast without requiring the visitor to search first.
searchCity("Bhubaneswar");
