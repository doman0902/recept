import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function CategoryList({ token, isAdmin }) {
  const [categories, setCategories] = useState([])
  const [recipes, setRecipes] = useState([]) 
  const [newName, setNewName] = useState('')
  const navigate = useNavigate()

  // Állapotok a szerkesztéshez
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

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
    if(!confirm("Törlöd a kategóriát? A benne lévő receptek is törlődnek!")) return;
    try {
        await axios.delete(`http://localhost:8000/categories/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        toast.success("Törölve!")
        fetchData()
    } catch(e) { toast.error("Hiba a törléskor!") }
  }

  // --- ÚJ: SZERKESZTÉS LOGIKA ---
  const startEdit = (cat) => {
      setEditingId(cat.id)
      setEditName(cat.name)
  }

  const saveEdit = async () => {
      try {
          await axios.put(`http://localhost:8000/categories/${editingId}`, { name: editName }, { headers: { Authorization: `Bearer ${token}` } })
          toast.success("Átnevezve!")
          setEditingId(null)
          fetchData()
      } catch(e) { toast.error("Hiba a mentéskor!") }
  }

  return (
    <div style={{maxWidth: '800px', margin: '0 auto'}}>
      <h2>📂 Kategóriák Böngészése</h2>

      {/* Létrehozás (Csak Admin) */}
      {isAdmin && (
        <form onSubmit={handleCreate} style={{background: 'white', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'}}>
            <input type="text" placeholder="Új kategória neve" value={newName} onChange={e => setNewName(e.target.value)} required style={{flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc'}} />
            <button type="submit" style={{background: '#27ae60', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer'}}>+ Hozzáad</button>
        </form>
      )}

      {/* KÁRTYÁS LISTA */}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px'}}>
        {categories.map(cat => (
            <div 
                key={cat.id} 
                // Ha épp nem szerkesztjük, akkor kattintható
                onClick={() => { if(editingId !== cat.id) navigate(`/recipes?cat=${cat.id}`) }}
                style={{
                    background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid #ddd', 
                    textAlign: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', position: 'relative',
                    cursor: editingId !== cat.id ? 'pointer' : 'default', 
                    transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => { if(editingId !== cat.id) e.currentTarget.style.transform = 'scale(1.03)' }}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                <div style={{fontSize: '40px', marginBottom: '10px'}}>📁</div>
                
                {/* HA SZERKESZTÜNK: Input mező jelenik meg */}
                {editingId === cat.id ? (
                    <div onClick={e => e.stopPropagation()} style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
                        <input value={editName} onChange={e => setEditName(e.target.value)} style={{padding: '5px', width: '100%'}} autoFocus />
                        <div style={{display: 'flex', gap: '5px', justifyContent: 'center'}}>
                            <button onClick={saveEdit} style={{background: '#2980b9', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}>Mentés</button>
                            <button onClick={() => setEditingId(null)} style={{background: '#95a5a6', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}>Mégse</button>
                        </div>
                    </div>
                ) : (
                    // HA NEM SZERKESZTÜNK: Cím és gombok
                    <>
                        <h3 style={{margin: '0 0 5px 0', color: '#2c3e50'}}>{cat.name}</h3>
                        <p style={{color: '#7f8c8d', margin: 0}}>{countRecipes(cat.id)} db recept</p>

                        {/* ADMIN GOMBOK (Szerkesztés és Törlés) */}
                        {isAdmin && (
                            <div style={{position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '5px'}}>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); startEdit(cat); }} 
                                    style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px'}} title="Szerkesztés"
                                >
                                    ✏️
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleDelete(cat.id); }} 
                                    style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px'}} title="Törlés"
                                >
                                    🗑
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        ))}
      </div>
    </div>
  )
}