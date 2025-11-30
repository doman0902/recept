import { useState, useEffect } from 'react'
import axios from 'axios'
import toast, { Toaster } from 'react-hot-toast'

// --- SEGÉDFÜGGVÉNY: Token dekódolása ---
function parseJwt (token) {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        return null;
    }
}

// --- BEJELENTKEZÉS KOMPONENS ---
function AuthScreen({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdminRegister, setIsAdminRegister] = useState(false)
  const [adminSecret, setAdminSecret] = useState('') 

  const handleSubmit = async (e) => {
    e.preventDefault()
    const loadingToast = toast.loading('Feldolgozás...')
    try {
      if (isLogin) {
        const params = new URLSearchParams()
        params.append('username', email)
        params.append('password', password)
        const response = await axios.post('http://localhost:8000/token', params)
        toast.dismiss(loadingToast)
        toast.success("Sikeres belépés!")
        onLogin(response.data.access_token)
      } else {
        await axios.post('http://localhost:8000/users/', { 
            email, password, is_admin: isAdminRegister, admin_secret: isAdminRegister ? adminSecret : null 
        })
        toast.dismiss(loadingToast)
        toast.success("Sikeres regisztráció!")
        setIsLogin(true)
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      if (error.response?.status === 403) toast.error("Hibás Admin Kulcs!")
      else if (error.response?.status === 400) toast.error("Ez az email már foglalt!")
      else toast.error("Hiba! Ellenőrizd az adatokat.")
    }
  }

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "30px", border: "1px solid #ddd", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.1)", textAlign: "center" }}>
      <h2 style={{ color: "#2c3e50" }}>{isLogin ? "Bejelentkezés" : "Regisztráció"}</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input type="email" placeholder="Email cím" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }} />
        <input type="password" placeholder="Jelszó" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }} />
        
        {!isLogin && (
            <div style={{backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '5px', border: '1px dashed #ccc'}}>
                <label style={{display: 'flex', gap: '10px', justifyContent: 'center', cursor: 'pointer', marginBottom: isAdminRegister ? '10px' : '0'}}>
                    <input type="checkbox" checked={isAdminRegister} onChange={e => setIsAdminRegister(e.target.checked)} />
                    <b>Admin joggal regisztrálok</b>
                </label>
                {isAdminRegister && (
                    <input type="password" placeholder="Titkos Admin Kulcs" value={adminSecret} onChange={e => setAdminSecret(e.target.value)} required style={{ width: '90%', padding: "8px", borderRadius: "5px", border: "1px solid #e74c3c" }} />
                )}
            </div>
        )}

        <button type="submit" style={{ padding: "10px", backgroundColor: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>{isLogin ? "Belépés" : "Regisztráció"}</button>
      </form>
      <p style={{ marginTop: "15px", cursor: "pointer", color: "#7f8c8d", textDecoration: "underline" }} onClick={() => setIsLogin(!isLogin)}>{isLogin ? "Nincs még fiókod? Regisztrálj!" : "Van már fiókod? Lépj be!"}</p>
    </div>
  )
}

// --- FŐ ALKALMAZÁS ---
function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([])
  
  const [myEmail, setMyEmail] = useState('') 
  const [myId, setMyId] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  const [searchTerm, setSearchTerm] = useState('') 
  const [showOnlyMine, setShowOnlyMine] = useState(false)
  
  // Részletes nézethez
  const [selectedRecipe, setSelectedRecipe] = useState(null)

  // ÚJ STATE: Törlés megerősítéséhez
  const [recipeToDelete, setRecipeToDelete] = useState(null) // Itt tároljuk annak az ID-ját, amit törölni akarnak

  const [formData, setFormData] = useState({ title: '', description: '', category_id: '' })
  const [newCategoryName, setNewCategoryName] = useState('')

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
      const decoded = parseJwt(token)
      if (decoded) {
        setMyEmail(decoded.sub || '')
        setIsAdmin(decoded.is_admin || false)
        setMyId(decoded.id || null)
      }
      fetchRecipes()
      fetchCategories()
    } else {
      localStorage.removeItem('token')
      setRecipes([])
      setMyEmail('')
      setIsAdmin(false)
      setMyId(null)
    }
  }, [token])

  const fetchRecipes = async () => {
    try {
      const response = await axios.get('http://localhost:8000/recipes/')
      setRecipes(response.data)
    } catch (error) { console.error(error) }
  }

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:8000/categories/')
      setCategories(response.data)
    } catch (error) { console.error(error) }
  }

  const getAuthHeader = () => ({ headers: { Authorization: `Bearer ${token}` } })

  const handleCategorySubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('http://localhost:8000/categories/', { name: newCategoryName }, getAuthHeader())
      toast.success("Kategória létrehozva!")
      setNewCategoryName('')
      fetchCategories()
    } catch (error) { toast.error("Hiba! Nincs jogosultságod vagy létezik.") }
  }

  const handleRecipeSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('http://localhost:8000/recipes/', {
        title: formData.title,
        description: formData.description,
        category_id: parseInt(formData.category_id)
      }, getAuthHeader())
      toast.success("Recept elmentve!")
      setFormData({ title: '', description: '', category_id: '' })
      fetchRecipes()
    } catch (error) { toast.error("Hiba a mentéskor!") }
  }

  // --- MÓDOSÍTOTT TÖRLÉS LOGIKA ---
  
  // 1. Ez csak elindítja a folyamatot (megnyitja a popupot)
  const initiateDelete = (id) => {
    setRecipeToDelete(id) 
  }

  // 2. Ez végzi a tényleges törlést
  const confirmDelete = async () => {
    if (!recipeToDelete) return;
    
    try {
        await axios.delete(`http://localhost:8000/recipes/${recipeToDelete}`, getAuthHeader())
        toast.success("Sikeres törlés")
        
        // Bezárjuk az ablakokat
        setRecipeToDelete(null)
        setSelectedRecipe(null) 
        
        fetchRecipes()
    } catch (error) { 
        toast.error("Hiba a törléskor!") 
        setRecipeToDelete(null)
    }
  }

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOwn = !showOnlyMine || (recipe.owner_id === myId);
    return matchesSearch && matchesOwn; 
  });


  return (
    <div style={{ padding: "20px", fontFamily: "Arial", maxWidth: "900px", margin: "0 auto" }}>
      <Toaster position="top-center" reverseOrder={false} />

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
        /* Külön stílus a megerősítő ablaknak */
        .confirm-modal {
            background: white; padding: 25px; border-radius: 10px;
            width: 300px; text-align: center;
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
            animation: popIn 0.2s;
        }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        @keyframes popIn { from { transform: scale(0.8); } to { transform: scale(1); } }
      `}</style>

      {!token ? (
        <AuthScreen onLogin={(t) => setToken(t)} />
      ) : (
        <>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: "20px"}}>
            <h1 style={{ color: "#2c3e50", margin: 0 }}>📖 Receptkönyv Manager</h1>
            <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                <div style={{textAlign: 'right', fontSize: '13px', color: '#7f8c8d'}}>
                    <div>Belépve: <b>{myEmail}</b></div>
                    <div style={{color: isAdmin ? '#e67e22' : '#95a5a6', fontWeight: 'bold'}}>{isAdmin ? 'ADMIN JOG' : 'Felhasználó'}</div>
                </div>
                <button onClick={() => { setToken(null); toast("Viszlát!", { icon: '👋' }); }} style={{backgroundColor: "#7f8c8d", color: "white", border: "none", padding: "8px 15px", borderRadius: "5px", cursor: "pointer"}}>Kijelentkezés</button>
            </div>
          </div>

          <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "8px", display: "flex", gap: "15px", alignItems: "center" }}>
            <input type="text" placeholder="🔍 Keress receptet cím alapján..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ flex: 1, padding: "10px", borderRadius: "5px", border: "1px solid #ccc", fontSize: "16px" }} />
             <label style={{ display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", userSelect: "none", fontWeight: "bold", color: "#555" }}>
                <input type="checkbox" checked={showOnlyMine} onChange={(e) => setShowOnlyMine(e.target.checked)} style={{accentColor: "#3498db", width: "18px", height: "18px"}} />
                Csak a sajátjaim
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isAdmin ? "1fr 2fr" : "1fr", gap: "20px", marginBottom: "30px" }}>
            {isAdmin && (
                <div style={{ backgroundColor: "#e8f6f3", padding: "20px", borderRadius: "10px" }}>
                <h3 style={{marginTop: 0, color: "#16a085"}}>1. Új Kategória</h3>
                <form onSubmit={handleCategorySubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <input type="text" placeholder="Pl. Levesek" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} required style={{ padding: "8px" }} />
                    <button type="submit" style={{ padding: "8px", backgroundColor: "#16a085", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Létrehozás</button>
                </form>
                <ul style={{marginTop: "15px", paddingLeft: "20px", color: "#555"}}>{categories.map(c => <li key={c.id}>{c.name}</li>)}</ul>
                </div>
            )}
            <div style={{ backgroundColor: "#f4f6f7", padding: "20px", borderRadius: "10px" }}>
              <h3 style={{marginTop: 0, color: "#2980b9"}}>{isAdmin ? "2. Új Recept" : "Új Recept Felvétele"}</h3>
              <form onSubmit={handleRecipeSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <input type="text" placeholder="Recept neve" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required style={{ padding: "8px" }} />
                <textarea placeholder="Leírás..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required style={{ padding: "8px", minHeight: "60px" }} />
                <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required style={{ padding: "8px" }}>
                  <option value="">-- Válassz kategóriát --</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
                <button type="submit" style={{ padding: "8px", backgroundColor: "#2980b9", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Recept Mentése</button>
              </form>
            </div>
          </div>

          {/* LISTA NÉZET */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "15px" }}>
            {filteredRecipes.length > 0 ? (
                filteredRecipes.map((recipe) => (
                <div 
                    key={recipe.id} 
                    className="recipe-card"
                    onClick={() => setSelectedRecipe(recipe)}
                    style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "20px", backgroundColor: "#fff", boxShadow: "0 2px 5px rgba(0,0,0,0.05)" }}
                >
                    <h3 style={{ margin: "0 0 10px 0", color: "#2c3e50" }}>{recipe.title}</h3>
                    <span style={{ fontSize: "12px", backgroundColor: "#eef2f3", color: "#2980b9", padding: "4px 8px", borderRadius: "12px", fontWeight: "bold" }}>
                        {recipe.category ? recipe.category.name : "Nincs kategória"}
                    </span>
                </div>
                ))
            ) : (
                <p style={{textAlign: 'center', color: '#999', gridColumn: "1/-1"}}>Nincs a keresésnek megfelelő recept.</p>
            )}
          </div>

          {/* --- RÉSZLETES MODAL --- */}
          {selectedRecipe && !recipeToDelete && (
              <div className="modal-overlay" onClick={() => setSelectedRecipe(null)}>
                  <div className="modal-content" onClick={e => e.stopPropagation()}>
                      <button onClick={() => setSelectedRecipe(null)} style={{position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer'}}>✕</button>
                      
                      <h2 style={{marginTop: 0, color: "#e67e22"}}>{selectedRecipe.title}</h2>
                      <div style={{marginBottom: '20px'}}>
                        <span style={{ fontSize: "14px", backgroundColor: "#d5f5e3", color: "#27ae60", padding: "6px 12px", borderRadius: "15px", fontWeight: "bold" }}>
                            {selectedRecipe.category ? selectedRecipe.category.name : "Nincs kategória"}
                        </span>
                      </div>
                      <div style={{maxHeight: '300px', overflowY: 'auto', lineHeight: '1.6', color: '#444', marginBottom: '30px', borderTop: '1px solid #eee', paddingTop: '15px',whiteSpace: 'pre-wrap'}}>
                          {selectedRecipe.description}
                      </div>

                      {(isAdmin || selectedRecipe.owner_id === myId) && (
                        <div style={{textAlign: 'right'}}>
                            <button 
                                onClick={() => initiateDelete(selectedRecipe.id)}  // <-- ITT HÍVJUK AZ ÚJ FÜGGVÉNYT
                                style={{backgroundColor: "#c0392b", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold"}}
                            >
                                🗑 Recept Törlése
                            </button>
                        </div>
                      )}
                  </div>
              </div>
          )}

          {/* --- TÖRLÉS MEGERŐSÍTŐ MODAL (ÚJ!) --- */}
          {recipeToDelete && (
              <div className="modal-overlay">
                  <div className="confirm-modal">
                      <div style={{fontSize: '40px', marginBottom: '10px'}}>⚠️</div>
                      <h3 style={{margin: '0 0 10px 0', color: '#c0392b'}}>Biztosan törlöd?</h3>
                      <p style={{color: '#666', marginBottom: '20px'}}>Ezt a műveletet nem lehet visszavonni.</p>
                      
                      <div style={{display: 'flex', gap: '10px', justifyContent: 'center'}}>
                          <button 
                            onClick={() => setRecipeToDelete(null)} 
                            style={{padding: '8px 15px', border: '1px solid #ccc', background: '#fff', borderRadius: '5px', cursor: 'pointer'}}
                          >
                            Mégsem
                          </button>
                          <button 
                            onClick={confirmDelete} 
                            style={{padding: '8px 15px', border: 'none', background: '#c0392b', color: 'white', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold'}}
                          >
                            Törlés
                          </button>
                      </div>
                  </div>
              </div>
          )}

        </>
      )}
    </div>
  )
}

export default App