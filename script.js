
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

// Convert weather codes into descriptions and icons
function getWeatherInfo(code) {
    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "❄️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "🌨️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Thunderstorm", "⛈️"]
    };

    return weather[code] || ["Unknown Weather", "🌤️"];
}

// Search weather by city
async function getWeather(city) {

    try {
        message.textContent = "Loading weather...";
        weatherSection.classList.add("hidden");

        // Step 1: Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);
        const data = await weatherResponse.json();

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        // Step 3: Display current weather
        const current = data.current;

        const info = getWeatherInfo(current.weather_code);

        document.getElementById("cityName").textContent =
            `${location.name}, ${location.country}`;

        document.getElementById("date").textContent =
            new Date(current.time).toLocaleString();

        document.getElementById("weatherIcon").textContent =
            info[1];

        document.getElementById("temperature").textContent =
            `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("description").textContent =
            info[0];

        document.getElementById("feelsLike").textContent =
            `Feels like ${Math.round(current.apparent_temperature)}°C`;

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("rain").textContent =
            `${current.precipitation} mm`;

        // Step 4: Display 5-day forecast
        const forecast = document.getElementById("forecast");
        forecast.innerHTML = "";

        for (let i = 0; i < data.daily.time.length; i++) {

            const dayInfo = getWeatherInfo(data.daily.weather_code[i]);

            const day = new Date(
                data.daily.time[i] + "T00:00:00"
            );

            const dayName = day.toLocaleDateString("en-US", {
                weekday: "short"
            });

            const card = document.createElement("div");
            card.className = "forecast-card";

            card.innerHTML = `
                <h3>${dayName}</h3>
                <div class="icon">${dayInfo[1]}</div>
                <p>${dayInfo[0]}</p>
                <p><strong>${Math.round(data.daily.temperature_2m_max[i])}°</strong> /
                ${Math.round(data.daily.temperature_2m_min[i])}°</p>
            `;

            forecast.appendChild(card);
        }

        weatherSection.classList.remove("hidden");
        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;
        weatherSection.classList.add("hidden");

    }
}

// Search button
searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    getWeather(city);
});

// Search using Enter key
cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});

// Load default city
getWeather("Dehradun");
