const statusElement = document.getElementById('status');
const spinnerElement = document.getElementById('spinner');
const statusText = document.getElementById('status-text');
const retryButton = document.getElementById('retry-btn');
const forecastElement = document.getElementById('forecast');
const placeName = document.getElementById('place-name');
const placeRegion = document.getElementById('place-region');
const currentIcon = document.getElementById('current-icon');
const currentTemp = document.getElementById('current-temp');
const currentText = document.getElementById('current-text');
const currentFeels = document.getElementById('current-feels');
const currentHumidity = document.getElementById('current-humidity');
const currentWind = document.getElementById('current-wind');
const daysElement = document.getElementById('days');
const cityModal = document.getElementById('city-modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const cityForm = document.getElementById('city-form');
const cityField = document.getElementById('city-field');
const cityInput = document.getElementById('city-input');
const suggestionsElement = document.getElementById('suggestions');
const cityError = document.getElementById('city-error');
const submitButton = document.getElementById('submit-btn');
const cancelButton = document.getElementById('cancel-btn');

let state = { main: null };
let chosenCity = null;
let searchTimer = null;
let searchId = 0;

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
  placeRegion.textContent = place.region || '';
  placeRegion.hidden = !place.region;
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

function showCityForm(text) {
  showStatus('Укажите город, чтобы увидеть прогноз.', 'info');
  openCityForm(text + ' Введите город, чтобы получить прогноз.');
}

function requestLocation() {
  if (!navigator.geolocation) {
    showCityForm('Ваш браузер не поддерживает геолокацию.');
    return;
  }
  showStatus('Определяем местоположение...', 'loading');
  const timer = setTimeout(() => {
    showCityForm('Не удалось определить местоположение.');
  }, geoTimeout);
  navigator.geolocation.getCurrentPosition((position) => {
    clearTimeout(timer);
    if (state.main !== null) {
      return;
    }
    closeCityForm();
    state.main = { name: currentPlaceName, lat: position.coords.latitude, lon: position.coords.longitude };
    loadForecast();
  }, (error) => {
    clearTimeout(timer);
    if (state.main !== null || !cityModal.hidden) {
      return;
    }
    let text = 'Не удалось определить местоположение.';
    if (error.code === error.PERMISSION_DENIED) {
      text = 'Доступ к геопозиции запрещен.';
    }
    showCityForm(text);
  }, { timeout: geoTimeout });
}

function setCityError(text) {
  cityError.textContent = text;
  cityError.hidden = text === '';
  cityInput.classList.toggle('city-input-error', text !== '');
}

function hideSuggestions() {
  suggestionsElement.hidden = true;
  suggestionsElement.textContent = '';
}

function showSuggestionsMessage(text) {
  suggestionsElement.textContent = '';
  suggestionsElement.append(createEl('li', 'suggestions-message', text));
  suggestionsElement.hidden = false;
}

function chooseCity(city) {
  chosenCity = city;
  cityInput.value = city.name;
  stopSearch();
  setCityError('');
  cityInput.focus();
}

function renderSuggestions(cities) {
  suggestionsElement.textContent = '';
  cities.forEach((city) => {
    const item = createEl('li', 'suggestions-item');
    const button = createEl('button', 'suggestion');
    button.type = 'button';
    button.append(createEl('span', 'suggestion-name', city.name), createEl('span', 'suggestion-region', city.region));
    button.addEventListener('click', () => {
      chooseCity(city);
    });
    item.append(button);
    suggestionsElement.append(item);
  });
  suggestionsElement.hidden = false;
}

async function findSuggestions(text) {
  searchId++;
  const id = searchId;
  showSuggestionsMessage('Поиск...');
  try {
    const cities = await searchCities(text);
    if (id !== searchId) {
      return;
    }
    if (cities.length === 0) {
      showSuggestionsMessage('Город не найден');
      return;
    }
    renderSuggestions(cities);
  } catch (error) {
    if (id !== searchId) {
      return;
    }
    showSuggestionsMessage('Не удалось загрузить список городов');
  }
}

function stopSearch() {
  clearTimeout(searchTimer);
  searchId++;
  hideSuggestions();
}

function openCityForm(text) {
  cityForm.reset();
  chosenCity = null;
  stopSearch();
  setCityError('');
  modalTitle.textContent = 'Укажите ваш город';
  modalText.textContent = text;
  modalText.hidden = text === '';
  cancelButton.hidden = true;
  cityModal.hidden = false;
  cityInput.focus();
}

function closeCityForm() {
  stopSearch();
  cityModal.hidden = true;
}

async function findCity(text) {
  const cities = await searchCities(text);
  const name = text.toLowerCase();
  return cities.find((city) => city.name.toLowerCase() === name) || null;
}

function addPlace(city) {
  state.main = { id: city.id, name: city.name, region: city.region, lat: city.lat, lon: city.lon };
  closeCityForm();
  loadForecast();
}

async function submitCity(event) {
  event.preventDefault();
  const text = cityInput.value.trim();
  stopSearch();
  if (text === '') {
    setCityError('Введите название города');
    return;
  }

  let city = chosenCity;
  if (city === null) {
    submitButton.disabled = true;
    try {
      city = await findCity(text);
    } catch (error) {
      setCityError('Не удалось проверить город. Попробуйте еще раз');
      return;
    } finally {
      submitButton.disabled = false;
    }
    if (cityModal.hidden || cityInput.value.trim() !== text) {
      return;
    }
    if (city === null) {
      setCityError('Город не найден. Проверьте название');
      return;
    }
  }

  addPlace(city);
}

cityInput.addEventListener('input', () => {
  chosenCity = null;
  setCityError('');
  clearTimeout(searchTimer);
  const text = cityInput.value.trim();
  if (text.length < searchMinLength) {
    searchId++;
    hideSuggestions();
    return;
  }
  searchTimer = setTimeout(() => {
    findSuggestions(text);
  }, searchDelay);
});

document.addEventListener('click', (event) => {
  if (!cityField.contains(event.target)) {
    hideSuggestions();
  }
});

cityForm.addEventListener('submit', submitCity);
retryButton.addEventListener('click', loadForecast);

requestLocation();
