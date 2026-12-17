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
    localWeather = current;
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
        queueReaction({...current,weather_code:daily.weather_code[i],is_day:1});
        statusLine.textContent = city.name + " · " + date + " · " + description + " · " + range;
      };
      forecast.append(day);
    });
    queueReaction(current);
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

let localWeather;
let pendingWeather;
let weatherDelay;
let showTimer;
let performanceEffect;
let lastWeatherShow = 0;
const reactions = {
  Clear: ["Shades on!", "shades", ["0 0", "0 -14px", "0 0", "0 -6px", "0 0"]],
  Night: ["One more shooting star…", "stars", ["0 0","0 -24px","0 -28px","0 0"]],
  "Partly cloudy": ["My own little cloud!", "puff", ["0 0","-28px -14px","22px -8px","0 0"]],
  Cloudy: ["Cloud surfing!", "surf", ["0 0","-55px -32px","12px -50px","0 0"]],
  Fog: ["Anybody seen my feet?", "mist", ["0 0","-30px 0","-16px 0","0 0"]],
  Drizzle: ["Tiny drops. Tiny hops.", "umbrella", ["0 0","-16px -26px","-32px 0","-16px -18px","0 0"]],
  Rain: ["I asked for a lift, but…", "umbrella"],
  Snow: ["I caught one on my nose!", "flakes", ["0 0","-24px 0","-24px -24px","-24px 0","0 0"]],
  Thunderstorms: ["Thunder! Where’s my blanket?", "bolt", ["0 0","0 -44px","-12px 0","6px 0","-5px 0","0 0"]],
  Wind: ["Hang on, scarf!", "stream", ["0 0","-32px -8px","-60px 0","-10px 0","0 0"]]
};
function endWeatherShow() {
  clearTimeout(showTimer);
  if (!performanceEffect) return;
  if (player.querySelector(".umbrella") && !reduced.matches && !document.hidden && Math.random()<.65)
    mind.queue("rainCrash","I think I dented that button.");
  performanceEffect.cancel();
  performanceEffect = null;
  breeze = 0;
  player.querySelector(".gear")?.remove();
  player.classList.remove("outdoors");
  hint.hidden = true;
  pose = "idle";
  draw();
  schedule();
}
function queueReaction(reading) {
  pendingWeather = reading;
  clearTimeout(weatherDelay);
  weatherDelay = setTimeout(playWeather,450);
}
function playWeather(arrived=false) {
  const reading = pendingWeather;
  const rect = conditions.getBoundingClientRect();
  if (document.querySelector("#atlas[open]") || reduced.matches || !reading || rect.top < 0 || rect.bottom > innerHeight || document.hidden || gallery.open) return;
  if (touring || pose === "hang" || eclipseController || performing() || fallen) {
    weatherDelay = setTimeout(playWeather,500);
    return;
  }
  if (!arrived) {
    clearTimeout(timer);
    clearTimeout(arrival);
    resetStage();
    setSmall(true);
    const duration=place(rect.right-96,rect.top+4,false,"idle",true);
    weatherDelay=setTimeout(()=>playWeather(true),duration+80);
    schedule(duration+400);
    return;
  }
  if (route) {
    weatherDelay=setTimeout(()=>playWeather(true),100);
    return;
  }
  pendingWeather = null;
  lastWeatherShow = Date.now();
  endWeatherShow();
  resetStage();
  clearTimeout(timer);
  clearTimeout(arrival);
  clearTimeout(scrollTimer);
  let kind = sky(reading.weather_code);
  const wind = reading.wind_speed_10m;
  breeze = Math.min(wind*22,1000);
  if (wind >= 30 && ["Clear","Partly cloudy","Cloudy"].includes(kind)) kind = "Wind";
  if (kind === "Clear" && !reading.is_day) kind = "Night";
  const [line,gear,steps] = reactions[kind];
  const flying = kind === "Rain" || (kind === "Drizzle" && wind >= 20);
  player.classList.add("small","outdoors");
  home = false;

  sprite.canvas.style.scale = "1";
  pose = gear === "umbrella" ? "cast" : "idle";
  speak(line);
  const accessory = document.createElement("span");
  accessory.className = "gear " + gear;
  accessory.setAttribute("aria-hidden","true");
  accessory.textContent = {stars:"✦ · ✧",flakes:"❄  ❄  ❄",bolt:"ϟ",stream:"≋ ≋"}[gear] || "";
  player.append(accessory);
  const lift = Math.min(y-40,64+wind*2);
  const path = flying ? [
    {translate:"0 0",rotate:"0deg",offset:0},
    {translate:"0 0",rotate:"0deg",offset:.28},
    {translate:"-22px -12px",rotate:"-12deg",offset:.38},
    {translate:(-x-110)+"px -"+lift+"px",rotate:"-32deg",offset:.61,opacity:1},
    {translate:(-x-110)+"px 0",opacity:0,offset:.62},
    {translate:(innerWidth-x+100)+"px -50px",opacity:0,offset:.63},
    {translate:(innerWidth-x+100)+"px -50px",opacity:1,offset:.64},
    {translate:"-8px 4px",rotate:"8deg",offset:.93},
    {translate:"0 0",rotate:"0deg"}
  ] : steps.map((translate,i) => ({
    translate,rotate: (i===0 || i===steps.length-1 ? 0 : i%2 ? -9 : 9)+"deg",
    opacity:kind==="Fog" && i===1 ? .12 : 1
  }));
  const duration = flying ? clamp(5450-wind*12,4600,5450) : 3850;
  performanceEffect = player.animate(reduced.matches ? [{opacity:1},{opacity:1}] : path,
    {duration,easing:"linear"});
  showTimer = setTimeout(endWeatherShow,duration);
}
window.addEventListener("scroll", () => {
  if (performanceEffect) return;
  if (pendingWeather || (localWeather && Date.now()-lastWeatherShow > 45000)) {
    queueReaction(pendingWeather || localWeather);
  }
},{passive:true});
for (const event of ["pointerdown","keydown","pip-layout","visibilitychange"]) {
  window.addEventListener(event,endWeatherShow,true);
}

reduced.addEventListener("change", () => {
  if (!reduced.matches) return;
  clearTimeout(weatherDelay);
  endWeatherShow();
});
