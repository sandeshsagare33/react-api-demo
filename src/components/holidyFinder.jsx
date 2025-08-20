import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = 'https://date.nager.at/api/v3'
const DEFAULT_COUNTRY = 'GB'

export default function HolidyFinder() {
  const now = new Date()
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const [country, setCountry] = useState(DEFAULT_COUNTRY)
  const [monthValue, setMonthValue] = useState(defaultMonth)
  const [cache, setCache] = useState({}) // key: `${country}-${year}` -> array
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const yearFromMonth = (mv) => mv.split('-')[0]

  const loadHolidays = async (countryCode, year) => {
    const key = `${countryCode}-${year}`
    if (cache[key]) {
      return cache[key]
    }
    setLoading(true)
    setError(null)
    try {
      const url = `${API_BASE}/PublicHolidays/${year}/${countryCode}`
      const res = await axios.get(url)
      const data = Array.isArray(res.data) ? res.data : []
      setCache((c) => ({ ...c, [key]: data }))
      return data
    } catch (err) {
      console.error('Holidays API error', err)
      setError('Failed to load holidays')
      return []
    } finally {
      setLoading(false)
    }
  }

  const displayMonth = async (mv = monthValue, countryCode = country) => {
    const year = yearFromMonth(mv)
    const data = await loadHolidays(countryCode, year)
    if (!data || data.length === 0) {
      setHolidays([])
      return
    }
    const month = parseInt(mv.split('-')[1], 10)
    const filtered = data.filter((h) => {
      try {
        const d = new Date(h.date)
        return d.getMonth() + 1 === month
      } catch (e) {
        return false
      }
    })
    setHolidays(filtered)
  }

  useEffect(() => {
    // initial load
    displayMonth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // when month or country changes, update display
    displayMonth(monthValue, country)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthValue, country])

  return (
    <div className="h-screen bg-gray-50 p-6 flex items-center justify-center">
      <div className="w-full max-w-4xl">
        <h2 className="text-2xl font-semibold text-center mb-6">🎉 Holiday Finder — Super Fast</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="p-2 border rounded"
          >
            <option value="US">United States</option>
            <option value="GB">United Kingdom</option>
            <option value="CA">Canada</option>
            <option value="AU">Australia</option>
          </select>

          <input
            type="month"
            value={monthValue}
            onChange={(e) => setMonthValue(e.target.value)}
            className="p-2 border rounded"
          />

          <button
            onClick={() => displayMonth(monthValue, country)}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            {loading ? 'Loading…' : 'Load Holidays'}
          </button>
        </div>

        <div className="overflow-auto bg-white rounded shadow">
          <table className="min-w-full text-left table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Local Name</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Country</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">Loading...</td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-red-500">{error}</td>
                </tr>
              )}

              {!loading && !error && holidays.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">No holidays found.</td>
                </tr>
              )}

              {!loading && !error && holidays.map((h) => (
                <tr key={h.date}>
                  <td className="px-4 py-2 align-top">{h.date}</td>
                  <td className="px-4 py-2 align-top">{h.localName}</td>
                  <td className="px-4 py-2 align-top">{h.name}</td>
                  <td className="px-4 py-2 align-top">{country}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
