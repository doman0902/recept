import { useState, useEffect } from 'react'
import axios from 'axios'

function App() {
  // --- ÁLLAPOTOK (STATE) ---
  const [recipes, setRecipes] = useState([])       // Receptek listája
  const [categories, setCategories] = useState([]) // Kategóriák listája (a legördülőhöz)
  
  // Az űrlap adatai
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: ''
  })

  // --- BETÖLTÉS ---
  useEffect(() => {
    fetchRecipes()
    fetchCategories() // Most már a kategóriákat is le kell kérni induláskor!
  }, [])

  // --- API HÍVÁSOK ---
  
  const fetchRecipes = async () => {
    try {
      const response = await axios.get('http://localhost:8000/recipes/')
      setRecipes(response.data)
    } catch (error) { console.error("Hiba a receptek lekérésekor:", error) }
  }

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:8000/categories/')
      setCategories(response.data)
    } catch (error) { console.error("Hiba a kategóriák lekérésekor:", error) }
  }

  // Új recept mentése
  const handleSubmit = async (e) => {
    e.preventDefault() // Ne frissüljön az oldal
    try {
      // Elküldjük a POST kérést
      await axios.post('http://localhost:8000/recipes/', {
        title: formData.title,
        description: formData.description,
        category_id: parseInt(formData.category_id) // Számmá alakítjuk, mert a backend int-et vár
      })
      
      // Ha sikerült:
      alert("Sikeres mentés!")
      fetchRecipes() // Frissítjük a listát
      setFormData({ title: '', description: '', category_id: '' }) // Ürítjük az űrlapot
    } catch (error) {
      console.error("Hiba a mentéskor:", error)
      alert("Hiba történt! Ellenőrizd, hogy választottál-e kategóriát.")
    }
  }

  return (
    <div style={{ padding: "20px", fontFamily: "Arial", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ color: "#2c3e50", textAlign: "center" }}>📖 Receptkönyv</h1>

      {/* --- ÚJ RECEPT ŰRLAP --- */}
      <div style={{ backgroundColor: "#eef2f3", padding: "20px", borderRadius: "10px", marginBottom: "30px" }}>
        <h3>🍳 Új recept felvétele</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          
          <input 
            type="text" 
            placeholder="Recept neve (pl. Palacsinta)" 
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            required 
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />

          <textarea 
            placeholder="Leírás / Recept..." 
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc", minHeight: "60px" }}
          />

          {/* Ez itt a "Read-only" kapcsolat megjelenítése: Választunk a meglévőkből */}
          <select 
            value={formData.category_id}
            onChange={(e) => setFormData({...formData, category_id: e.target.value})}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          >
            <option value="">-- Válassz kategóriát --</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

          <button type="submit" style={{ padding: "10px", backgroundColor: "#27ae60", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
            Mentés
          </button>
        </form>
      </div>

      {/* --- LISTA --- */}
      <div style={{ display: "grid", gap: "15px" }}>
        {recipes.map((recipe) => (
          <div key={recipe.id} style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "15px", backgroundColor: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <h2 style={{ margin: "0", color: "#e67e22" }}>{recipe.title}</h2>
                <span style={{ fontSize: "12px", backgroundColor: "#eee", padding: "4px 8px", borderRadius: "12px" }}>
                  {recipe.category ? recipe.category.name : "Nincs kategória"}
                </span>
            </div>
            <p style={{ color: "#555", marginTop: "10px" }}>{recipe.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App