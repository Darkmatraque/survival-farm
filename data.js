// data.js
const FARM_CONSTANTS = {
  initialMoney: 50,
  initialSize: 4,
  maxSize: 6,
  tickMs: 1000,
  dayLengthTicks: 60,
  weatherChangeTicks: 30
};

const CROPS = [
  {
    id: "carrot",
    name: "Carotte",
    emoji: "🥕",
    buyPrice: 5,
    sellPrice: 12,
    growTime: 20, // en ticks
    weatherBonus: "rain" // pluie
  },
  {
    id: "wheat",
    name: "Blé",
    emoji: "🌾",
    buyPrice: 8,
    sellPrice: 18,
    growTime: 30,
    weatherBonus: "sun"
  },
  {
    id: "strawberry",
    name: "Fraise",
    emoji: "🍓",
    buyPrice: 12,
    sellPrice: 30,
    growTime: 45,
    weatherBonus: "sun"
  },
  {
    id: "corn",
    name: "Maïs",
    emoji: "🌽",
    buyPrice: 10,
    sellPrice: 24,
    growTime: 35,
    weatherBonus: "cloud"
  },
  {
    id: "tomato",
    name: "Tomate",
    emoji: "🍅",
    buyPrice: 9,
    sellPrice: 22,
    growTime: 28,
    weatherBonus: "sun"
  }
];

const SHOP_ITEMS = [
  {
    id: "upgrade-field",
    name: "Agrandir le terrain",
    desc: "Augmente la taille de la grille (max 6×6).",
    basePrice: 80
  },
  {
    id: "watering",
    name: "Arrosoir magique",
    desc: "Les cultures poussent un peu plus vite.",
    price: 60
  },
  {
    id: "scarecrow",
    name: "Épouvantail",
    desc: "Réduit l’impact négatif de la météo.",
    price: 60
  }
];

const WEATHER_STATES = [
  { id: "sun", label: "☀️ Soleil" },
  { id: "rain", label: "🌧️ Pluie" },
  { id: "cloud", label: "☁️ Nuageux" }
];
