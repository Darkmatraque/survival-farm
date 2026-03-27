// save.js
const SAVE_KEY = "survival-farm-save-v1";

function createDefaultState() {
  const size = FARM_CONSTANTS.initialSize;
  const tiles = [];
  for (let i = 0; i < size * size; i++) {
    tiles.push({
      cropId: null,
      age: 0,
      ready: false
    });
  }

  return {
    money: FARM_CONSTANTS.initialMoney,
    size,
    day: 1,
    tickInDay: 0,
    weather: "sun",
    ticksSinceWeatherChange: 0,
    upgrades: {
      watering: false,
      scarecrow: false
    },
    tiles,
    inventory: {
      carrot: 0,
      wheat: 0,
      strawberry: 0,
      corn: 0,
      tomato: 0
    },
    selectedCropId: null
  };
}

function loadGameState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return createDefaultState();
    return parsed;
  } catch {
    return createDefaultState();
  }
}

function saveGameState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}
