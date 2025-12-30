const API_KEY = "64dc5a625393d12c283edfde8976d337";

const searchInput = document.getElementById("search");
const cityName = document.querySelector(".city-name span");
const todayDate = document.getElementById("today-date");
const temperatureEl = document.querySelector(".now-temperature");
const weatherIcon = document.getElementById("weather-icon");
const weatherText = document.getElementById("weather-text");
const windEl = document.querySelector(".wind .value");
const humidityEl = document.querySelector(".humidity .value");
const feelsLikeEl = document.querySelector(".feels-like .value");
const rainEl = document.querySelector(".rain .value");
const hourlyCards = document.querySelector(".hourly-cards");
const dailyCards = document.querySelector(".daily-cards");


const iconMap = {
    Clear: "../icons/sunrise.png",
    Clouds: "../icons/cloud.png",
    Rain: "../icons/rain-drops.png",
    Snow: "../icons/snowing.png",
    Thunderstorm: "../icons/thunderstorm.png",
    Drizzle: "../icons/drizzle.png",
    Mist: "../icons/mist.png"
};

todayDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long"
});

getWeather("Tbilisi");

searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        getWeather(searchInput.value.trim());
    }
});

async function getWeather(city) {
    if (!city) return;

    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
        );

        if (!res.ok) throw new Error("City not found");

        const data = await res.json();
        updateCurrentWeather(data);
        getForecast(city);

    } catch (err) {
        alert(err.message);
    }
}

function updateCurrentWeather(data) {
    cityName.textContent = data.name;
    temperatureEl.textContent = `${Math.round(data.main.temp)}°`;

    const mainWeather = data.weather[0].main;
    weatherIcon.src = iconMap[mainWeather] || "../icons/default.png";
    weatherText.textContent = data.weather[0].description;

    windEl.textContent = `${data.wind.speed} km/h`;
    humidityEl.textContent = `${data.main.humidity}%`;
    feelsLikeEl.textContent = `${Math.round(data.main.feels_like)}°`;
    rainEl.textContent = `${data.rain?.["1h"] || 0} mm`;
}

async function getForecast(city) {
    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
    );

    if (!res.ok) return;
    const data = await res.json();

    render24Hours(data.list);
    render5Days(data.list);
}

function render24Hours(list) {
    hourlyCards.innerHTML = "";

    list.slice(0, 8).forEach(item => {
        const time = new Date(item.dt_txt).getHours();
        const mainWeather = item.weather[0].main;
        const icon = iconMap[mainWeather] || "../icons/default.png";
        const temp = Math.round(item.main.temp);

        hourlyCards.innerHTML += `
            <div class="hour-card">
                <div>${time}:00</div>
                <img src="${icon}" alt="${mainWeather}">
                <div>${temp}°</div>
            </div>
        `;
    });
}

function render5Days(list) {
    dailyCards.innerHTML = "";

    const daily = list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);

    daily.forEach(item => {
        const dayName = new Date(item.dt_txt).toLocaleDateString("en-US", {
            weekday: "long"
        });

        const mainWeather = item.weather[0].main;
        const icon = iconMap[mainWeather] || "../icons/default.png";
        const temp = Math.round(item.main.temp);

        dailyCards.innerHTML += `
            <div class="day-card">
                <span>${dayName}</span>
                <img src="${icon}" alt="${mainWeather}">
                <strong>${temp}°</strong>
            </div>
        `;
    });
}