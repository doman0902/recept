import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'

// Komponensek és Oldalak importálása
import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'        // <-- MOST HOZTUK LÉTRE
import RecipeList from './pages/RecipeList'    // Ezt már bemásoltad előbb
import RecipeForm from './pages/RecipeForm'    // Ezt már bemásoltad előbb
import CategoryList from './pages/CategoryList' // Ezt már bemásoltad előbb

// Segédfüggvény a token dekódolásához
function parseJwt (token) {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        return null;
    }
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  // Itt tároljuk a bejelentkezett user adatait
  const [user, setUser] = useState({ id: null, email: '', isAdmin: false })

  useEffect(() => {
    if (token) {
        localStorage.setItem('token', token)
        const decoded = parseJwt(token)
        if (decoded) {
            setUser({ 
                id: decoded.id, 
                email: decoded.sub, 
                isAdmin: decoded.is_admin 
            })
        }
    } else {
        localStorage.removeItem('token')
        setUser({ id: null, email: '', isAdmin: false })
    }
  }, [token])

  const logout = () => { 
      setToken(null); 
      toast("Viszlát!", { icon: '👋' }); 
  }

  return (
    <BrowserRouter>
        {/* Ez kezeli a felugró üzeneteket */}
        <Toaster position="top-center" />
        
        {!token ? (
            // Ha nincs token, csak a Bejelentkezést mutatjuk
            <AuthPage onLogin={setToken} />
        ) : (
            // Ha van token, mutatjuk a Menüt és az Oldalakat
            <>
                <Navbar user={user} onLogout={logout} />
                
                <div style={{padding: '30px', background: '#f4f7f6', minHeight: 'calc(100vh - 60px)'}}>
                    <Routes>
                        {/* Alapértelmezett: átirányítás a receptekre */}
                        <Route path="/" element={<Navigate to="/recipes" />} />
                        
                        {/* Recept oldalak */}
                        <Route path="/recipes" element={<RecipeList token={token} user={user} />} />
                        <Route path="/recipes/new" element={<RecipeForm token={token} />} />
                        <Route path="/recipes/edit/:id" element={<RecipeForm token={token} />} />
                        
                        {/* Kategória oldal */}
                        <Route path="/categories" element={<CategoryList token={token} isAdmin={user.isAdmin} />} />
                    </Routes>
                </div>
            </>
        )}
    </BrowserRouter>
  )
}

export default App