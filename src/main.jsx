import * as React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import ArtInstitude from './components/artInstitude.jsx'
import Musium from './components/musium.jsx'
import NasaEpic from './components/nasa.jsx'
import RandomDogs from './components/randomDogs.jsx'
import RandomEmoji from './components/randomEmoji.jsx'
import MealFinder from './components/mealFinder.jsx'
import GOT from './components/GOT.jsx'
import HolidyFinder from './components/holidyFinder.jsx'
import { API_Demo } from './components/index.jsx'

// Render the Art Institute page
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <API_Demo/>
  </React.StrictMode>,
)
