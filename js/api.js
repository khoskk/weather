async function requestJson(url, params) {
  const response = await fetch(url + '?' + new URLSearchParams(params));
  if (!response.ok) {
    throw new Error('Ошибка запроса: ' + response.status);
  }
  return response.json();
}

function getForecast(place) {
  return requestJson(forecastUrl, {
    latitude: place.lat,
    longitude: place.lon,
    current: currentFields,
    daily: dailyFields,
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: forecastDays
  });
}
