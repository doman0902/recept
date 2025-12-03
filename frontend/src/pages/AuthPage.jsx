import { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function AuthPage({ onLogin }) {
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
            email, 
            password,
            is_admin: isAdminRegister,
            admin_secret: isAdminRegister ? adminSecret : null 
        })
        toast.dismiss(loadingToast)
        toast.success("Sikeres regisztráció!")

        const params = new URLSearchParams()
        params.append('username', email)
        params.append('password', password)
        const loginResponse = await axios.post('http://localhost:8000/token', params)
        
        onLogin(loginResponse.data.access_token)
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
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f2f5' }}>
      <div style={{ width: '100%', maxWidth: '400px', background: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        <h2 style={{ color: "#2c3e50", marginBottom: '20px' }}>{isLogin ? "Bejelentkezés" : "Regisztráció"}</h2>
        
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input 
            type="email" placeholder="Email cím" 
            value={email} onChange={e => setEmail(e.target.value)} 
            required style={{ padding: "12px", borderRadius: "5px", border: "1px solid #ccc", fontSize: '16px' }} 
          />
          <input 
            type="password" placeholder="Jelszó" 
            value={password} onChange={e => setPassword(e.target.value)} 
            required style={{ padding: "12px", borderRadius: "5px", border: "1px solid #ccc", fontSize: '16px' }} 
          />
          
          {!isLogin && (
              <div style={{backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '5px', border: '1px dashed #ccc'}}>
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

          <button type="submit" style={{ padding: "12px", backgroundColor: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold", fontSize: '16px', marginTop: '10px' }}>
            {isLogin ? "Belépés" : "Regisztráció"}
          </button>
        </form>
        
        <p style={{ marginTop: "20px", color: "#7f8c8d" }}>
            {isLogin ? "Nincs még fiókod? " : "Van már fiókod? "}
            <span 
                onClick={() => setIsLogin(!isLogin)} 
                style={{cursor: "pointer", color: "#3498db", fontWeight: 'bold', textDecoration: "underline"}}
            >
                {isLogin ? "Regisztrálj!" : "Lépj be!"}
            </span>
        </p>
      </div>
    </div>
  )
}