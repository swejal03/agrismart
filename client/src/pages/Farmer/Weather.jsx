
import React, { useState } from "react";
import "./Weather.css";

const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const WEATHER_STORAGE_KEY = "agriSmartFarmerWeather";

const weatherDescriptions = {
  0: ["Clear Sky", "bi-sun"],
  1: ["Mainly Clear", "bi-sun"],
  2: ["Partly Cloudy", "bi-cloud-sun"],
  3: ["Overcast", "bi-clouds"],
  45: ["Foggy", "bi-cloud-fog"],
  48: ["Foggy", "bi-cloud-fog"],
  51: ["Light Drizzle", "bi-cloud-drizzle"],
  53: ["Drizzle", "bi-cloud-drizzle"],
  55: ["Heavy Drizzle", "bi-cloud-drizzle"],
  61: ["Light Rain", "bi-cloud-rain"],
  63: ["Moderate Rain", "bi-cloud-rain"],
  65: ["Heavy Rain", "bi-cloud-rain"],
  71: ["Light Snow", "bi-cloud-snow"],
  73: ["Snow", "bi-cloud-snow"],
  75: ["Heavy Snow", "bi-cloud-snow"],
  80: ["Rain Showers", "bi-cloud-rain"],
  81: ["Moderate Showers", "bi-cloud-rain"],
  82: ["Heavy Showers", "bi-cloud-rain"],
  95: ["Thunderstorm", "bi-cloud-lightning-rain"],
  96: ["Thunderstorm", "bi-cloud-lightning-rain"],
  99: ["Heavy Thunderstorm", "bi-cloud-lightning-rain"]
};

const getWeatherInfo = (code) =>
  weatherDescriptions[code] || ["Weather Conditions", "bi-cloud"];

const Weather = () => {
  const [city, setCity] = useState("");
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchWeather = async (event) => {
    event.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setWeather(null);

      const geoResponse = await fetch(
        `${GEOCODING_API}?name=${encodeURIComponent(city.trim())}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("Unable to search for this location.");
      }

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please check the city name.");
      }

      const place = geoData.results[0];

      const params = new URLSearchParams({
        latitude: place.latitude,
        longitude: place.longitude,
        current:
          "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m",
        daily:
          "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset",
        timezone: "auto",
        forecast_days: "7"
      });

      const weatherResponse = await fetch(`${WEATHER_API}?${params}`);

      if (!weatherResponse.ok) {
        throw new Error("Unable to fetch weather information.");
      }

      const weatherData = await weatherResponse.json();

      setLocation(place);
      setWeather(weatherData);

      // Save current weather for the Farmer Dashboard
      const current = weatherData.current;
      const info = getWeatherInfo(current.weather_code);

      const dashboardWeather = {
        city: place.name,
        state: place.admin1 || "",
        country: place.country || "",
        temperature: Math.round(current.temperature_2m),
        description: info[0],
        icon: info[1],
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(
        WEATHER_STORAGE_KEY,
        JSON.stringify(dashboardWeather)
      );

      // Notify dashboard if it is listening in the same tab
      window.dispatchEvent(
        new Event("agriSmartWeatherUpdated")
      );

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const formatDay = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      weekday: "short"
    });

  const formatTime = (date) =>
    date
      ? new Date(date).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit"
        })
      : "--";

  const current = weather?.current;
  const daily = weather?.daily;

  const currentInfo = current
    ? getWeatherInfo(current.weather_code)
    : null;

  return (
    <div className="farmer-weather-page">
      <div className="weather-heading">
        <div>
          <span className="weather-eyebrow">
            <i className="bi bi-cloud-sun"></i> FARMER WEATHER CENTER
          </span>
          <h2>Weather Forecast</h2>
          <p>
            Stay updated with weather conditions and plan your farming
            activities wisely.
          </p>
        </div>
        <div className="weather-heading-icon">
          <i className="bi bi-cloud-sun"></i>
        </div>
      </div>

      <div className="weather-search-card">
        <form onSubmit={searchWeather} className="weather-search-form">
          <div className="weather-search-input">
            <i className="bi bi-geo-alt"></i>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name (e.g. Kolhapur)"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm"></span>
                Searching...
              </>
            ) : (
              <>
                <i className="bi bi-search"></i> Check Weather
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="weather-error">
            <i className="bi bi-exclamation-circle"></i> {error}
          </div>
        )}
      </div>

      {!weather && !loading && (
        <div className="weather-empty">
          <i className="bi bi-cloud-sun"></i>
          <h4>Check Your Local Weather</h4>
          <p>
            Enter your city name above to view current weather and a
            7-day forecast for your farming location.
          </p>
        </div>
      )}

      {loading && (
        <div className="weather-loading">
          <div className="spinner-border text-success"></div>
          <p>Getting the latest weather information...</p>
        </div>
      )}

      {weather && current && (
        <>
          <div className="weather-location">
            <i className="bi bi-geo-alt-fill"></i>
            <div>
              <h5>
                {location.name}
                {location.admin1 ? `, ${location.admin1}` : ""}
              </h5>
              <span>{location.country}</span>
            </div>
          </div>

          <div className="current-weather-card">
            <div className="current-weather-main">
              <div>
                <span className="current-label">CURRENT WEATHER</span>
                <h1>{Math.round(current.temperature_2m)}°C</h1>
                <h4>{currentInfo[0]}</h4>
                <p>
                  Feels like {Math.round(current.apparent_temperature)}°C
                </p>
              </div>

              <i className={`bi ${currentInfo[1]} current-weather-icon`}></i>
            </div>

            <div className="current-weather-footer">
              <span>
                <i className="bi bi-clock"></i>
                Updated: {formatTime(current.time)}
              </span>
              <span>
                <i className="bi bi-globe"></i>
                {weather.timezone}
              </span>
            </div>
          </div>

          <div className="weather-section-title">
            <div>
              <h4>Weather Details</h4>
              <p>Current atmospheric conditions</p>
            </div>
          </div>

          <div className="weather-stats-grid">
            <div className="weather-stat-card">
              <div className="weather-stat-icon humidity">
                <i className="bi bi-droplet-half"></i>
              </div>
              <span>Humidity</span>
              <h3>{current.relative_humidity_2m}%</h3>
            </div>

            <div className="weather-stat-card">
              <div className="weather-stat-icon wind">
                <i className="bi bi-wind"></i>
              </div>
              <span>Wind Speed</span>
              <h3>{current.wind_speed_10m} <small>km/h</small></h3>
            </div>

            <div className="weather-stat-card">
              <div className="weather-stat-icon rain">
                <i className="bi bi-cloud-rain"></i>
              </div>
              <span>Rainfall</span>
              <h3>{current.rain} <small>mm</small></h3>
            </div>

            <div className="weather-stat-card">
              <div className="weather-stat-icon temperature">
                <i className="bi bi-thermometer-half"></i>
              </div>
              <span>Precipitation</span>
              <h3>{current.precipitation} <small>mm</small></h3>
            </div>
          </div>

          <div className="weather-section-title forecast-title">
            <div>
              <h4>7-Day Weather Forecast</h4>
              <p>Plan your farming activities for the coming days</p>
            </div>
            <span className="forecast-badge">
              <i className="bi bi-calendar3"></i> Weekly Forecast
            </span>
          </div>

          <div className="forecast-grid">
            {daily.time.map((date, index) => {
              const info = getWeatherInfo(daily.weather_code[index]);

              return (
                <div className="forecast-card" key={date}>
                  <h6>{index === 0 ? "Today" : formatDay(date)}</h6>
                  <span className="forecast-date">{date}</span>
                  <i className={`bi ${info[1]} forecast-icon`}></i>
                  <p>{info[0]}</p>

                  <div className="forecast-temperatures">
                    <strong>
                      {Math.round(daily.temperature_2m_max[index])}°
                    </strong>
                    <span>
                      {Math.round(daily.temperature_2m_min[index])}°
                    </span>
                  </div>

                  <div className="forecast-rain">
                    <i className="bi bi-droplet"></i>
                    {daily.precipitation_probability_max[index]}% rain chance
                  </div>
                  <div className="forecast-rainfall">
                    {daily.precipitation_sum[index]} mm rainfall
                  </div>
                </div>
              );
            })}
          </div>

          <div className="weather-sun-card">
            <div>
              <i className="bi bi-sunrise"></i>
              <span>Sunrise</span>
              <strong>{formatTime(daily.sunrise[0])}</strong>
            </div>
            <div>
              <i className="bi bi-sunset"></i>
              <span>Sunset</span>
              <strong>{formatTime(daily.sunset[0])}</strong>
            </div>
          </div>

          <div className="weather-farming-note">
            <i className="bi bi-info-circle-fill"></i>
            <div>
              <strong>Farming Reminder</strong>
              <p>
                Use the forecast as a planning aid. Check local field
                conditions and official agricultural advisories before
                making irrigation or pesticide decisions.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;
