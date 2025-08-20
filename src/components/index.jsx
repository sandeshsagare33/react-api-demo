import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import React from "react";
import HolidyFinder from "./holidyFinder.jsx";  
import ArtInstitude from "./artInstitude.jsx";
import Musium from "./musium.jsx";          
import NasaEpic from "./nasa.jsx";
import RandomDogs from "./randomDogs.jsx";  
import RandomEmoji from "./randomEmoji.jsx";
import MealFinder from "./mealFinder.jsx";
import GOT from "./GOT.jsx";
import WeatherAPI from "./weatherAPI.jsx";
// Main entry point for the API demo application


export function API_Demo() {
  const buttons = [
    { to: "/ho", label: "Holidays" },
    { to: "/art", label: "Art Institute" },
    { to: "/museum", label: "Museum (Met)" },
    { to: "/nasa", label: "NASA EPIC" },
    { to: "/dogs", label: "Random Dogs" },
    { to: "/emoji", label: "Emoji Explorer" },
    { to: "/meals", label: "Meal Finder" },
    { to: "/got", label: "GOT Characters" },
    { to:  "/weather", label: "Weather API" }, 
    { to :"/nasa" , label: "NASA EPIC"}
  ];

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center gap-6">
        <header className="w-full max-w-6xl">
          <h1 className="text-2xl md:text-3xl font-bold text-center">API Demo Dashboard</h1>
          <p className="text-sm text-gray-600 text-center mt-1">Click any tile to open the demo</p>
        </header>

        <nav className="w-full max-w-6xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {buttons.map((b) => (
              <Link
                key={b.to}
                to={b.to}
                className="block text-center px-4 py-3 bg-white rounded-lg shadow hover:shadow-md border border-gray-200 hover:bg-indigo-50"
                aria-label={`Open ${b.label}`}
              >
                <div className="text-sm font-medium text-gray-700">{b.label}</div>
              </Link>
            ))}
          </div>
        </nav>

        <main className="w-full max-w-6xl flex-1 w-full">
          <div className="mt-6 bg-white rounded shadow p-4">
            <Routes>
              <Route path="/ho" element={<HolidyFinder />} />
              <Route path="/art" element={<ArtInstitude />} />
              <Route path="/museum" element={<Musium />} />
              <Route path="/nasa" element={<NasaEpic />} />
              <Route path="/dogs" element={<RandomDogs />} />
              <Route path="/emoji" element={<RandomEmoji />} />
              <Route path="/meals" element={<MealFinder />} />
              <Route path="/got" element={<GOT />} />
              <Route path="/weather" element={<WeatherAPI />} />
              <Route path="/nasa" element={<NasaEpic/>}/>
              <Route
                path="/"
                element={
                  <div className="text-center text-gray-600 p-8">
                    <p>Choose a demo from the tiles above, or open a path directly (example: <code className="bg-gray-100 px-1 rounded">/nasa</code>).</p>
                  </div>
                }
              />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}