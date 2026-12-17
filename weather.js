const weather = document.querySelector("#weather");
const statusLine = weather.querySelector("#weather-status");
const locations = weather.querySelector("#locations");
const forecast = weather.querySelector("#forecast");
const conditions = weather.querySelector("#conditions");
let request;
function sky(code) {
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code >= 95) return "Thunderstorms";
  if ((code >= 71 && code <= 77) || code >= 85) return "Snow";
  return code <= 57 ? "Drizzle" : "Rain";
}
async function query(url, render) {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  const timeout = setTimeout(() => controller.abort(),12000);
  statusLine.textContent = "Checking the sky…";
  try {
    const response = await fetch(url,{signal:controller.signal});
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (request === controller) render(data);
  } catch {
    if (request === controller) statusLine.textContent = "Weather unavailable. Search again to retry.";
  } finally {
    clearTimeout(timeout);
  }
}
function showCity(city) {
  locations.replaceChildren();
  const params = new URLSearchParams({
    latitude:city.latitude, longitude:city.longitude, timezone:"auto",
    current:"temperature_2m,weather_code,is_day,wind_speed_10m,relative_humidity_2m",
    daily:"weather_code,temperature_2m_max,temperature_2m_min",forecast_days:5
  });
  query("https://api.open-meteo.com/v1/forecast?" + params, ({current,daily}) => {
    const label = sky(current.weather_code);
    weather.dataset.sky = label;
    const object = current.is_day ? "sun" : "moon";
    const orb = weather.querySelector(".orb");
    orb.title = "Let Pip cover the " + object;
    orb.setAttribute("aria-label",orb.title);
    weather.classList.toggle("night",!current.is_day);
    statusLine.textContent = city.name + ", " + city.country + " · " + current.time.slice(11) + " local";
    const temp = document.createElement("strong");
    temp.textContent = Math.round(current.temperature_2m) + "°C";
    conditions.replaceChildren(temp, label + " · " + current.relative_humidity_2m + "% humidity · " + current.wind_speed_10m + " km/h wind");
    forecast.replaceChildren();
    daily.time.forEach((date,i) => {
      const day = document.createElement("button");
      const name = i ? new Date(date+"T12:00:00").toLocaleDateString("en",{weekday:"short"}) : "Today";
      const range = Math.round(daily.temperature_2m_max[i]) + "° / " + Math.round(daily.temperature_2m_min[i]) + "°";
      const description = sky(daily.weather_code[i]);
      day.textContent = name + "\n" + range;
      day.dataset.pip = name + " · " + description + " · " + range;
      day.onclick = () => {
        statusLine.textContent = city.name + " · " + date + " · " + description + " · " + range;
      };
      forecast.append(day);
    });
    weather.dataset.pip = label + " in " + city.name + (current.temperature_2m > 28 ? ". Scarf off!" : ". Scarf stays!");
  });
}
weather.querySelector("form").onsubmit = event => {
  event.preventDefault();
  const term = weather.querySelector("input").value.trim();
  locations.replaceChildren();
  if (term.length < 2) {
    statusLine.textContent = "Enter at least two letters.";
    return;
  }
  query("https://geocoding-api.open-meteo.com/v1/search?count=5&name="+encodeURIComponent(term),({results=[]}) => {
    if (results.length === 1) return showCity(results[0]);
    statusLine.textContent = results.length ? "Choose a location" : "City not found. Try another spelling.";
    for (const city of results) {
      const option = document.createElement("button");
      option.textContent = [city.name,city.admin1,city.country].filter(Boolean).join(", ");
      option.onclick = () => showCity(city);
      locations.append(option);
    }
  });
};
const observer = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    observer.disconnect();
    if (!request) showCity({name:"Lagos",country:"Nigeria",latitude:6.52,longitude:3.38});
  }
},{rootMargin:"400px"});
observer.observe(weather);
