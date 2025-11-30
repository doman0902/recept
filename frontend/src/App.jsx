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
  
  // Admin regisztrációhoz
  const [isAdminRegister, setIsAdminRegister] = useState(false)
  const [adminSecret, setAdminSecret] = useState('') 

  const handleSubmit = async (e) => {
    e.preventDefault()
    const loadingToast = toast.loading('Feldolgozás...')
    try {
      if (isLogin) {
        // LOGIN
        const params = new URLSearchParams()
        params.append('username', email)
        params.append('password', password)
        const response = await axios.post('http://localhost:8000/token', params)
        toast.dismiss(loadingToast)
        toast.success("Sikeres belépés!")
        onLogin(response.data.access_token)
      } else {
        // REGISZTRÁCIÓ
        await axios.post('http://localhost:8000/users/', { 
            email, 
            password,
            is_admin: isAdminRegister,
            admin_secret: isAdminRegister ? adminSecret : null 
        })
        toast.dismiss(loadingToast)
        toast.success("Sikeres regisztráció! Most már beléphetsz.")
        setIsLogin(true)
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      if (error.response && error.response.status === 403) {
        toast.error("Hibás Admin Kulcs!")
      } else if (error.response && error.response.status === 400) {
        toast.error("Ez az email már foglalt!")
      } else {
        toast.error("Hiba! Ellenőrizd az adatokat.")
      }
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
                    <input 
                        type="password" 
                        placeholder="Titkos Admin Kulcs" 
                        value={adminSecret} 
                        onChange={e => setAdminSecret(e.target.value)} 
                        required 
                        style={{ width: '90%', padding: "8px", borderRadius: "5px", border: "1px solid #e74c3c" }} 
                    />
                )}
            </div>
        )}

        <button type="submit" style={{ padding: "10px", backgroundColor: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          {isLogin ? "Belépés" : "Regisztráció"}
        </button>
      </form>
      <p style={{ marginTop: "15px", cursor: "pointer", color: "#7f8c8d", textDecoration: "underline" }} onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? "Nincs még fiókod? Regisztrálj!" : "Van már fiókod? Lépj be!"}
      </p>
    </div>
  )
}

// --- FŐ ALKALMAZÁS ---
function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([])
  
  // Felhasználói adatok
  const [myEmail, setMyEmail] = useState('') 
  const [myId, setMyId] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  // Szűrők
  const [searchTerm, setSearchTerm] = useState('') 
  const [showOnlyMine, setShowOnlyMine] = useState(false)

  // Űrlapok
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

  const handleDelete = async (id) => {
    if(!confirm("Biztosan törölni akarod?")) return;
    try {
        await axios.delete(`http://localhost:8000/recipes/${id}`, getAuthHeader())
        toast.success("Sikeres törlés")
        fetchRecipes()
    } catch (error) { toast.error("Hiba a törléskor! (Nem a te recepted)") }
  }

  // --- SZŰRÉSI LOGIKA ---
  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOwn = !showOnlyMine || (recipe.owner_id === myId);
    return matchesSearch && matchesOwn; 
  });


  return (
    <div style={{ padding: "20px", fontFamily: "Arial", maxWidth: "900px", margin: "0 auto" }}>
      <Toaster position="top-center" reverseOrder={false} />

      {!token ? (
        <AuthScreen onLogin={(t) => setToken(t)} />
      ) : (
        <>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: "20px"}}>
            <h1 style={{ color: "#2c3e50", margin: 0 }}>📖 Receptkönyv Manager</h1>
            <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                <div style={{textAlign: 'right', fontSize: '13px', color: '#7f8c8d'}}>
                    <div>Belépve: <b>{myEmail}</b></div>
                    <div style={{color: isAdmin ? '#e67e22' : '#95a5a6', fontWeight: 'bold'}}>
                        {isAdmin ? 'ADMIN JOG' : 'Felhasználó'}
                    </div>
                </div>
                <button onClick={() => { setToken(null); toast("Viszlát!", { icon: '👋' }); }} style={{backgroundColor: "#7f8c8d", color: "white", border: "none", padding: "8px 15px", borderRadius: "5px", cursor: "pointer"}}>
                Kijelentkezés
                </button>
            </div>
          </div>

          {/* KERESŐ ÉS SZŰRŐ */}
          <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "8px", display: "flex", gap: "15px", alignItems: "center" }}>
            <input 
                type="text" 
                placeholder="🔍 Keress receptet cím alapján..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ flex: 1, padding: "10px", borderRadius: "5px", border: "1px solid #ccc", fontSize: "16px" }}
            />
             <label style={{ display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", userSelect: "none", fontWeight: "bold", color: "#555" }}>
                <input 
                    type="checkbox" 
                    checked={showOnlyMine} 
                    onChange={(e) => setShowOnlyMine(e.target.checked)} 
                    style={{accentColor: "#3498db", width: "18px", height: "18px"}}
                />
                Csak a sajátjaim
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isAdmin ? "1fr 2fr" : "1fr", gap: "20px", marginBottom: "30px" }}>
            
            {/* KATEGÓRIA - CSAK ADMINNAK */}
            {isAdmin && (
                <div style={{ backgroundColor: "#e8f6f3", padding: "20px", borderRadius: "10px" }}>
                <h3 style={{marginTop: 0, color: "#16a085"}}>1. Új Kategória</h3>
                <form onSubmit={handleCategorySubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <input type="text" placeholder="Pl. Levesek" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} required style={{ padding: "8px" }} />
                    <button type="submit" style={{ padding: "8px", backgroundColor: "#16a085", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Létrehozás</button>
                </form>
                <ul style={{marginTop: "15px", paddingLeft: "20px", color: "#555"}}>
                    {categories.map(c => <li key={c.id}>{c.name}</li>)}
                </ul>
                </div>
            )}

            {/* RECEPT FELVÉTEL */}
            <div style={{ backgroundColor: "#f4f6f7", padding: "20px", borderRadius: "10px" }}>
              <h3 style={{marginTop: 0, color: "#2980b9"}}>
                  {isAdmin ? "2. Új Recept" : "Új Recept Felvétele"}
              </h3>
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

          {/* LISTA */}
          <div style={{ display: "grid", gap: "15px" }}>
            {filteredRecipes.length > 0 ? (
                filteredRecipes.map((recipe) => (
                <div key={recipe.id} style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "15px", backgroundColor: "#fff", boxShadow: "0 2px 5px rgba(0,0,0,0.05)" }}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                        <div>
                            <h2 style={{ margin: "0 0 5px 0", color: "#e67e22" }}>{recipe.title}</h2>
                            <span style={{ fontSize: "12px", backgroundColor: "#eee", padding: "4px 8px", borderRadius: "12px", color: "#555" }}>
                            {recipe.category ? recipe.category.name : "Nincs kategória"}
                            </span>
                            <p style={{ color: "#666", marginTop: "10px" }}>{recipe.description}</p>
                        </div>
                        {/* TÖRLÉS GOMB: Csak ha Admin vagy, vagy ha a Tied a recept */}
                        {(isAdmin || recipe.owner_id === myId) && (
                            <button onClick={() => handleDelete(recipe.id)} style={{backgroundColor: "#c0392b", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer"}}>Törlés</button>
                        )}
                    </div>
                </div>
                ))
            ) : (
                <p style={{textAlign: 'center', color: '#999'}}>Nincs a keresésnek megfelelő recept.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default App