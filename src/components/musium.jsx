import React, { useState } from 'react'
import axios from 'axios'

function Musium() {
  const [artId, setArtId] = useState('')
  const [art, setArt] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadArtData = async (id) => {
    if (!id) {
      setError('Please enter a valid artwork ID.')
      setArt(null)
      return
    }
    setLoading(true)
    setError(null)
    setArt(null)
    try {
      const url = `https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`
      const res = await axios.get(url)
      const data = res.data
      if (!data || !data.objectID) {
        setError('Artwork not found.')
        return
      }
      setArt(data)
    } catch (err) {
      console.error(err)
      setError('Error fetching artwork data.')
    } finally {
      setLoading(false)
    }
  }

  const onSearchClick = () => {
    const id = artId.toString().trim()
    if (!id) {
      setError('Please enter a valid artwork ID.')
      return
    }
    loadArtData(id)
  }

  return (
    <div className="h-screen bg-[#0b1220] text-white flex items-center justify-center p-6">
      <div className="max-w-3xl w-full text-center overflow-auto max-h-screen">
        <h2 className="text-center text-2xl font-semibold mb-6">🏛 The Metropolitan Museum of Art Collection</h2>

        <div className="flex gap-3 mb-6 justify-center">
          <input
            type="number"
            value={artId}
            onChange={(e) => setArtId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearchClick()}
            placeholder="Enter Artwork ID"
            className="w-full md:w-2/3 px-3 py-2 rounded border border-gray-700 bg-[#111217] text-white"
            aria-label="Artwork ID"
          />
          <button
            onClick={onSearchClick}
            placeholder="Search"
            className="px-4 py-2 bg-yellow-500 text-black rounded font-medium hover:brightness-95"
          >
            Search
          </button>
        </div>

        <div id="artContainer" className="flex justify-center">
          {loading && (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-6 w-6 text-yellow-400" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
              </svg>
              <span className="text-yellow-400">Loading...</span>
            </div>
          )}

          {!loading && error && (
            <div className="text-red-400">{error}</div>
          )}

          {!loading && art && (
            <div className="card bg-[#121217] rounded shadow-lg w-full md:w-[32rem]">
              <img
                src={art.primaryImageSmall || art.primaryImage || `https://via.placeholder.com/600x400?text=No+Image`}
                alt={art.title || 'Artwork'}
                className="w-full h-[22rem] object-contain bg-[#111214] rounded-t"
              />

              <div className="p-4">
                <h5 className="text-xl font-semibold">{art.title || 'Untitled'}</h5>
                <p className="text-sm text-gray-300 mt-1">{art.artistDisplayName || 'Unknown'}</p>
                <p className="text-sm text-gray-400 mt-1"><strong>Credit:</strong> {art.creditLine || 'N/A'}</p>
              </div>

              <ul className="text-sm">
                <li className="px-4 py-2 border-t border-gray-800 bg-[#0f1316]"><strong>Department:</strong> <span className="text-gray-300 ml-2">{art.department || 'N/A'}</span></li>
                <li className="px-4 py-2 border-t border-gray-800 bg-[#0f1316]"><strong>Culture:</strong> <span className="text-gray-300 ml-2">{art.culture || 'N/A'}</span></li>
                <li className="px-4 py-2 border-t border-gray-800 bg-[#0f1316]"><strong>Period:</strong> <span className="text-gray-300 ml-2">{art.period || 'N/A'}</span></li>
                <li className="px-4 py-2 border-t border-gray-800 bg-[#0f1316]"><strong>Date:</strong> <span className="text-gray-300 ml-2">{art.objectDate || 'Unknown'}</span></li>
                <li className="px-4 py-2 border-t border-gray-800 bg-[#0f1316]"><strong>Medium:</strong> <span className="text-gray-300 ml-2">{art.medium || 'N/A'}</span></li>
                <li className="px-4 py-2 border-t border-gray-800 rounded-b bg-[#0f1316]"><strong>Dimensions:</strong> <span className="text-gray-300 ml-2">{art.dimensions || 'N/A'}</span></li>
              </ul>

              <div className="p-4 flex gap-3 justify-center">
                <a
                  href={art.objectURL}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 bg-blue-600 rounded text-white text-sm"
                >
                  View on Met Museum
                </a>
                <button
                  onClick={() => { setArt(null); setArtId('') }}
                  className="px-3 py-2 border rounded text-sm border-gray-600"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Musium
