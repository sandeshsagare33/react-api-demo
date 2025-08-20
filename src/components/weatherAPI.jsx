import { useState } from "react";
import axios from "axios";

export default function WeatherAPI() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiKey = "ebdb858326c3339a4ed185fd02a8310c"; // ⚠️ Replace with your API key

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // Request metric units directly to avoid manual Kelvin conversion
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city,
      )}&appid=${apiKey}&units=metric`;
      const response = await axios.get(url);
      const data = response.data;

      // m/s → km/h
      const windKmph = data.wind?.speed ? (data.wind.speed * 3.6).toFixed(1) : "-";

      // Unix → Local time
      const sunrise = data.sys?.sunrise
        ? new Date(data.sys.sunrise * 1000).toLocaleTimeString()
        : "-";
      const sunset = data.sys?.sunset
        ? new Date(data.sys.sunset * 1000).toLocaleTimeString()
        : "-";

      setWeather({
        name: data.name,
        country: data.sys?.country,
        desc: data.weather?.[0]?.description ?? "-",
        icon: data.weather?.[0]?.icon ?? null,
        temp: data.main?.temp?.toFixed(1) ?? "-",
        feels: data.main?.feels_like?.toFixed(1) ?? "-",
        max: data.main?.temp_max?.toFixed(1) ?? "-",
        min: data.main?.temp_min?.toFixed(1) ?? "-",
        pressure: data.main?.pressure ?? "-",
        humidity: data.main?.humidity ?? "-",
        wind: windKmph,
        lon: data.coord?.lon ?? "-",
        lat: data.coord?.lat ?? "-",
        visibility: data.visibility ? (data.visibility / 1000).toFixed(1) : "-",
        sunrise,
        sunset,
      });
    } catch (err) {
      console.error("Error fetching weather:", err);
      setWeather(null);
      setError(
        err.response?.data?.message
          ? `API: ${err.response.data.message}`
          : "Network or API error",
      );
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") fetchWeather();
  };

  return (
    <div className="h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white flex items-center justify-center">
      <div className="w-full max-w-4xl p-6 overflow-auto">
        <h2 className="text-3xl font-extrabold text-yellow-400 mb-6 tracking-tight text-center">
          🌤 Current Weather
        </h2>

        {/* Search Bar */}
        <div className="w-full max-w-xl mx-auto mb-6">
          <div className="flex shadow-sm rounded-lg overflow-hidden">
            <input
              type="text"
              className="flex-1 px-4 py-3 bg-white/90 text-gray-900 placeholder-gray-500 focus:outline-none"
              placeholder="Enter city name (e.g., London)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={onKeyDown}
            />
            <button
              onClick={fetchWeather}
              disabled={loading}
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-5 py-3 font-semibold flex items-center gap-2"
            >
              {loading ? (
                <svg
                  className="w-5 h-5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
              ) : (
                "Search"
              )}
            </button>
          </div>
          {error && (
            <div className="mt-3 text-sm text-red-300 bg-red-900/30 p-3 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Weather Card */}
        {weather && (
          <div className="bg-gradient-to-br from-gray-800/80 to-gray-700/60 rounded-2xl shadow-2xl w-full p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="flex-1 flex items-center gap-6">
                <div className="flex flex-col items-center justify-center w-40">
                  {weather.icon ? (
                    <img
                      src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`}
                      alt={weather.desc}
                      className="w-28 h-28"
                    />
                  ) : (
                    <div className="text-6xl">🌤</div>
                  )}
                  <div className="mt-2 text-sm text-gray-300 uppercase">
                    {weather.desc}
                  </div>
                </div>

                <div className="flex flex-col">
                  <div className="text-6xl font-extrabold text-white">
                    {weather.temp}°
                    <span className="text-xl font-medium ml-2">C</span>
                  </div>
                  <div className="mt-1 text-gray-300">
                    Feels like {weather.feels}°C
                  </div>
                  <div className="mt-3 text-sm text-yellow-300">
                    {weather.name}, {weather.country}
                  </div>
                </div>
              </div>

              <div className="w-full md:w-1/2 lg:w-2/5">
                <div className="grid grid-cols-2 gap-3 text-sm text-gray-200">
                  <div className="bg-white/5 p-3 rounded">
                    Max: {weather.max}°C
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Min: {weather.min}°C
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Humidity: {weather.humidity}%
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Pressure: {weather.pressure} hPa
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Wind: {weather.wind} km/h
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Visibility: {weather.visibility} km
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Sunrise: {weather.sunrise}
                  </div>
                  <div className="bg-white/5 p-3 rounded">
                    Sunset: {weather.sunset}
                  </div>
                  <div className="bg-white/5 p-3 rounded">Lat: {weather.lat}</div>
                  <div className="bg-white/5 p-3 rounded">Lon: {weather.lon}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
