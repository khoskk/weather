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

async function searchCities(name) {
  const data = await requestJson(geocodingUrl, { name: name, count: searchCount, language: 'ru', format: 'json' });
  if (!Array.isArray(data.results)) {
    return [];
  }
  return data.results
    .filter((item) => typeof item.feature_code === 'string' && item.feature_code.startsWith(cityFeatureCode))
    .slice(0, suggestionsLimit)
    .map((item) => {
      return {
        id: item.id,
        name: item.name,
        region: [item.admin1, item.country].filter(Boolean).join(', '),
        lat: item.latitude,
        lon: item.longitude
      };
    });
}
