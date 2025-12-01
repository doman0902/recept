import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function RecipeList({ token, user }) {
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([]) // <-- ÚJ STATE A NEVEKHEZ
  const [searchTerm, setSearchTerm] = useState('')
  const [showOnlyMine, setShowOnlyMine] = useState(false)
  
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const navigate = useNavigate()
  
  const [searchParams, setSearchParams] = useSearchParams() 
  const categoryFilter = searchParams.get('cat') 

  // Betöltéskor lekérjük a recepteket ÉS a kategóriákat is
  useEffect(() => { 
      fetchRecipes()
      fetchCategories() 
  }, [])

  const fetchRecipes = async () => {
    try {
        const res = await axios.get('http://localhost:8000/recipes/')
        setRecipes(res.data)
    } catch(e) { console.error(e) }
  }

  // Ez az új függvény, hogy tudjuk a neveket
  const fetchCategories = async () => {
    try {
        const res = await axios.get('http://localhost:8000/categories/')
        setCategories(res.data)
    } catch(e) { console.error(e) }
  }

  const handleDelete = async (id) => {
    if(!confirm("Biztosan törlöd ezt a receptet?")) return;
    try {
        await axios.delete(`http://localhost:8000/recipes/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        toast.success("Recept törölve!")
        setSelectedRecipe(null) 
        fetchRecipes()
    } catch(e) { toast.error("Hiba a törléskor!") }
  }

  const handleEdit = (id) => {
      setSelectedRecipe(null)
      navigate(`/recipes/edit/${id}`)
  }

  const clearFilter = () => {
      setSearchParams({}) 
  }

  // --- SEGÉDFÜGGVÉNY A NÉV MEGTALÁLÁSÁHOZ ---
  const getCategoryNameById = (id) => {
      const cat = categories.find(c => c.id === parseInt(id))
      return cat ? cat.name : "Ismeretlen kategória"
  }

  const filteredRecipes = recipes.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchOwn = !showOnlyMine || (r.owner_id === user.id)
    const matchCategory = !categoryFilter || (r.category && r.category.id === parseInt(categoryFilter))
    return matchSearch && matchOwn && matchCategory
  })

  return (
    <div style={{maxWidth: '1000px', margin: '0 auto'}}>
      
      <style>{`
        .recipe-card {
            transition: transform 0.2s, box-shadow 0.2s;
            cursor: pointer;
        }
        .recipe-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
            border-color: #3498db !important;
        }
        .modal-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.6);
            display: flex; justify-content: center; align-items: center;
            z-index: 1000;
            backdrop-filter: blur(3px);
        }
        .modal-content {
            background: white; padding: 30px; border-radius: 12px;
            width: 90%; max-width: 500px;
            box-shadow: 0 15px 30px rgba(0,0,0,0.2);
            position: relative;
            animation: fadeIn 0.3s;
        }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
      `}</style>

      {/* FEJLÉC */}
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
            <h2>🍳 Receptek</h2>
            
            {/* ITT A JAVÍTÁS: A név kiírása */}
            {categoryFilter && (
                <span style={{background: '#3498db', color: 'white', padding: '5px 15px', borderRadius: '20px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px'}}>
                    Szűrve: <b>{getCategoryNameById(categoryFilter)}</b> 
                    <button onClick={clearFilter} style={{background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontWeight: 'bold', marginLeft: '5px'}}>✕</button>
                </span>
            )}
        </div>
        
        <Link to="/recipes/new" style={{background: '#27ae60', color: 'white', textDecoration: 'none', padding: '10px 20px', borderRadius: '5px', fontWeight: 'bold'}}>
            + Új Recept
        </Link>
      </div>

      <div style={{background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center'}}>
        <input 
            type="text" placeholder="🔍 Keresés..." 
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            style={{flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc'}}
        />
        <label style={{cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', userSelect: 'none', color: '#555', fontWeight: 'bold'}}>
            <input 
                type="checkbox" 
                checked={showOnlyMine} 
                onChange={e => setShowOnlyMine(e.target.checked)} 
                style={{accentColor: "#3498db", width: "18px", height: "18px"}}
            /> 
            Csak a sajátjaim
        </label>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr', gap: '15px'}}>
        {filteredRecipes.length > 0 ? (
            filteredRecipes.map((recipe) => (
            <div 
                key={recipe.id} 
                className="recipe-card"
                onClick={() => setSelectedRecipe(recipe)}
                style={{ background: 'white', border: '1px solid #ddd', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}
            >
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <h3 style={{ margin: "0", color: "#2c3e50" }}>{recipe.title}</h3>
                    <span style={{ fontSize: "12px", backgroundColor: "#eef2f3", color: "#2980b9", padding: "4px 8px", borderRadius: "12px", fontWeight: "bold" }}>
                        {recipe.category ? recipe.category.name : "Nincs kategória"}
                    </span>
                </div>
            </div>
            ))
        ) : (
            <p style={{textAlign: 'center', color: '#999', padding: '20px'}}>Nincs a keresésnek megfelelő recept.</p>
        )}
      </div>

      {selectedRecipe && (
          <div className="modal-overlay" onClick={() => setSelectedRecipe(null)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setSelectedRecipe(null)} style={{position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer'}}>✕</button>
                  
                  <h2 style={{marginTop: 0, color: "#e67e22"}}>{selectedRecipe.title}</h2>
                  
                  <div style={{marginBottom: '20px'}}>
                    <span style={{ fontSize: "14px", backgroundColor: "#d5f5e3", color: "#27ae60", padding: "6px 12px", borderRadius: "15px", fontWeight: "bold" }}>
                        {selectedRecipe.category ? selectedRecipe.category.name : "Nincs kategória"}
                    </span>
                  </div>
                  
                  <div style={{
                      maxHeight: '300px', 
                      overflowY: 'auto', 
                      lineHeight: '1.6', 
                      color: '#444', 
                      marginBottom: '30px', 
                      borderTop: '1px solid #eee', 
                      paddingTop: '15px',
                      whiteSpace: 'pre-wrap'
                  }}>
                      {selectedRecipe.description}
                  </div>

                  {(user.isAdmin || selectedRecipe.owner_id === user.id) && (
                    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '20px', borderTop: '1px dashed #ddd', paddingTop: '20px'}}>
                        <button 
                            onClick={() => handleEdit(selectedRecipe.id)}
                            style={{backgroundColor: "#3498db", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold"}}
                        >
                            ✏️ Módosítás
                        </button>
                        <button 
                            onClick={() => handleDelete(selectedRecipe.id)} 
                            style={{backgroundColor: "#c0392b", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold"}}
                        >
                            🗑 Törlés
                        </button>
                    </div>
                  )}
              </div>
          </div>
      )}
    </div>
  )
}