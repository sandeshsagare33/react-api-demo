import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function RandomDogs() {
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function loadDogImage() {
    setLoading(true)
    setError(null)
    setImageUrl('')
    try {
      const res = await axios.get('https://api.thedogapi.com/v1/images/search')
      const data = Array.isArray(res.data) ? res.data : []
      if (data.length > 0 && data[0].url) setImageUrl(data[0].url)
      else setError('No image returned')
    } catch (err) {
      console.error('Dog API error', err)
      setError('Failed to load dog image')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDogImage()
  }, [])

  return (
    <div className="h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <h2 className="text-2xl font-semibold  mb-4">🐶 Random Dog Viewer</h2>

        <div className="mb-4">
          <button
            onClick={loadDogImage}
            className="px-4 py-2 bg-blue-600 text-red-500 rounded hover:bg-blue-500"
            disabled={loading}
          >
            {loading ? 'Loading…' : 'Get Random Dog'}
          </button>
        </div>

        <div className="card bg-white rounded shadow-sm mx-auto overflow-hidden">
          <div className="w-full bg-gray-100 flex items-center justify-center" style={{ height: 320 }}>
            {imageUrl ? (
              <img src={imageUrl} alt="Random Dog" className="max-w-full max-h-full object-contain" />
            ) : loading ? (
              <div className="text-gray-500">Loading image…</div>
            ) : error ? (
              <div className="text-red-500">{error}</div>
            ) : (
              <div className="text-gray-500">Click the button to see a random dog!</div>
            )}
          </div>

          <div className="card-body p-4 text-center text-gray-600">
            <p className="text-sm">Powered by The Dog API</p>
          </div>
        </div>
      </div>
    </div>
  )
}
