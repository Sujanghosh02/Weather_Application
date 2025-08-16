const API_KEY = "01c41f51b27aacc52a0d21bb607a92e2";

const currDate = document.querySelector("#today-date");
const currTemp = document.querySelector("#current-temp");
const weatherDesc = document.querySelector("#weather-desc");
const currHumidity = document.querySelector("#humidity");
const currWind = document.querySelector("#wind");
const currPrecipitation = document.querySelector("#precipitation");
const currUvindex = document.querySelector("#uv-index");
const currFleesLike = document.querySelector("#feels-like");
const currChanceRain = document.querySelector("#chance-rain");
const currSunrise = document.querySelector("#sunrise");
const currSunset = document.querySelector("#sunset");
const placeName = document.querySelector("#place-name");

// Display today's date
currDate.textContent = new Date().toDateString();

function getDeviceLocationWeather() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(success, error);
  } else {
    alert("Geolocation not supported by your browser");
  }
}

async function success(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  try {
    // Current weather
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();

    // Update left panel
    placeName.textContent = data.name;
    currTemp.textContent = `${Math.round(data.main.temp)}°C`;
    weatherDesc.innerHTML = `<i class="fa-solid fa-cloud"></i> ${data.weather[0].description}`;
    currHumidity.textContent = `${data.main.humidity}%`;
    currWind.textContent = `${data.wind.speed} km/h`;
    currFleesLike.textContent = `${Math.round(data.main.feels_like)}°C`;

    // Sunrise / Sunset
    const sunriseTime = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sunsetTime = new Date(data.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    currSunrise.textContent = `🌅 ${sunriseTime}`;
    currSunset.textContent = `🌇 ${sunsetTime}`;

    // Forecast for upcoming hours
    fetchHourlyForecast(lat, lon);
  } catch (err) {
    console.error("Error fetching weather data:", err);
  }
}

async function fetchHourlyForecast(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();

    // Take next 6 hours forecast
    const hours = data.list.slice(0, 6);
    const labels = hours.map(item => {
      let time = new Date(item.dt * 1000);
      return `${time.getHours()}:00`;
    });
    const temps = hours.map(item => item.main.temp);

    // Chance of rain (pop = probability of precipitation)
    const rainChances = hours.map(item => Math.round(item.pop * 100));
    currChanceRain.textContent = `${rainChances[0]}%`;

    // Precipitation (rain volume if available)
    currPrecipitation.textContent = data.list[0].rain ? `${data.list[0].rain["3h"]} mm` : "0 mm";

    // UV index is not in forecast API, so showing "N/A"
    currUvindex.textContent = "N/A";

    // Chart.js
    const ctx = document.getElementById("hourlyChart").getContext("2d");
    new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Temperature (°C)",
            data: temps,
            borderColor: "blue",
            backgroundColor: "rgba(0,123,255,0.3)",
            fill: true,
            tension: 0.3,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        }
      }
    });

  } catch (err) {
    console.error("Error fetching forecast:", err);
  }
}

function error(err) {
  console.error("Geolocation error:", err);
  alert("Unable to fetch location.");
}

// Start
getDeviceLocationWeather();
