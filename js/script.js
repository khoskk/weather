const statusElement = document.getElementById('status');
const spinnerElement = document.getElementById('spinner');
const statusText = document.getElementById('status-text');
const retryButton = document.getElementById('retry-btn');
const forecastElement = document.getElementById('forecast');
const placeName = document.getElementById('place-name');
const currentIcon = document.getElementById('current-icon');
const currentTemp = document.getElementById('current-temp');
const currentText = document.getElementById('current-text');
const currentFeels = document.getElementById('current-feels');
const currentHumidity = document.getElementById('current-humidity');
const currentWind = document.getElementById('current-wind');
const daysElement = document.getElementById('days');

let state = { main: null };

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

function getWeather(code) {
  return weatherCodes[code] || { text: 'Нет данных', icon: 'cloudy' };
}

function getIconSrc(icon) {
  return 'img/icons/' + icon + '.svg';
}

function formatTemp(value) {
  const temp = Math.round(value);
  if (temp > 0) {
    return '+' + temp + '°';
  }
  return String(temp) + '°';
}

function parseDate(isoDate) {
  const parts = isoDate.split('-');
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function getDayName(isoDate, index) {
  if (index === 0) {
    return 'Сегодня';
  }
  if (index === 1) {
    return 'Завтра';
  }
  return weekDays[parseDate(isoDate).getDay()];
}

function formatDate(isoDate) {
  const date = parseDate(isoDate);
  return date.getDate() + ' ' + months[date.getMonth()];
}

function showStatus(text, type) {
  statusText.textContent = text;
  spinnerElement.hidden = type !== 'loading';
  retryButton.hidden = type !== 'error';
  statusElement.classList.toggle('status-error', type === 'error');
  statusElement.hidden = false;
  forecastElement.hidden = true;
}

function renderCurrent(current) {
  const weather = getWeather(current.weather_code);
  currentIcon.src = getIconSrc(weather.icon);
  currentTemp.textContent = formatTemp(current.temperature_2m);
  currentText.textContent = weather.text;
  currentFeels.textContent = 'Ощущается как ' + formatTemp(current.apparent_temperature);
  currentHumidity.textContent = 'Влажность ' + current.relative_humidity_2m + '%';
  currentWind.textContent = 'Ветер ' + Math.round(current.wind_speed_10m) + ' м/с';
}

function renderDays(daily) {
  daysElement.textContent = '';
  daily.time.forEach((isoDate, i) => {
    const weather = getWeather(daily.weather_code[i]);
    const day = createEl('li', 'day');
    const icon = createEl('img', 'day-icon');
    icon.src = getIconSrc(weather.icon);
    icon.alt = '';
    const title = createEl('div', 'day-title');
    title.append(createEl('p', 'day-name', getDayName(isoDate, i)), createEl('p', 'day-date', formatDate(isoDate)));
    const info = createEl('div', 'day-info');
    info.append(
      createEl('p', 'day-temp', formatTemp(daily.temperature_2m_max[i]) + ' / ' +
        formatTemp(daily.temperature_2m_min[i])),
      createEl('p', 'day-text', weather.text)
    );
    if (typeof daily.precipitation_probability_max[i] === 'number') {
      info.append(createEl('p', 'day-rain', 'Осадки ' + daily.precipitation_probability_max[i] + '%'));
    }
    day.append(title, icon, info);
    daysElement.append(day);
  });
}

function renderForecast(place, data) {
  renderCurrent(data.current);
  renderDays(data.daily);
  placeName.textContent = place.name;
  statusElement.hidden = true;
  forecastElement.hidden = false;
}

async function loadForecast() {
  showStatus('Загружаем прогноз...', 'loading');
  try {
    const data = await getForecast(state.main);
    renderForecast(state.main, data);
  } catch (error) {
    showStatus('Не удалось загрузить прогноз. Проверьте подключение к интернету и попробуйте еще раз.', 'error');
  }
}

function requestLocation() {
  showStatus('Определяем местоположение...', 'loading');
  navigator.geolocation.getCurrentPosition((position) => {
    state.main = { name: currentPlaceName, lat: position.coords.latitude, lon: position.coords.longitude };
    loadForecast();
  }, () => {
    showStatus('Не удалось определить местоположение.', 'info');
  }, { timeout: geoTimeout });
}

retryButton.addEventListener('click', loadForecast);

requestLocation();
