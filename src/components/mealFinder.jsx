import React, { useEffect, useState } from 'react'
import axios from 'axios'

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1'

function buildIngredients(meal) {
  if (!meal) return []
  const items = []
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`]
    const measure = meal[`strMeasure${i}`]
    if (ing && ing.trim()) items.push(`${ing.trim()}${measure ? ' - ' + measure.trim() : ''}`)
  }
  return items
}

export default function MealFinder() {
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState([])
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [modalMeal, setModalMeal] = useState(null)

  useEffect(() => {
    loadCategories()
  }, [])

  async function loadCategories() {
    try {
      const res = await axios.get(`${BASE_URL}/list.php?c=list`)
      setCategories((res.data && res.data.meals) || [])
    } catch (err) {
      console.error(err)
    }
  }

  async function searchMeals(q) {
    if (!q) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/search.php`, { params: { s: q } })
      setMeals((res.data && res.data.meals) || [])
    } catch (err) {
      console.error(err)
      setError('Search failed')
      setMeals([])
    } finally {
      setLoading(false)
    }
  }

  async function filterByCategory(cat) {
    if (!cat) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/filter.php`, { params: { c: cat } })
      setMeals((res.data && res.data.meals) || [])
    } catch (err) {
      console.error(err)
      setError('Failed to load category')
      setMeals([])
    } finally {
      setLoading(false)
    }
  }

  async function randomMeal() {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${BASE_URL}/random.php`)
      setMeals((res.data && res.data.meals) || [])
    } catch (err) {
      console.error(err)
      setError('Failed to load random meal')
      setMeals([])
    } finally {
      setLoading(false)
    }
  }

  async function showMealDetails(id) {
    if (!id) return
    setLoading(true)
    try {
      const res = await axios.get(`${BASE_URL}/lookup.php`, { params: { i: id } })
      const meal = res.data && res.data.meals ? res.data.meals[0] : null
      setModalMeal(meal)
    } catch (err) {
      console.error(err)
      setError('Failed to load details')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen bg-gray-100 flex items-start md:items-center justify-center p-6">
      <div className="w-full max-w-6xl overflow-auto max-h-screen">
        <h1 className="text-2xl md:text-3xl font-semibold text-center mb-6">🍳 Meal Finder</h1>

        <div className="flex flex-wrap gap-3 items-center justify-center mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchMeals(query.trim())}
            placeholder="Search meal by name"
            className="px-3 py-2 border rounded w-full md:w-1/3"
          />
          <button onClick={() => searchMeals(query.trim())} className="px-4 py-2 bg-blue-600 text-black rounded">Search</button>

          <select
            onChange={(e) => filterByCategory(e.target.value)}
            defaultValue={''}
            className="px-3 py-2 border rounded"
          >
            <option value="">-- Category --</option>
            {categories.map((c) => (
              <option key={c.strCategory} value={c.strCategory}>{c.strCategory}</option>
            ))}
          </select>

          <button onClick={randomMeal} className="px-4 py-2 bg-green-600 text-black-900 rounded">Random Meal</button>
        </div>

        {loading && <div className="text-center text-gray-600 mb-4">Loading…</div>}
        {error && <div className="text-center text-red-500 mb-4">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {meals.length === 0 && !loading ? (
            <div className="col-span-full text-center text-gray-500">No meals found.</div>
          ) : (
            meals.map((m) => (
              <div key={m.idMeal} className="bg-white rounded shadow overflow-hidden">
                <img src={m.strMealThumb} alt={m.strMeal} className="w-full h-48 object-cover" />
                <div className="p-3">
                  <h3 className="font-semibold text-sm truncate">{m.strMeal}</h3>
                  <p className="text-xs text-gray-500">{m.strCategory} • {m.strArea}</p>
                  <div className="mt-3">
                    <button onClick={() => showMealDetails(m.idMeal)} className="px-3 py-1 border rounded text-sm">View Recipe</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal */}
        {modalMeal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white max-w-3xl w-full rounded shadow-lg overflow-auto max-h-[90vh]">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">{modalMeal.strMeal}</h3>
                <button onClick={() => setModalMeal(null)} className="text-gray-600 px-2 py-1">Close</button>
              </div>

              <div className="p-4">
                <img src={modalMeal.strMealThumb} alt={modalMeal.strMeal} className="w-full h-auto rounded mb-4" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h6 className="font-semibold">Category</h6>
                    <div className="text-sm text-gray-700 mb-2">{modalMeal.strCategory}</div>

                    <h6 className="font-semibold">Area</h6>
                    <div className="text-sm text-gray-700 mb-2">{modalMeal.strArea}</div>

                    <h6 className="font-semibold">Ingredients</h6>
                    <ul className="list-disc list-inside text-sm text-gray-700 mb-2">
                      {buildIngredients(modalMeal).map((it, idx) => (
                        <li key={idx}>{it}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h6 className="font-semibold">Instructions</h6>
                    <p className="text-sm text-gray-700 whitespace-pre-line">{modalMeal.strInstructions}</p>

                    {modalMeal.strYoutube && (
                      <a href={modalMeal.strYoutube} target="_blank" rel="noreferrer" className="inline-block mt-3 px-3 py-2 bg-red-600 text-white rounded">Watch on YouTube</a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
