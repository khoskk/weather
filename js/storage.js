function isValidPlace(place) {
  return Boolean(place) && typeof place.name === 'string' && typeof place.lat === 'number' &&
    typeof place.lon === 'number';
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(stateKey));
    if (!saved || !isValidPlace(saved.main)) {
      return null;
    }
    const cities = Array.isArray(saved.cities) ? saved.cities.filter(isValidPlace) : [];
    let selected = saved.selected;
    if (!Number.isInteger(selected) || selected < 0 || selected > cities.length) {
      selected = 0;
    }
    return { main: saved.main, cities: cities, selected: selected };
  } catch (error) {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(stateKey, JSON.stringify(state));
}
