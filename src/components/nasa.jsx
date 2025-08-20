import React, { useEffect, useState } from 'react'
import axios from 'axios'

// NASA EPIC Random Earth Image (Natural Color)
// Uses the public API key from the provided snippet
const API_KEY = 'igOsLYTgaaTDDYLyBF4QT2QObqE8riOQKe0sCbTf'
const META_URL = `https://api.nasa.gov/EPIC/api/natural?api_key=${API_KEY}`

function buildEpciImageUrl(item) {
  // item.date is like "YYYY-MM-DD hh:mm:ss"
  if (!item || !item.date || !item.image) return ''
  const [datePart] = item.date.split(' ')
  const [year, month, day] = datePart.split('-')
  // Ensure month/day are two digits (API already returns this, but keep safe)
  const mm = month.padStart(2, '0')
  const dd = day.padStart(2, '0')
  return `https://epic.gsfc.nasa.gov/archive/natural/${year}/${mm}/${dd}/png/${item.image}.png`
}

export default function NasaEpic() {
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function loadRandomImage() {
    setLoading(true)
    setError(null)
    setItem(null)
    try {
      const res = await axios.get(META_URL)
      const data = Array.isArray(res.data) ? res.data : []
      if (!data.length) {
        setError('No image data available.')
        return
      }
      const picked = data[Math.floor(Math.random() * data.length)]
      setItem(picked)
    } catch (err) {
      console.error('EPIC API error', err)
      setError('Failed to load data from NASA EPIC API.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRandomImage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const imageUrl = item ? buildEpciImageUrl(item) : ''

  return (
    <div className="min-h-screen bg-[#0d1b2a] text-[#e0e1dd] p-6 flex items-center justify-center">
      <div className="w-full max-w-3xl text-center">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6">🌍 NASA EPIC — Random Earth Image (Natural Color)</h2>

        <div className="mb-6 flex items-center justify-center gap-4">
          <button
            onClick={loadRandomImage}
            className="px-4 py-2 bg-yellow-500 text-black rounded-md font-medium hover:brightness-95"
            aria-label="Load random image"
          >
            {loading ? 'Loading…' : 'Load Random Image'}
          </button>
        </div>

        <div className="mx-auto bg-white/5 rounded-lg p-4 shadow-md" style={{ maxWidth: 800 }}>
          <h5 id="imgDate" className="text-sm text-gray-300 mb-2">
            {loading ? 'Loading...' : item ? item.date : '—'}
          </h5>

          <div className="w-full flex justify-center mb-4">
            {item && imageUrl ? (
              // Use object-contain so the full image fits nicely
              <img
                id="epicImage"
                src={imageUrl}
                alt={item && item.caption ? item.caption : 'NASA EPIC image'}
                className="rounded max-w-full h-auto"
                style={{ maxHeight: '60vh' }}
              />
            ) : (
              !loading && (
                <div className="text-gray-400">No image to display.</div>
              )
            )}
          </div>

          <p id="caption" className="text-sm text-gray-300">
            {loading ? 'Please wait while we fetch a random image...' : item ? item.caption : ''}
          </p>

          {error && <div className="mt-3 text-red-400">{error}</div>}
        </div>
      </div>
    </div>
  )
}
