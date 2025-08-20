import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from "react-router-dom";


// Art Institute search page implemented in React + Tailwind + axios
// Behavior matches the provided HTML/jQuery example: search, pagination, details modal

const API_BASE = 'https://api.artic.edu/api/v1'
const DEFAULT_QUERY = 'lion'
const LIMIT = 12

function ArtInstitude() {
  const [query, setQuery] = useState(DEFAULT_QUERY)
  const [artworks, setArtworks] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [iiifBase, setIiifBase] = useState('https://www.artic.edu/iiif/2')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null) // full artwork for modal

  const setBusy = (v) => setLoading(v)

  const buildImageUrl = (image_id, size = 600) => {
    if (!image_id) return `https://via.placeholder.com/${size}x${Math.round(size * 0.66)}?text=No+Image`
    return `${iiifBase}/${image_id}/full/${size},/0/default.jpg`
  }

  function updatePaginationFrom(searchResp) {
    if (!searchResp || !searchResp.pagination) {
      setTotalPages(1)
      return
    }
    setCurrentPage(searchResp.pagination.current_page)
    setTotalPages(searchResp.pagination.total_pages)
  }

  async function searchArtworks(q = query, page = 1) {
    setBusy(true)
    setError(null)
    try {
      // 1) search endpoint to get ids and pagination
      const searchRes = await axios.get(`${API_BASE}/artworks/search`, {
        params: {
          q,
          page,
          limit: LIMIT,
          fields: 'id,title,artist_title',
        },
      })

      const sdata = searchRes.data
      if (sdata && sdata.config && sdata.config.iiif_url) {
        setIiifBase(sdata.config.iiif_url)
      }

      updatePaginationFrom(sdata)

      const ids = (sdata.data || []).map((d) => d.id).filter(Boolean)
      if (!ids.length) {
        setArtworks([])
        return
      }

      // 2) fetch details for those ids (includes image_id)
      const detailRes = await axios.get(`${API_BASE}/artworks`, {
        params: {
          ids: ids.join(','),
          fields: 'id,title,artist_title,image_id,date_display,medium_display,thumbnail',
        },
      })

      const details = detailRes.data && detailRes.data.data ? detailRes.data.data : []
      setArtworks(details)
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Error loading artworks')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    searchArtworks(DEFAULT_QUERY, 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSearchClick = () => {
    if (!query || !query.trim()) return
    setCurrentPage(1)
    searchArtworks(query.trim(), 1)
  }

  const goPrev = () => {
    if (currentPage > 1) {
      const p = currentPage - 1
      setCurrentPage(p)
      searchArtworks(query, p)
    }
  }

  const goNext = () => {
    if (currentPage < totalPages) {
      const p = currentPage + 1
      setCurrentPage(p)
      searchArtworks(query, p)
    }
  }

  async function showArtDetails(id) {
    try {
      setBusy(true)
      const res = await axios.get(`${API_BASE}/artworks/${id}`, {
        params: {
          fields:
            'id,title,artist_title,image_id,date_display,medium_display,dimensions,place_of_origin,thumbnail,credit_line',
        },
      })
      const data = res.data && res.data.data ? res.data.data : null
      if (res.data && res.data.config && res.data.config.iiif_url) setIiifBase(res.data.config.iiif_url)
      setSelected(data)
    } catch (err) {
      console.error(err)
      setError('Failed to load details')
    } finally {
      setBusy(false)
    }
  }

  const closeModal = () => setSelected(null)

  return (
    // full viewport and center
    <div className="h-screen bg-gray-50 text-gray-900 flex items-center justify-center">
      <div className="max-w-6xl w-full p-6 overflow-auto max-h-screen">
        <h1 className="text-3xl font-extrabold text-center mb-6">🎨 Art Institute of Chicago</h1>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearchClick()}
            className="flex-1 px-3 py-2 rounded border border-gray-300 shadow-sm"
            placeholder="Search artworks (e.g. lion, Monet, cat)"
            aria-label="Search artworks"
          />
          <div className="flex items-center gap-3">
            <button
              onClick={onSearchClick}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500"
            >
              Search
            </button>
            {loading && (
              <div className="flex items-center">
                <svg className="animate-spin h-6 w-6 text-gray-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
                <span className="sr-only">Loading</span>
              </div>
            )}
          </div>
        </div>

        {error && <div className="mb-4 text-red-600">Error: {error}</div>}

        {/* Results grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {artworks.length === 0 && !loading ? (
            <div className="col-span-full text-center text-gray-600">No artworks found.</div>
          ) : (
            artworks.map((a) => (
              <div key={a.id} className="bg-white rounded shadow overflow-hidden flex flex-col">
                <img
                  src={buildImageUrl(a.image_id, 600)}
                  alt={a.title || 'Artwork'}
                  className="w-full h-48 object-cover bg-gray-200"
                />
                <div className="p-3 flex-1 flex flex-col">
                  <div>
                    <h2 className="font-semibold text-sm truncate">{a.title || 'Untitled'}</h2>
                    <div className="text-xs text-gray-500 mt-1">{a.artist_title || a.artist_display || 'Unknown Artist'}</div>
                  </div>
                  <div className="mt-3">
                    <button
                      onClick={() => showArtDetails(a.id)}
                      className="text-sm px-3 py-1 border rounded border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={goPrev}
            disabled={currentPage <= 1 || loading}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <div className="text-sm text-gray-600">Page {currentPage} of {totalPages}</div>
          <button
            onClick={goNext}
            disabled={currentPage >= totalPages || loading}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* Modal (simple Tailwind modal) */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white max-w-3xl w-full rounded shadow-lg overflow-auto max-h-[90vh]">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">{selected.title || 'Untitled'}</h3>
              <button onClick={closeModal} className="text-gray-600 px-2 py-1">Close</button>
            </div>
            <div className="p-4">
              <img
                src={selected.image_id ? `${iiifBase}/${selected.image_id}/full/843,/0/default.jpg` : `https://via.placeholder.com/800x600?text=${encodeURIComponent(selected.title || 'No Image')}`}
                alt={selected.thumbnail?.alt_text || selected.title || 'Artwork'}
                className="w-full h-auto rounded mb-4"
              />

              <p className="mb-1"><strong>Artist:</strong> {selected.artist_title || 'Unknown'}</p>
              <p className="mb-1"><strong>Date:</strong> {selected.date_display || 'N/A'}</p>
              <p className="mb-1"><strong>Medium:</strong> {selected.medium_display || 'N/A'}</p>
              <p className="mb-1"><strong>Dimensions:</strong> {selected.dimensions || 'N/A'}</p>
              <p className="mb-1"><strong>Origin:</strong> {selected.place_of_origin || 'N/A'}</p>
              <div className="mt-4">
                <a
                  href={`https://www.artic.edu/artworks/${selected.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block px-4 py-2 bg-indigo-600 text-white rounded"
                >
                  Open on AIC Website
                </a>
                <button onClick={closeModal} className="ml-2 px-4 py-2 border rounded">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ArtInstitude
