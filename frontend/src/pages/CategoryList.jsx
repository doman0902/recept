import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function CategoryList({ token, isAdmin }) {
  const [categories, setCategories] = useState([])
  const [recipes, setRecipes] = useState([]) // Kell a statisztikához
  const [newName, setNewName] = useState('')
  const navigate = useNavigate()

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
        const [catRes, recRes] = await Promise.all([
            axios.get('http://localhost:8000/categories/'),
            axios.get('http://localhost:8000/recipes/')
        ])
        setCategories(catRes.data)
        setRecipes(recRes.data)
    } catch(e) { console.error(e) }
  }

  // Segédfüggvény: Hány recept van ebben a kategóriában?
  const countRecipes = (catId) => recipes.filter(r => r.category && r.category.id === catId).length

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
        await axios.post('http://localhost:8000/categories/', { name: newName }, { headers: { Authorization: `Bearer ${token}` } })
        toast.success("Kategória létrehozva!")
        setNewName('')
        fetchData()
    } catch(e) { toast.error("Hiba! Nincs jogod.") }
  }

  const handleDelete = async (id) => {
    if(!confirm("Törlöd a kategóriát?")) return;
    try {
        await axios.delete(`http://localhost:8000/categories/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        toast.success("Törölve!")
        fetchData()
    } catch(e) { toast.error("Nem törölhető (használatban van?)") }
  }

  return (
    <div style={{maxWidth: '800px', margin: '0 auto'}}>
      <h2>📂 Kategóriák Böngészése</h2>

      {/* CSAK ADMINNAK: Létrehozás */}
      {isAdmin && (
        <form onSubmit={handleCreate} style={{background: 'white', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'}}>
            <input type="text" placeholder="Új kategória neve" value={newName} onChange={e => setNewName(e.target.value)} required style={{flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc'}} />
            <button type="submit" style={{background: '#27ae60', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer'}}>+ Hozzáad</button>
        </form>
      )}

      {/* KÁRTYÁS LISTA */}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px'}}>
        {categories.map(cat => (
            <div 
                key={cat.id} 
                onClick={() => navigate(`/recipes?cat=${cat.id}`)} // <-- KATTINTÁSRA NAVIGÁLÁS
                style={{
                    background: 'white', 
                    padding: '20px', 
                    borderRadius: '10px', 
                    border: '1px solid #ddd', 
                    textAlign: 'center', 
                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)', 
                    position: 'relative',
                    cursor: 'pointer', // <-- KÉZ IKON
                    transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'} // Kis animáció
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                <div style={{fontSize: '40px', marginBottom: '10px'}}>📁</div>
                <h3 style={{margin: '0 0 5px 0', color: '#2c3e50'}}>{cat.name}</h3>
                <p style={{color: '#7f8c8d', margin: 0}}>
                    {countRecipes(cat.id)} db recept
                </p>

                {/* ADMIN GOMBOK (Figyelj, hogy a gomb klikk ne aktiválja a kártya klikket!) */}
                {isAdmin && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(cat.id); }} // stopPropagation kell!
                        style={{position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px'}}
                    >
                        🗑
                    </button>
                )}
            </div>
        ))}
      </div>
    </div>
  )
}