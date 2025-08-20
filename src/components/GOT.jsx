import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = 'https://anapioficeandfire.com/api/characters'
const SERVER_PAGE_SIZE = 50
const UI_PAGE_SIZE = 12
const MAX_SCAN_PAGES = 30

export default function GOT() {
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('contains') // 'contains' | 'exact'
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(null)
  const [characters, setCharacters] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasNext, setHasNext] = useState(false)
  const [selected, setSelected] = useState(null) // full character for modal

  // Util: safe join
  const safeJoin = (arr) => (arr || []).filter(Boolean).join(', ') || 'None'

  // Render helpers for contains/exact logic
  async function fetchCharactersPage(page = 1) {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(API_BASE, { params: { page, pageSize: UI_PAGE_SIZE } })
      const list = Array.isArray(res.data) ? res.data : []
      setCharacters(list)
      setHasNext(list.length === UI_PAGE_SIZE)
      setTotalPages(null)
      setCurrentPage(page)
    } catch (err) {
      console.error(err)
      setError('Failed to load characters')
      setCharacters([])
      setHasNext(false)
    } finally {
      setLoading(false)
    }
  }

  async function searchExact(q) {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(API_BASE, { params: { name: q, page: 1, pageSize: SERVER_PAGE_SIZE } })
      const list = Array.isArray(res.data) ? res.data : []
      // client-side paginate this list with UI_PAGE_SIZE
      const total = Math.max(1, Math.ceil(list.length / UI_PAGE_SIZE))
      setTotalPages(total)
      const start = (currentPage - 1) * UI_PAGE_SIZE
      const slice = list.slice(start, start + UI_PAGE_SIZE)
      setCharacters(slice)
      setHasNext(start + UI_PAGE_SIZE < list.length)
    } catch (err) {
      console.error(err)
      setError('Exact search failed')
      setCharacters([])
      setHasNext(false)
      setTotalPages(null)
    } finally {
      setLoading(false)
    }
  }

  async function searchContains(q) {
    setLoading(true)
    setError(null)
    try {
      const ql = q.toLowerCase()
      const offset = (currentPage - 1) * UI_PAGE_SIZE
      const targetCount = offset + UI_PAGE_SIZE + 1
      let matches = []
      let apiPage = 1
      while (apiPage <= MAX_SCAN_PAGES) {
        const res = await axios.get(API_BASE, { params: { page: apiPage, pageSize: SERVER_PAGE_SIZE } })
        const arr = Array.isArray(res.data) ? res.data : []
        if (!arr.length) break
        arr.forEach((c) => {
          const name = (c.name || '').toLowerCase()
          const aliasStr = ((c.aliases || []).join(' ') || '').toLowerCase()
          if (name.includes(ql) || aliasStr.includes(ql)) matches.push(c)
        })
        if (matches.length >= targetCount || arr.length < SERVER_PAGE_SIZE) break
        apiPage++
      }

      const slice = matches.slice(offset, offset + UI_PAGE_SIZE)
      setCharacters(slice)
      setHasNext(matches.length > offset + UI_PAGE_SIZE)
      setTotalPages(null)
    } catch (err) {
      console.error(err)
      setError('Contains search failed')
      setCharacters([])
      setHasNext(false)
    } finally {
      setLoading(false)
    }
  }

  async function runSearch(resetPage = true) {
    if (resetPage) setCurrentPage(1)
    setError(null)
    if (!query) {
      // no query: just load page
      await fetchCharactersPage(1)
      return
    }
    if (mode === 'exact') {
      await searchExact(query)
    } else {
      await searchContains(query)
    }
  }

  useEffect(() => {
    // initial load
    fetchCharactersPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // When currentPage changes and there's an active query, re-run appropriate search
  useEffect(() => {
    if (!query) fetchCharactersPage(currentPage)
    else if (mode === 'exact') searchExact(query)
    else searchContains(query)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage])

  async function showCharacterDetails(url) {
    if (!url) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(url)
      const c = res.data
      // resolve allegiances and books (limit to a few)
      const housePromises = (c.allegiances || []).slice(0, 5).map((h) =>
        axios.get(h).then((r) => r.data.name).catch(() => null)
      )
      const bookPromises = (c.books || []).slice(0, 3).map((b) =>
        axios.get(b).then((r) => r.data.name).catch(() => null)
      )
      const [houses, books] = await Promise.all([Promise.all(housePromises), Promise.all(bookPromises)])
      setSelected({ ...c, allegiancesResolved: houses, booksResolved: books })
    } catch (err) {
      console.error(err)
      setError('Failed to load details')
      setSelected(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen bg-gray-50 p-6 flex items-start md:items-center justify-center">
      <div className="w-full max-w-6xl overflow-auto max-h-screen">
        <h1 className="text-2xl md:text-3xl font-semibold text-center mb-6">🗡 Game of Thrones Characters</h1>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') runSearch(true) }}
            placeholder="Search (e.g., Jon, Arya, Snow)"
            className="px-3 py-2 border rounded flex-1 min-w-[220px]"
          />
          <button onClick={() => runSearch(true)} className="px-3 py-2 bg-blue-600 text-yellow-800 rounded">Search</button>

          <div className="flex items-center gap-1">
            <label className={`px-2 py-1 border rounded cursor-pointer ${mode === 'contains' ? 'bg-white' : ''}`}>
              <input type="radio" name="mode" checked={mode === 'contains'} onChange={() => setMode('contains')} className="hidden" />
              Contains
            </label>
            <label className={`px-2 py-1 border rounded cursor-pointer ${mode === 'exact' ? 'bg-white' : ''}`}>
              <input type="radio" name="mode" checked={mode === 'exact'} onChange={() => setMode('exact')} className="hidden" />
              Exact
            </label>
          </div>

          {loading && (
            <div className="text-gray-600">Loading…</div>
          )}
        </div>

        <div className="text-sm text-gray-500 mb-4">Tip: <em>Contains</em> matches part of a name or any alias. <em>Exact</em> must match the full name.</div>

        {/* Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {characters.length === 0 && !loading ? (
            <div className="col-span-full text-center text-gray-600">No characters found.</div>
          ) : (
            characters.map((c) => {
              const name = c.name || (c.aliases && c.aliases.find((a) => a && a.trim())) || 'Unknown'
              return (
                <div key={c.url} className="bg-white rounded shadow p-4 character-card flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-sm truncate">{name}</h3>
                    <p className="text-xs text-gray-500 mt-1"><strong>Culture:</strong> {c.culture || 'Unknown'}</p>
                    <p className="text-xs text-gray-500"><strong>Gender:</strong> {c.gender || 'Unknown'}</p>
                  </div>
                  <div className="mt-3">
                    <button onClick={() => showCharacterDetails(c.url)} className="px-3 py-1 border rounded text-sm">View Details</button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => { if (currentPage > 1) setCurrentPage((p) => p - 1) }}
            disabled={currentPage <= 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>

          <div className="text-sm text-gray-600">Page {currentPage}{totalPages ? ` of ${totalPages}` : ''}</div>

          <button
            onClick={() => { if (hasNext) setCurrentPage((p) => p + 1) }}
            disabled={!hasNext}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>

        {/* Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white max-w-3xl w-full rounded shadow-lg overflow-auto max-h-[90vh]">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">{selected.name || (selected.aliases && selected.aliases[0]) || 'Unknown'}</h3>
                <button onClick={() => setSelected(null)} className="text-gray-600 px-2 py-1">Close</button>
              </div>

              <div className="p-4">
                <p><strong>Gender:</strong> {selected.gender || 'Unknown'}</p>
                <p><strong>Culture:</strong> {selected.culture || 'Unknown'}</p>
                <p><strong>Born:</strong> {selected.born || 'Unknown'}</p>
                <p><strong>Died:</strong> {selected.died || 'Unknown'}</p>
                <p><strong>Titles:</strong> {safeJoin(selected.titles)}</p>
                <p><strong>Aliases:</strong> {safeJoin(selected.aliases)}</p>
                <p><strong>Allegiances:</strong> {safeJoin(selected.allegiancesResolved)}</p>
                <p><strong>Appears in:</strong> {safeJoin(selected.booksResolved)}</p>
                <p className="small text-muted">POV Books: {selected.povBooks ? selected.povBooks.length : 0}</p>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  )
}
