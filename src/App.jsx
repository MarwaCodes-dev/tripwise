import React, { useEffect, useMemo, useState,useRef } from "react";
import html2canvas from "html2canvas";
import "./App.css";
import jsPDF from "jspdf";

export default function App() {
  console.log("APP IS RENDERING");
  const citiesData = {
    Cairo: {
      description:
        "A vibrant capital full of history, food, shopping, and Nile views.",
      hotels: {
        low: "Budget Stay Cairo",
        medium: "Golden Horizon Hotel Cairo",
        high: "Nile Palace Cairo",
      },
      transport: {
        Giza: "A short ride from Giza to Cairo by taxi or rideshare.",
        Alexandria: "Take a train or bus from Alexandria to Cairo.",
        Luxor: "Take a domestic flight or overnight train from Luxor to Cairo.",
        Aswan: "Take a domestic flight or train from Aswan to Cairo.",
      },
      attractions: [
        "Khan El Khalili",
        "Cairo Tower",
        "Egyptian Museum",
        "Nile Corniche Walk",
        "Al Azhar Park",
        "Old Cairo",
        "Zamalek Cafés",
        "Dinner Cruise on the Nile",
      ],
      food: [
        "Try koshary from a famous local spot.",
        "Have grilled kofta or shawarma for lunch.",
        "Enjoy oriental desserts in a classic café.",
      ],
    },
    Giza: {
      description:
        "Home of the pyramids, desert views, and iconic historical wonders.",
      hotels: {
        low: "Budget Inn Giza",
        medium: "Pyramids View Hotel",
        high: "Royal Pyramids Resort",
      },
      transport: {
        Cairo: "A quick ride from Cairo to Giza by taxi or rideshare.",
        Alexandria: "Travel from Alexandria to Giza by train or bus via Cairo.",
        Luxor: "Take a domestic flight or train from Luxor to Giza.",
        Aswan: "Take a domestic flight or train from Aswan to Giza.",
      },
      attractions: [
        "The Great Pyramids",
        "The Sphinx",
        "Panorama Viewpoint",
        "Sound and Light Show",
        "Desert ATV Experience",
        "Grand Egyptian Museum Area",
      ],
      food: [
        "Enjoy an Egyptian breakfast with feteer and tea.",
        "Have lunch with a pyramids view.",
        "Try grilled chicken or mixed grill for dinner.",
      ],
    },
    Alexandria: {
      description:
        "A coastal city with sea views, historic charm, and fresh seafood.",
      hotels: {
        low: "Sea Breeze Hostel Alexandria",
        medium: "Corniche Comfort Hotel",
        high: "Mediterranean Grand Alexandria",
      },
      transport: {
        Cairo: "Take a train or bus from Cairo to Alexandria.",
        Giza: "Travel from Giza to Alexandria by train or bus.",
        Luxor: "Take a domestic flight or train connection to Alexandria.",
        Aswan: "Take a domestic flight or train connection to Alexandria.",
      },
      attractions: [
        "Bibliotheca Alexandrina",
        "Qaitbay Citadel",
        "Alexandria Corniche",
        "Montaza Palace Gardens",
        "Stanley Bridge",
        "Seafood Restaurant by the Sea",
      ],
      food: [
        "Try fresh seafood by the Mediterranean.",
        "Have a light breakfast near the Corniche.",
        "Enjoy local pastries and coffee in the evening.",
      ],
    },
    Luxor: {
      description:
        "An open-air museum packed with temples, tombs, and ancient wonders.",
      hotels: {
        low: "Lotus Budget Luxor",
        medium: "Temple View Luxor Hotel",
        high: "Royal Nile Luxor Resort",
      },
      transport: {
        Cairo: "Take a domestic flight or overnight train from Cairo to Luxor.",
        Giza: "Take a domestic flight or train from Giza to Luxor.",
        Alexandria:
          "Take a domestic flight or train connection from Alexandria to Luxor.",
        Aswan: "Travel from Aswan to Luxor by train or car.",
      },
      attractions: [
        "Karnak Temple",
        "Luxor Temple",
        "Valley of the Kings",
        "Hatshepsut Temple",
        "Nile Felucca Ride",
        "Luxor Market",
      ],
      food: [
        "Try traditional Egyptian breakfast before the tours.",
        "Have lunch near the temple district.",
        "Enjoy a quiet Nile-side dinner.",
      ],
    },
    Aswan: {
      description:
        "A calm southern gem with Nile beauty, islands, and Nubian culture.",
      hotels: {
        low: "Nubian Budget Stay Aswan",
        medium: "River View Aswan Hotel",
        high: "Aswan Luxury Nile Retreat",
      },
      transport: {
        Cairo: "Take a domestic flight or train from Cairo to Aswan.",
        Giza: "Take a domestic flight or train from Giza to Aswan.",
        Alexandria:
          "Take a domestic flight or train connection from Alexandria to Aswan.",
        Luxor: "Travel from Luxor to Aswan by train or car.",
      },
      attractions: [
        "Philae Temple",
        "Nubian Village",
        "Aswan High Dam",
        "Unfinished Obelisk",
        "Felucca Ride at Sunset",
        "Elephantine Island",
      ],
      food: [
        "Try Nubian-style dishes.",
        "Have lunch with a Nile view.",
        "Enjoy mint tea in a calm evening setting.",
      ],
    },
  };

  const cityNames = Object.keys(citiesData);

  const [screen, setScreen] = useState("welcome");
  const [fromCity, setFromCity] = useState("Cairo");
  const [destinationCity, setDestinationCity] = useState("Alexandria");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState("medium");
  const [tripPlan, setTripPlan] = useState([]);
  const [travelStyle, setTravelStyle] = useState("Historical");
  const [estimatedTotalCost, setEstimatedTotalCost] = useState(0);
  const hotelImageMap = {
  Cairo: "/images/cairo-hotel.jpg",
  Giza: "/images/giza-hotel.jpg",
  Alexandria: "/images/alexandria-hotel.jpg",
  Luxor: "/images/luxor-hotel.jpg",
  Aswan: "/images/aswan-hotel.jpg",
};

  const budgetLabel = useMemo(() => {
    if (budget === "low") return "Budget";
    if (budget === "medium") return "Mid-range";
    return "Luxury";
  }, [budget]);
  const itineraryRef = useRef(null);

  useEffect(() => {
    if (screen === "generating") {
      const timer = setTimeout(() => {
        setScreen("result");
      }, 1200);

      return () => clearTimeout(timer);
    }
  }, [screen]);

  function clampDays(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return 1;
    return Math.max(1, Math.min(14, num));
  }

  function getRotatingItem(arr, index) {
    if (!Array.isArray(arr) || arr.length === 0) return "";
    return arr[index % arr.length];
  }

async function generateTripPlan() {
  try {
    const response = await fetch(
      `https://tripwise.ethiodeploy.app/trip?city=${destinationCity}&fromCity=${fromCity}&days=${days}&budget=${budget}&travelStyle=${travelStyle}`
    );

    

    const data = await response.json();
    console.log("backend response:", data);
    console.log("Itinerary Array:", data.itinerary);
    console.log("estimated total:", data.estimated_total_cost);
    

    const hotelName = data.recommended_hotel?.Hotel || "No hotel available";

const plan = (data.itinerary || []).map((item) => {
  const transportText = item.transportation
  ? `${item.transportation["Transport_Type"]} - ${item.transportation["Class"]} - ${item.transportation["Price_EGP"]} EGP`
  : fromCity === destinationCity
  ? `No intercity transport needed because you are already in ${destinationCity}.`
  : (fromCity === "Cairo" && destinationCity === "Giza") ||
    (fromCity === "Giza" && destinationCity === "Cairo")
  ? "A short ride by taxi, Uber, or private car."
  : `No transportation data available from ${fromCity} to ${destinationCity}.`;
  const attractionName =
  item.attraction?.["Attraction Name"] || "Attraction not available";
  const attractionCost = item.attraction_cost ?? 0;
  const mealPrice = item.meal_price ?? 0;
  const hotelPricePerNight = item.hotel_price_per_night ?? 0;
  const hotelTotalCost = item.hotel_total_cost ?? 0;
  const transportCost = item.transport_cost ?? 0;

  const attractionType =
  item.attraction?.Type || "";

  const attractionText =
  attractionType === "Adventure"
    ? `Enjoy ${attractionName}`
    : `Visit ${attractionName}`;

        return {
          id: item.day || 1,
          title:
            item?.day === 1
              ? `Day 1 - Travel from ${fromCity} to ${destinationCity}`
              : `Day ${item.day} - Explore ${destinationCity}`,
            image: item.attraction?.Images || "",
            hotel_price_per_night: item.hotel_price_per_night,
            hotel_total_cost: item.hotel_total_cost,
          lines: [
          ...(item.day === 1 ? [`Transport: ${transportText}`] : []),

          attractionText,

          `Attraction entry fee: ${item.attraction_cost} EGP`,

          item.restaurant?.["Restaurant Name"]
            ? `Lunch/Dinner at ${item.restaurant["Restaurant Name"]}`
            : "No restaurant available",

          `Average meal price: ${item.meal_price} EGP`,

          `Stay at ${hotelName}`,

          
        ],
      };
});

    console.log("Mapped plan:", plan);
    console.log("Estimated total cost:", data.estimated_total_cost);

    setTripPlan(plan);
    setEstimatedTotalCost(data.estimated_total_cost || 0);
  } catch (error) {
    console.error("Error fetching trip:", error);
    alert("ERROR OCCURRED - CHECK CONSOLE")
    setTripPlan([]);
    setEstimatedTotalCost(0);
      }
}
const downloadItinerary = () => {
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  let y = 18;

  const addText = (text, size = 11, bold = false) => {
    pdf.setFontSize(size);
    pdf.setFont("helvetica", bold ? "bold" : "normal");

    const lines = pdf.splitTextToSize(text, pageWidth - 30);

    lines.forEach((line) => {
      if (y > pageHeight - 20) {
        pdf.addPage();
        y = 18;
      }

      pdf.text(line, 15, y);
      y += 7;
    });
  };

  addText("TripWise Itinerary", 20, true);
  y += 4;

  addText(`${fromCity} → ${destinationCity} • ${budgetLabel} • ${travelStyle}`, 12, true);
  y += 6;

  addText("Recommended Hotel", 14, true);
  addText(
    tripPlan.length > 0
      ? tripPlan[0].lines[tripPlan[0].lines.length - 1].replace("Stay at ", "")
      : "No hotel available"
  );

  if (tripPlan?.[0]?.hotel_price_per_night) {
    addText(`Price per night: ${tripPlan[0].hotel_price_per_night} EGP`);
  }

  if (tripPlan?.[0]?.hotel_total_cost) {
    addText(`Total stay: ${tripPlan[0].hotel_total_cost} EGP`);
  }

  y += 5;

  tripPlan.forEach((dayItem) => {
    addText(dayItem.title, 14, true);

    dayItem.lines.forEach((line) => {
      addText(`• ${line}`, 11, false);
    });

    y += 5;
  });

  addText("Trip Cost Summary", 14, true);
  addText(`Estimated total trip cost: ${estimatedTotalCost} EGP`);

  pdf.save("TripWise-Itinerary.pdf");
};
async function handleGenerate() {
  console.log("HANDLE GENERATE");
  setScreen("generating");
  await generateTripPlan();
  setScreen("result");
}

  function resetTrip() {
    setFromCity("Cairo");
    setDestinationCity("Alexandria");
    setDays(3);
    setBudget("medium");
    setTravelStyle("Historical");
    setTripPlan([]);
    setScreen("welcome");
  }
  function goBack() {
  if (screen === "from") setScreen("destination");
  else if (screen === "style") setScreen("from");
  else if (screen === "days") setScreen("style");
  else if (screen === "budget") setScreen("days");
}

  return (
    <div className="app">
  <div className="phone-frame">
    {screen === "welcome" && (
      <div className="screen welcome-screen">
        <div className="welcome-overlay">
          <div className="center-content">
            <h1 className="welcome-title">
              Plan Smarter
              <br />
              Travel Better
            </h1>

            <p className="welcome-subtitle">
              Discover personalized trips
              <br />
              across Egypt
            </p>
          </div>

          <button
            className="primary-btn start-btn"
            onClick={() => setScreen("destination")}
          >
            Start Your Journey →
          </button>
        </div>
      </div>
    )}
    {screen === "destination" && (
  <div className="screen step-screen">
    <h2>Choose where you are going</h2>
    <p className="subtext">Start building your perfect trip</p>

    <div className="options-grid">
      {cityNames.map((city) => (
        <button
          key={city}
          className={`option-btn ${destinationCity === city ? "selected" : ""}`}
          onClick={() => setDestinationCity(city)}
        >
          {city}
        </button>
      ))}
    </div>

    <button
      className="primary-btn"
      onClick={() => setScreen("from")}
      disabled={!destinationCity}
    >
      Continue →
    </button>
  </div>
)}

        {screen === "from" && (
          <div className="screen step-screen">
            <h2>Select your departure city</h2>
            <p className="subtext">We'll plan the best route for you</p>

            <div className="options-grid">
              {cityNames.map((city) => (
                <button
                  key={city}
                  className={`option-btn ${fromCity === city ? "selected" : ""}`}
                  onClick={() => setFromCity(city)}
                >
                  {city}
                </button>
              ))}
            </div>

            <div className="step-actions">

  <button
    className="secondary-btn"
    onClick={() => setScreen("destination")}
  >
    ← Back
  </button>

  <button
    className="primary-btn"
    onClick={() => setScreen("style")}
    disabled={!fromCity}
  >
    Continue →
  </button>

</div>
          </div>
        )}

       {screen === "style" && (
  <div className="screen step-screen">
    <h2>Choose your travel style</h2>
    <p className="subtext">Tell us what kind of trip you want</p>

    <div className="options-grid">
      {["Historical", "Luxury", "Cultural", "Relaxation", "Adventure"].map(
        (style) => (
          <button
            key={style}
            className={`option-btn ${travelStyle === style ? "selected" : ""}`}
            onClick={() => setTravelStyle(style)}
          >
            {style}
          </button>
        )
      )}
    </div>

    <div className="step-actions">
      <button className="secondary-btn" onClick={() => setScreen("from")}>
        ← Back
      </button>

      <button
        className="primary-btn"
        onClick={() => setScreen("days")}
        disabled={!travelStyle}
      >
        Continue →
      </button>
    </div>
  </div>
)}

{screen === "days" && (
  <div className="screen step-screen">
    <h2>Enter your trip duration</h2>
    <p className="subtext">This helps us create the perfect itinerary</p>

    <div className="days-row">
      <input
        className="days-input"
        type="number"
        min="1"
        max="14"
        value={days}
        onChange={(e) => setDays(clampDays(e.target.value))}
      />
      <span className="days-label">days</span>
    </div>

    <div className="step-actions">
      <button className="secondary-btn" onClick={() => setScreen("style")}>
        ← Back
      </button>

      <button
        className="primary-btn"
        onClick={() => setScreen("budget")}
        disabled={!days || Number(days) < 1}
      >
        Continue →
      </button>
    </div>
  </div>
)}

{screen === "budget" && (
  <div className="screen step-screen">
    <h2>Choose your budget range</h2>
    <p className="subtext">We'll tailor your trip to match your budget</p>

    <div className="budget-list">
      {[
        { value: "low", label: "Budget-Friendly", price: "Affordable choices for simple trips" },
        { value: "medium", label: "Mid Budget", price: "Comfortable options with moderate prices" },
        { value: "luxury", label: "High Budget", price: "Higher-end travel experience" },
      ].map((item) => (
        <button
          key={item.value}
          className={`budget-btn ${budget === item.value ? "selected" : ""}`}
          onClick={() => setBudget(item.value)}
        >
          <span className="budget-title">{item.label}</span>
          <span className="budget-price">{item.price}</span>
        </button>
      ))}
    </div>

    <div className="step-actions">
      <button className="secondary-btn" onClick={() => setScreen("days")}>
        ← Back
      </button>

      <button
        className="primary-btn"
        onClick={handleGenerate}
        disabled={!budget}
      >
        Generate Trip →
      </button>
    </div>
  </div>
)}

        {screen === "result" && (
          <div className="screen result-screen" ref={itineraryRef}>
            <div className="result-header">
              <button
              className="top-icon-btn"
              onClick={downloadItinerary}
              title="Download itinerary"
            >
              ⭳
            </button>
              

              <h2>Your Personalized Trip Plan</h2>
              <p className="subtext">
                based on your destination, budget, and travel style
              </p>
              <div className="summary-line">
                {fromCity} → {destinationCity} • {budgetLabel} • {travelStyle}
              </div>
              <div className="city-description">
                {citiesData[destinationCity]?.description}
              </div>
            </div>
            <div className="plan-card">
<img
  src={hotelImageMap[destinationCity] || "/images/hotel-placeholder.jpg"}
  alt="hotel"
  className="plan-image"
/>
  <strong>Recommended Hotel</strong>
<p>
  {tripPlan.length > 0
   ? `Based on your budget: ${
    tripPlan[0].lines[tripPlan[0].lines.length - 1].replace("Stay at ", "")
  }`
: "No hotel available"}

{tripPlan?.[0]?.hotel_price_per_night && (
  <p>Price per night: {tripPlan[0].hotel_price_per_night} EGP</p>
)}

{tripPlan?.[0]?.hotel_total_cost && (
  <p>Total stay: {tripPlan[0].hotel_total_cost} EGP</p>
)}
</p>
</div>

            <div className="result-list">
                
              {tripPlan.map((dayItem) => (
                
                <div key={dayItem.id} className="plan-card">
                  
                {dayItem.image && (
  <img
    src={dayItem.image.startsWith("images/")
      ? `/${dayItem.image}`
      : `/images/${dayItem.image}`}
    alt="attraction"
    className="plan-image"
  />
)}

                <strong>{dayItem.title}</strong>
                {dayItem.lines.map((line, index) => (
                  <p key={`${dayItem.id}-${index}`}>{line}</p>
                ))}
              </div>
              ))}
            </div>
                 {tripPlan.length > 0 && (
                  <div className="plan-card">
                    <h3>Trip Cost Summary</h3>
                    <p>Estimated total trip cost: {estimatedTotalCost} EGP</p>
                  </div>
                )}

            <div className="step-actions">
              <button className="secondary-btn" onClick={() => setScreen("budget")}>
                Back
              </button>
              <button className="primary-btn" onClick={resetTrip}>
                Restart
              </button>
            </div>
          </div>
        )}
      </div>
 
    </div>
    
  );
}