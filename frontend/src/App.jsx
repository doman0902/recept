import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'

import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'
import RecipeList from './pages/RecipeList'
import RecipeForm from './pages/RecipeForm'
import CategoryList from './pages/CategoryList'

function parseJwt (token) {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        return null;
    }
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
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
        <Toaster position="top-center" />
        
        {!token ? (
            <AuthPage onLogin={setToken} />
        ) : (
            <>
                <Navbar user={user} onLogout={logout} />
                
                <div style={{padding: '30px', background: '#f4f7f6', minHeight: 'calc(100vh - 60px)'}}>
                    <Routes>
                        <Route path="/" element={<Navigate to="/recipes" />} />
                        
                        <Route path="/recipes" element={<RecipeList token={token} user={user} />} />
                        <Route path="/recipes/new" element={<RecipeForm token={token} />} />
                        <Route path="/recipes/edit/:id" element={<RecipeForm token={token} />} />
                        
                        <Route path="/categories" element={<CategoryList token={token} isAdmin={user.isAdmin} />} />
                    </Routes>
                </div>
            </>
        )}
    </BrowserRouter>
  )
}

export default App