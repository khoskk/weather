const forecastUrl = 'https://api.open-meteo.com/v1/forecast';
const geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search';
const stateKey = 'weather-state';
const currentPlaceName = 'Текущее местоположение';
const currentFields = 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code';
const dailyFields = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max';
const forecastDays = 3;
const searchCount = 10;
const searchDelay = 300;
const searchMinLength = 2;
const suggestionsLimit = 5;
const cityFeatureCode = 'PPL';
const geoTimeout = 10000;

const weatherCodes = {
  0: { text: 'Ясно', icon: 'clear' },
  1: { text: 'Преимущественно ясно', icon: 'partly' },
  2: { text: 'Переменная облачность', icon: 'partly' },
  3: { text: 'Пасмурно', icon: 'cloudy' },
  45: { text: 'Туман', icon: 'fog' },
  48: { text: 'Туман с изморозью', icon: 'fog' },
  51: { text: 'Слабая морось', icon: 'rain' },
  53: { text: 'Морось', icon: 'rain' },
  55: { text: 'Сильная морось', icon: 'rain' },
  56: { text: 'Ледяная морось', icon: 'rain' },
  57: { text: 'Сильная ледяная морось', icon: 'rain' },
  61: { text: 'Небольшой дождь', icon: 'rain' },
  63: { text: 'Дождь', icon: 'rain' },
  65: { text: 'Сильный дождь', icon: 'rain' },
  66: { text: 'Ледяной дождь', icon: 'rain' },
  67: { text: 'Сильный ледяной дождь', icon: 'rain' },
  71: { text: 'Небольшой снег', icon: 'snow' },
  73: { text: 'Снег', icon: 'snow' },
  75: { text: 'Сильный снег', icon: 'snow' },
  77: { text: 'Небольшой снег', icon: 'snow' },
  80: { text: 'Небольшой ливень', icon: 'rain' },
  81: { text: 'Ливень', icon: 'rain' },
  82: { text: 'Сильный ливень', icon: 'rain' },
  85: { text: 'Снегопад', icon: 'snow' },
  86: { text: 'Сильный снегопад', icon: 'snow' },
  95: { text: 'Гроза', icon: 'storm' },
  96: { text: 'Гроза с градом', icon: 'storm' },
  99: { text: 'Сильная гроза с градом', icon: 'storm' }
};

const weekDays = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября',
  'ноября', 'декабря'];
