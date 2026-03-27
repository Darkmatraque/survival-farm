// game.js
(function () {
  let state = loadGameState();
  let tickIntervalId = null;

  function getCropById(id) {
    return CROPS.find(c => c.id === id) || null;
  }

  function isDaytime() {
    return state.tickInDay < FARM_CONSTANTS.dayLengthTicks / 2;
  }

  function getGrowthMultiplier() {
    let mult = 1;

    if (!isDaytime()) {
      mult *= 0.7;
    }

    if (state.weather === "rain") {
      mult *= 1.1;
    } else if (state.weather === "sun") {
      mult *= 1.0;
    } else if (state.weather === "cloud") {
      mult *= 0.9;
    }

    if (state.upgrades.watering) {
      mult *= 1.2;
    }

    return mult;
  }

  function maybeChangeWeather() {
    state.ticksSinceWeatherChange += 1;
    if (state.ticksSinceWeatherChange < FARM_CONSTANTS.weatherChangeTicks) return;

    state.ticksSinceWeatherChange = 0;
    const currentIndex = WEATHER_STATES.findIndex(w => w.id === state.weather);
    let newIndex = currentIndex;
    while (newIndex === currentIndex) {
      newIndex = Math.floor(Math.random() * WEATHER_STATES.length);
    }
    state.weather = WEATHER_STATES[newIndex].id;

    const label = WEATHER_STATES[newIndex].label;
    UI.log("La météo change : " + label, "good");
  }

  function advanceDayTime() {
    state.tickInDay += 1;
    if (state.tickInDay >= FARM_CONSTANTS.dayLengthTicks) {
      state.tickInDay = 0;
      state.day += 1;
      UI.log("Un nouveau jour commence. Jour " + state.day + ".", "good");
    }
  }

  function tickGrowth() {
    const mult = getGrowthMultiplier();
    state.tiles.forEach(tile => {
      if (!tile.cropId || tile.ready) return;
      const crop = getCropById(tile.cropId);
      if (!crop) return;

      tile.age += 1 * mult;

      let growTime = crop.growTime;
      if (state.weather === crop.weatherBonus) {
        growTime *= 0.85;
      } else if (!state.upgrades.scarecrow && state.weather === "rain" && crop.weatherBonus === "sun") {
        growTime *= 1.15;
      }

      if (tile.age >= growTime) {
        tile.ready = true;
      }
    });
  }

  function gameTick() {
    advanceDayTime();
    maybeChangeWeather();
    tickGrowth();
    saveGameState(state);
    renderAll();
  }

  function handleTileClick(index) {
    const tile = state.tiles[index];
    if (!tile) return;

    if (tile.cropId && tile.ready) {
      const crop = getCropById(tile.cropId);
      if (!crop) return;

      state.money += crop.sellPrice;
      state.inventory[crop.id] = (state.inventory[crop.id] || 0) + 1;

      tile.cropId = null;
      tile.age = 0;
      tile.ready = false;

      UI.log(`Tu as récolté ${crop.emoji} ${crop.name} et gagné ${crop.sellPrice} 💰.`, "good");
      saveGameState(state);
      renderAll();
      return;
    }

    if (!tile.cropId) {
      if (!state.selectedCropId) {
        UI.log("Choisis d’abord une graine à planter.", "bad");
        return;
      }

      const crop = getCropById(state.selectedCropId);
      if (!crop) return;

      if (state.money < crop.buyPrice) {
        UI.log("Tu n’as pas assez d’argent pour planter cette graine.", "bad");
        return;
      }

      state.money -= crop.buyPrice;
      tile.cropId = crop.id;
      tile.age = 0;
      tile.ready = false;

      UI.log(`Tu as planté ${crop.emoji} ${crop.name}.`, "good");
      saveGameState(state);
      renderAll();
      return;
    }

    UI.log("Cette case est déjà occupée. Attends la récolte.", "bad");
  }

  function handleSelectCrop(cropId) {
    if (state.selectedCropId === cropId) {
      state.selectedCropId = null;
    } else {
      state.selectedCropId = cropId;
    }
    saveGameState(state);
    renderAll();
  }

  function handleBuy(itemId, cost) {
    if (state.money < cost) {
      UI.log("Tu n’as pas assez d’argent pour cet achat.", "bad");
      return;
    }

    if (itemId === "upgrade-field") {
      if (state.size >= FARM_CONSTANTS.maxSize) {
        UI.log("Tu as déjà atteint la taille maximale du terrain.", "bad");
        return;
      }
      state.money -= cost;
      state.size += 1;

      const newTiles = [];
      for (let i = 0; i < state.size * state.size; i++) {
        if (i < state.tiles.length) {
          newTiles.push(state.tiles[i]);
        } else {
          newTiles.push({
            cropId: null,
            age: 0,
            ready: false
          });
        }
      }
      state.tiles = newTiles;

      UI.log("Le terrain a été agrandi à " + state.size + "×" + state.size + ".", "good");
    } else if (itemId === "watering") {
      if (state.upgrades.watering) {
        UI.log("Tu possèdes déjà l’arrosoir magique.", "bad");
        return;
      }
      state.money -= cost;
      state.upgrades.watering = true;
      UI.log("Tu as acheté l’arrosoir magique. Les cultures poussent plus vite.", "good");
    } else if (itemId === "scarecrow") {
      if (state.upgrades.scarecrow) {
        UI.log("Tu possèdes déjà l’épouvantail.", "bad");
        return;
      }
      state.money -= cost;
      state.upgrades.scarecrow = true;
      UI.log("Tu as acheté l’épouvantail. La météo te pénalise moins.", "good");
    }

    saveGameState(state);
    renderAll();
  }

  function renderAll() {
    UI.renderHUD(state);
    UI.renderField(state, handleTileClick);
    UI.renderCrops(state, handleSelectCrop);
    UI.renderShop(state, handleBuy);
    UI.renderInventory(state);
  }

  document.addEventListener("DOMContentLoaded", () => {
    UI.initElements();
    renderAll();
    UI.log("Bienvenue dans Survival Farm ! Plante, récolte, améliore ta ferme.", "good");

    if (tickIntervalId) clearInterval(tickIntervalId);
    tickIntervalId = setInterval(gameTick, FARM_CONSTANTS.tickMs);
  });
})();
