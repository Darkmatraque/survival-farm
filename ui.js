// ui.js
const UI = (function () {
  const els = {};

  function initElements() {
    els.fieldGrid = document.getElementById("field-grid");
    els.money = document.getElementById("ui-money");
    els.size = document.getElementById("ui-size");
    els.dayLabel = document.getElementById("ui-day-label");
    els.timeLabel = document.getElementById("ui-time-label");
    els.weatherLabel = document.getElementById("ui-weather-label");
    els.cropsList = document.getElementById("ui-crops-list");
    els.shopList = document.getElementById("ui-shop-list");
    els.inventoryList = document.getElementById("ui-inventory-list");
    els.log = document.getElementById("ui-log");
    els.fieldNote = document.getElementById("ui-field-note");
  }

  function renderField(state, onTileClick) {
    const size = state.size;
    els.fieldGrid.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
    els.fieldGrid.innerHTML = "";

    state.tiles.forEach((tile, index) => {
      const tileEl = document.createElement("button");
      tileEl.type = "button";
      tileEl.className = "field-tile";
      if (!tile.cropId) {
        tileEl.classList.add("field-tile--empty");
      }

      const inner = document.createElement("div");
      inner.className = "field-tile-inner";

      if (tile.cropId) {
        const crop = CROPS.find(c => c.id === tile.cropId);
        const emoji = document.createElement("div");
        emoji.className = "field-emoji";
        emoji.textContent = crop ? crop.emoji : "🌱";

        const label = document.createElement("div");
        label.className = "field-label";
        label.textContent = tile.ready ? "Prêt à récolter" : crop ? crop.name : "Culture";

        inner.appendChild(emoji);
        inner.appendChild(label);

        const progress = document.createElement("div");
        progress.className = "field-progress";
        const bar = document.createElement("div");
        bar.className = "field-progress-bar";

        const cropData = crop || { growTime: 1 };
        const ratio = Math.max(0, Math.min(1, tile.age / cropData.growTime));
        bar.style.width = tile.ready ? "100%" : `${ratio * 100}%`;

        progress.appendChild(bar);
        tileEl.appendChild(progress);
      }

      tileEl.appendChild(inner);

      tileEl.addEventListener("click", () => {
        onTileClick(index);
      });

      els.fieldGrid.appendChild(tileEl);
    });

    if (!state.selectedCropId) {
      els.fieldNote.textContent = "Sélectionne une graine à droite, puis clique sur une case vide pour planter.";
    } else {
      const crop = CROPS.find(c => c.id === state.selectedCropId);
      els.fieldNote.textContent = crop
        ? `Graine sélectionnée : ${crop.name}. Clique sur une case vide pour planter.`
        : "Graine sélectionnée. Clique sur une case vide pour planter.";
    }
  }

  function renderHUD(state) {
    els.money.textContent = state.money + " 💰";
    els.size.textContent = state.size + "×" + state.size;

    els.dayLabel.textContent = "Jour " + state.day;
    const isDay = state.tickInDay < FARM_CONSTANTS.dayLengthTicks / 2;
    els.timeLabel.textContent = isDay ? "Jour" : "Nuit";

    const weather = WEATHER_STATES.find(w => w.id === state.weather);
    els.weatherLabel.textContent = weather ? weather.label : "Météo inconnue";
  }

  function renderCrops(state, onSelectCrop) {
    els.cropsList.innerHTML = "";
    CROPS.forEach(crop => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "crop-btn";
      if (state.selectedCropId === crop.id) {
        btn.classList.add("selected");
      }

      const emoji = document.createElement("div");
      emoji.className = "crop-btn-emoji";
      emoji.textContent = crop.emoji;

      const main = document.createElement("div");
      main.className = "crop-btn-main";

      const name = document.createElement("div");
      name.className = "crop-btn-name";
      name.textContent = crop.name;

      const meta = document.createElement("div");
      meta.className = "crop-btn-meta";
      meta.textContent = `Temps: ${crop.growTime}s • Bonus: ${crop.weatherBonus}`;

      const price = document.createElement("div");
      price.className = "crop-btn-price";
      price.textContent = `Achat: ${crop.buyPrice} • Vente: ${crop.sellPrice}`;

      main.appendChild(name);
      main.appendChild(meta);
      main.appendChild(price);

      btn.appendChild(emoji);
      btn.appendChild(main);

      btn.addEventListener("click", () => {
        onSelectCrop(crop.id);
      });

      els.cropsList.appendChild(btn);
    });
  }

  function renderShop(state, onBuy) {
    els.shopList.innerHTML = "";

    SHOP_ITEMS.forEach(item => {
      const wrapper = document.createElement("div");
      wrapper.className = "shop-item";

      const left = document.createElement("div");
      const title = document.createElement("div");
      title.className = "shop-title";
      title.textContent = item.name;

      const desc = document.createElement("div");
      desc.className = "shop-desc";
      desc.textContent = item.desc;

      left.appendChild(title);
      left.appendChild(desc);

      const right = document.createElement("div");
      const price = document.createElement("div");
      price.className = "shop-price";

      let cost = item.price || item.basePrice;
      if (item.id === "upgrade-field") {
        cost = item.basePrice * (state.size - FARM_CONSTANTS.initialSize + 1);
      }

      price.textContent = cost + " 💰";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-btn";
      btn.textContent = "Acheter";

      btn.addEventListener("click", () => {
        onBuy(item.id, cost);
      });

      right.appendChild(price);
      right.appendChild(btn);

      wrapper.appendChild(left);
      wrapper.appendChild(right);

      els.shopList.appendChild(wrapper);
    });
  }

  function renderInventory(state) {
    els.inventoryList.innerHTML = "";
    const entries = Object.entries(state.inventory).filter(([, value]) => value > 0);

    if (!entries.length) {
      const li = document.createElement("li");
      li.className = "inventory-empty";
      li.textContent = "Inventaire vide pour l’instant.";
      els.inventoryList.appendChild(li);
      return;
    }

    entries.forEach(([id, value]) => {
      const crop = CROPS.find(c => c.id === id);
      const li = document.createElement("li");
      li.textContent = `${crop ? crop.emoji + " " + crop.name : id} : ${value}`;
      els.inventoryList.appendChild(li);
    });
  }

  function log(message, type) {
    const entry = document.createElement("div");
    entry.className = "log-entry";
    if (type === "good") entry.classList.add("log-entry--good");
    if (type === "bad") entry.classList.add("log-entry--bad");
    entry.textContent = message;
    els.log.appendChild(entry);
    els.log.scrollTop = els.log.scrollHeight;
  }

  return {
    initElements,
    renderField,
    renderHUD,
    renderCrops,
    renderShop,
    renderInventory,
    log
  };
})();
