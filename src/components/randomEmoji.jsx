import React, { useEffect, useState } from 'react'
import axios from 'axios'

const BASE_URL = 'https://emojihub.yurace.pro/api'

export default function RandomEmoji() {
  const [emojis, setEmojis] = useState([])
  const [categories, setCategories] = useState([])
  const [groups, setGroups] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedGroup, setSelectedGroup] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Normalize response into an array for rendering
  const normalize = (data) => (Array.isArray(data) ? data : data ? [data] : [])

  async function fetchFilters() {
    try {
      const [catsRes, groupsRes] = await Promise.all([
        axios.get(`${BASE_URL}/categories`),
        axios.get(`${BASE_URL}/groups`),
      ])
      setCategories(Array.isArray(catsRes.data) ? catsRes.data : [])
      setGroups(Array.isArray(groupsRes.data) ? groupsRes.data : [])
    } catch (err) {
      console.error('Failed to load filters', err)
    }
  }

  async function loadRandom() {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/random`)
      const data = normalize(res.data)
      setEmojis(data)
    } catch (err) {
      console.error(err)
      setError('Failed to load random emoji')
      setEmojis([])
    } finally {
      setLoading(false)
    }
  }

  async function loadByCategory(cat) {
    if (!cat) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/all/category/${encodeURIComponent(cat)}`)
      setEmojis(normalize(res.data))
    } catch (err) {
      console.error(err)
      setError('Failed to load category')
      setEmojis([])
    } finally {
      setLoading(false)
    }
  }

  async function loadByGroup(grp) {
    if (!grp) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/all/group/${encodeURIComponent(grp)}`)
      setEmojis(normalize(res.data))
    } catch (err) {
      console.error(err)
      setError('Failed to load group')
      setEmojis([])
    } finally {
      setLoading(false)
    }
  }

  async function searchEmojis(q) {
    if (!q) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/search?q=${encodeURIComponent(q)}`)
      setEmojis(normalize(res.data))
    } catch (err) {
      console.error(err)
      setError('Search failed')
      setEmojis([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFilters()
    loadRandom()
  }, [])

  // helpers to safely render htmlCode (it contains entities like &#128512;)
  const renderHtmlCode = (e) => {
    if (!e || !e.htmlCode || !e.htmlCode[0]) return ''
    return { __html: e.htmlCode[0] }
  }

  return (
    <div className="h-screen bg-white flex items-start md:items-center justify-center p-6">
      <div className="w-full max-w-6xl">
        <h1 className="text-2xl md:text-3xl font-semibold text-center mb-6">Emoji Explorer</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 items-center">
          <div className="flex gap-2">
            <button
              onClick={loadRandom}
              className="px-3 py-2 bg-blue-600 text-white rounded"
              disabled={loading}
            >
              {loading ? 'Loading…' : 'Random Emoji'}
            </button>
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                const val = e.target.value
                setSelectedCategory(val)
                setSelectedGroup('')
                if (val) loadByCategory(val)
                else setEmojis([])
              }}
              className="w-full p-2 border rounded"
            >
              <option value="">-- Category --</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedGroup}
              onChange={(e) => {
                const val = e.target.value
                setSelectedGroup(val)
                setSelectedCategory('')
                if (val) loadByGroup(val)
                else setEmojis([])
              }}
              className="w-full p-2 border rounded"
            >
              <option value="">-- Group --</option>
              {groups.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchEmojis(query)}
              placeholder="Search emojis…"
              className="flex-1 p-2 border rounded"
            />
            <button
              onClick={() => searchEmojis(query)}
              className="px-3 py-2 bg-green-600 text-white rounded"
              disabled={loading}
            >
              Search
            </button>
          </div>
        </div>

        {error && <div className="text-red-500 mb-4">{error}</div>}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {emojis.length === 0 && !loading ? (
            <div className="col-span-full text-center text-gray-500">No emojis to show.</div>
          ) : (
            emojis.map((e) => (
              <div key={e.name + (e.unicode || Math.random())} className="p-3 border rounded text-center">
                <div className="emoji-card text-3xl mb-2" dangerouslySetInnerHTML={renderHtmlCode(e)} />
                <div className="font-medium text-sm truncate">{e.name}</div>
                <div className="text-xs text-gray-500 mt-1">{e.category} / {e.group}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
