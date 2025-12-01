import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function RecipeForm({ token }) {
  const { id } = useParams() // URL-ből kiolvassuk az ID-t (ha van)
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({ title: '', description: '', category_id: '' })
  const [categories, setCategories] = useState([])
  const isEditMode = !!id

  useEffect(() => {
    fetchCategories()
    if (isEditMode) fetchRecipeData()
  }, [id])

  const fetchCategories = async () => {
    const res = await axios.get('http://localhost:8000/categories/')
    setCategories(res.data)
  }

  const fetchRecipeData = async () => {
    try {
        const res = await axios.get('http://localhost:8000/recipes/') // Egyszerűsítés: lekérjük mindet és megkeressük
        const recipe = res.data.find(r => r.id === parseInt(id))
        if (recipe) {
            setFormData({
                title: recipe.title,
                description: recipe.description,
                category_id: recipe.category?.id || ''
            })
        }
    } catch(e) { toast.error("Nem sikerült betölteni az adatokat.") }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
        const payload = {
            title: formData.title,
            description: formData.description,
            category_id: parseInt(formData.category_id)
        }
        
        if (isEditMode) {
            // UPDATE (PUT)
            await axios.put(`http://localhost:8000/recipes/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } })
            toast.success("Recept sikeresen módosítva!")
        } else {
            // CREATE (POST)
            await axios.post('http://localhost:8000/recipes/', payload, { headers: { Authorization: `Bearer ${token}` } })
            toast.success("Recept sikeresen létrehozva!")
        }
        navigate('/recipes') // Vissza a listára
    } catch (e) { toast.error("Hiba a mentéskor!") }
  }

  return (
    <div style={{maxWidth: '600px', margin: '0 auto', background: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)'}}>
      <h2>{isEditMode ? "✏️ Recept Szerkesztése" : "➕ Új Recept Felvétele"}</h2>
      
      <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
        <div>
            <label>Recept Neve:</label>
            <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc'}} />
        </div>
        
        <div>
            <label>Kategória:</label>
            <select value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})} required style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc'}}>
                <option value="">-- Válassz --</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
        </div>

        <div>
            <label>Leírás / Elkészítés:</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', minHeight: '150px'}} />
        </div>

        <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
            <button type="submit" style={{flex: 1, padding: '12px', background: isEditMode ? '#3498db' : '#27ae60', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold'}}>
                {isEditMode ? "Módosítás Mentése" : "Létrehozás"}
            </button>
            <button type="button" onClick={() => navigate('/recipes')} style={{padding: '12px 20px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer'}}>
                Mégse
            </button>
        </div>
      </form>
    </div>
  )
}