import React, { useState, useEffect } from "react";

// ============================================================
// GUS'S CAR GUIDE v2 — Australian Bush Edition (2026 UPDATE)
// ============================================================

const CAR_DATABASE = [
  {
    id: "ranger",
    name: "Ford Ranger",
    years: "2022–present (T6.2)",
    category: "ute",
    priceRange: [38000, 65000],
    seats: 5,
    use: ["work", "adventure", "towing", "family"],
    features: ["awd", "towing", "offroad", "carplay", "safety"],
    maintenanceRisk: "moderate",
    prestige: "mainstream",
    suitedTo: ["tradie", "adventure_family", "rural"],
    heritage: "Australia's best-selling vehicle. Designed and engineered in Melbourne.",
    criticQuote: "The Ranger has moved the goalposts for the entire ute segment. — CarExpert",
    gusCommentary: "It’s the only ute that doesn't feel like driving a tractor. The V6 diesel is a peach, and the tech inside actually works without a degree to figure it out.",
    gusTip: "The XLT hits the sweet spot. Skip the Wildtrak tax unless you really need the orange stitching.",
    image: "🤠",
  },
  {
    id: "hilux",
    name: "Toyota HiLux",
    years: "2015–present",
    category: "ute",
    priceRange: [30000, 58000],
    seats: 5,
    use: ["work", "adventure", "towing"],
    features: ["awd", "towing", "offroad", "reliability"],
    maintenanceRisk: "low",
    prestige: "mainstream",
    suitedTo: ["tradie", "rural", "reliability_seeker"],
    heritage: "Cemented by Top Gear's attempts to kill one. Australia's long-time favorite.",
    criticQuote: "It's the AK-47 of vehicles — it just won't die. — Top Gear",
    gusCommentary: "The ride is stiff enough to rattle your teeth if the tray is empty, but it’ll still be running when the sun burns out. It’s the safest bet for resale value.",
    gusTip: "Check for DPF issues on older models. If you're going off-road, look for the 'Rogue' wide-track models.",
    image: "💪",
  },
  {
    id: "dmax",
    name: "Isuzu D-Max",
    years: "2020–present",
    category: "ute",
    priceRange: [30000, 55000],
    seats: 5,
    use: ["work", "adventure", "towing"],
    features: ["awd", "towing", "offroad", "reliability", "safety"],
    maintenanceRisk: "low",
    prestige: "mainstream",
    suitedTo: ["tradie", "rural", "value_seeker"],
    heritage: "Built by a truck company. The 4JJ3 engine is legendary for durability.",
    criticQuote: "The D-Max punches well above its weight. — WhichCar",
    gusCommentary: "The 'thinking man’s' ute. It's built like a brick outhouse and the safety tech is top-tier. A bit noisy, but that's the sound of reliability.",
    gusTip: "The LS-U+ gives you leather and comfort without the 'X-Terrain' price hike.",
    image: "🔧",
  },
  {
    id: "rav4",
    name: "Toyota RAV4 Hybrid",
    years: "2019–present",
    category: "suv_mid",
    priceRange: [32000, 52000],
    seats: 5,
    use: ["commute", "family"],
    features: ["fuel_economy", "reliability", "safety", "carplay", "awd"],
    maintenanceRisk: "low",
    prestige: "mainstream",
    suitedTo: ["practical_family", "fuel_conscious", "reliability_seeker"],
    heritage: "The car that made hybrids mainstream in Australia.",
    criticQuote: "The sensible choice half of Australia already made. — CarsGuide",
    gusCommentary: "It’s the most boring car in Australia, and that’s a compliment. It just works. You’ll save a fortune on petrol and never think about it.",
    gusTip: "The Cruiser grade is worth it for the 360-degree camera—makes parking at the shops a breeze.",
    image: "🔋",
  },
  {
    id: "lc300",
    name: "Toyota LandCruiser 300",
    years: "2021–present",
    category: "suv_large",
    priceRange: [90000, 140000],
    seats: 7,
    use: ["family", "adventure", "towing", "luxury"],
    features: ["awd", "towing", "offroad", "reliability", "luxury", "safety"],
    maintenanceRisk: "low",
    prestige: "premium",
    suitedTo: ["adventure_family", "luxury_seeker", "rural", "long_distance"],
    heritage: "The ultimate go-anywhere vehicle for the outback.",
    criticQuote: "Nothing else does what a LandCruiser does. — WhichCar",
    gusCommentary: "The King. The V6 diesel actually has more poke than the old V8. It’s the ultimate Aussie status symbol for those who actually go off-road.",
    gusTip: "The Sahara is plenty. You don't need the GR Sport unless you're serious about hard-core mud.",
    image: "👑",
  }
  // ... more cars can be added following this same pattern
];

// --- SCORING ENGINE ---
function scoreVehicle(car, answers) {
  let score = 0;
  let reasons = [];

  if (car.priceRange[0] > answers.budget) return { score: 0, reasons: [] };

  if (car.priceRange[1] <= answers.budget) {
    score += 35;
    reasons.push("Fits well within budget");
  }

  if (answers.primaryUse && car.use.includes(answers.primaryUse)) {
    score += 25;
    reasons.push(`Perfect for ${answers.primaryUse}`);
  }

  if (answers.passengers > 5 && car.seats < 7) return { score: 0, reasons: [] };

  return { score: Math.max(0, score), reasons };
}

// --- MAIN UI COMPONENT ---
const C = {
  bg: "#1a1710",
  bgCard: "rgba(45,40,30,0.6)",
  border: "rgba(120,100,70,0.2)",
  text: "#e8e0d0",
  accent: "#c4956a",
};

export default function GusCarGuide() {
  const [step, setStep] = useState(0); // 0: Intro, 1: Quiz, 2: Final
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState({ budget: 60000, passengers: 4 });
  const [recs, setRecs] = useState([]);

  const questions = [
    { key: "budget", q: "What's your maximum budget?", sub: "Total on-road price.", options: [30000, 50000, 80000, 120000] },
    { key: "primaryUse", q: "Main use?", sub: "What will it do most?", options: ["work", "commute", "adventure", "family"] },
  ];

  const handleAnswer = (val) => {
    const newAnswers = { ...answers, [questions[quizStep].key]: val };
    setAnswers(newAnswers);
    if (quizStep < questions.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      const results = CAR_DATABASE.map(car => ({ ...car, ...scoreVehicle(car, newAnswers) }))
        .filter(c => c.score > 0)
        .sort((a, b) => b.score - a.score);
      setRecs(results.slice(0, 3));
      setStep(2);
    }
  };

  return (
    <div style={{ backgroundColor: C.bg, color: C.text, minHeight: "100vh", padding: "40px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        
        {step === 0 && (
          <div>
            <h1>Gus's Car Guide</h1>
            <p>Find the right car without the dealership BS.</p>
            <button onClick={() => setStep(1)} style={{ padding: "10px 20px", background: C.accent, border: "none", cursor: "pointer" }}>Start Quiz</button>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2>{questions[quizStep].q}</h2>
            {questions[quizStep].options.map(opt => (
              <button key={opt} onClick={() => handleAnswer(opt)} style={{ display: "block", width: "100%", margin: "10px 0", padding: "15px", background: C.bgCard, color: "#fff", border: `1px solid ${C.border}` }}>
                {typeof opt === 'number' ? `$${opt.toLocaleString()}` : opt}
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2>My Top Picks for You</h2>
            {recs.map(car => (
              <div key={car.id} style={{ background: C.bgCard, padding: "20px", borderRadius: "8px", marginBottom: "15px" }}>
                <h3>{car.image} {car.name}</h3>
                <p><strong>Gus says:</strong> {car.gusCommentary}</p>
                <p style={{ color: C.accent }}>💡 {car.gusTip}</p>
              </div>
            ))}
            <button onClick={() => setStep(0)} style={{ color: C.accent, background: "none", border: "none", cursor: "pointer" }}>← Restart</button>
          </div>
        )}
      </div>
    </div>
  );
}