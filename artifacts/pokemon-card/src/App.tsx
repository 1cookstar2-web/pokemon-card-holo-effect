import HoloCard from "@/components/HoloCard";

const nebulaDragon = {
  name: "Nebula Dragon",
  hp: 250,
  type: "Cosmic",
  typeColor: "#7b68ee",
  stage: "Stage 2",
  image: "/images/nebula-dragon-art.png",
  dexNumber: "No. 888",
  category: "Nebula Pokémon",
  height: "28′3″",
  weight: "??? lbs",
  flavor:
    "Born from the collapse of a dying star, this dragon drifts through the void between galaxies, weaving new constellations in its wake.",
  attacks: [
    {
      cost: "🌌🌌",
      name: "Stellar Vortex",
      damage: "90",
      description: "Discard the top 3 cards of your opponent's deck.",
    },
    {
      cost: "🌌🌌🌌",
      name: "Supernova Burst",
      damage: "200",
      description:
        "This Pokémon does 50 damage to itself. Flip a coin. If heads, your opponent's Active Pokémon is now Burned.",
    },
  ],
  weakness: "⚫ ×2",
  resistance: "🔮 −30",
  retreat: "🌌🌌🌌",
  setInfo: "888/999 ✦",
  illustrator: "Cosmos AI",
};

function App() {
  return (
    <div className="app-root">
      <main className="app-main">
        <HoloCard card={nebulaDragon} />
      </main>
    </div>
  );
}

export default App;
