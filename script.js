// ====== CONFIG ======
const API_KEY = "78c881d759ae9d1e6755e8dc06303a75"; // <-- replace with your OpenWeatherMap API key
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// ====== DOM ======
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const messageEl = document.getElementById("message");

const resultSection = document.getElementById("result");
const cityNameEl = document.getElementById("cityName");
const descriptionEl = document.getElementById("description");
const tempEl = document.getElementById("temp");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const sunriseEl = document.getElementById("sunrise");
const weatherIcon = document.getElementById("weatherIcon");

// ====== Helpers ======
function showMessage(text, isError = true) {
  messageEl.textContent = text;
  messageEl.style.color = isError ? "#b91c1c" : "#064e3b";
  if (text) {
    setTimeout(() => { messageEl.textContent = ""; }, 5000);
  }
}

function formatTimeFromUnix(ts, tzOffsetSeconds) {
  // ts is unix seconds UTC. tzOffsetSeconds is seconds to add.
  const date = new Date((ts + tzOffsetSeconds) * 1000);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ====== Fetch weather by city ======
async function fetchWeatherByCity(city) {
  if (!city) {
    showMessage("Please enter a city name.");
    return;
  }
  try {
    showMessage("Loading...", false);
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();
    if (res.ok) {
      renderWeather(data);
      showMessage("", false);
    } else {
      showMessage(data.message || "City not found");
      resultSection.classList.add("hidden");
    }
  } catch (err) {
    console.error(err);
    showMessage("Network error. Try again.");
    resultSection.classList.add("hidden");
  }
}

// ====== Fetch weather by coordinates ======
async function fetchWeatherByCoords(lat, lon) {
  try {
    showMessage("Loading...", false);
    const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();
    if (res.ok) {
      renderWeather(data);
      showMessage("", false);
    } else {
      showMessage(data.message || "Location not found");
      resultSection.classList.add("hidden");
    }
  } catch (err) {
    console.error(err);
    showMessage("Network error. Try again.");
    resultSection.classList.add("hidden");
  }
}

// ====== Render UI ======
function renderWeather(data) {
  // data structure: https://openweathermap.org/current
  const name = `${data.name}, ${data.sys.country}`;
  const desc = data.weather && data.weather[0] ? data.weather[0].description : "";
  const icon = data.weather && data.weather[0] ? data.weather[0].icon : null;
  const temp = data.main.temp;
  const feels = data.main.feels_like;
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;
  const pressure = data.main.pressure;
  const sunrise = data.sys.sunrise;
  const tzOffset = data.timezone || 0; // seconds

  cityNameEl.textContent = name;
  descriptionEl.textContent = desc.charAt(0).toUpperCase() + desc.slice(1);
  tempEl.textContent = `${Math.round(temp)}°C`;
  feelsLikeEl.textContent = `Feels like ${Math.round(feels)}°C`;
  humidityEl.textContent = humidity + "%";
  windEl.textContent = `${windSpeed} m/s`;
  pressureEl.textContent = `${pressure} hPa`;
  sunriseEl.textContent = formatTimeFromUnix(sunrise, tzOffset);

  if (icon) {
    // OpenWeatherMap icon URL
    weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    weatherIcon.alt = desc;
  } else {
    weatherIcon.src = "";
    weatherIcon.alt = "";
  }

  resultSection.classList.remove("hidden");
}

// ====== Events ======
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  fetchWeatherByCity(city);
});

// allow Enter key
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    fetchWeatherByCity(cityInput.value.trim());
  }
});

// Geolocation button
geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showMessage("Geolocation not supported by this browser.");
    return;
  }
  showMessage("Getting your location...", false);
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    fetchWeatherByCoords(lat, lon);
  }, (err) => {
    console.error(err);
    showMessage("Location permission denied or unavailable.");
  });
});
