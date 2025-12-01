import { Link, NavLink } from 'react-router-dom' // <-- NavLink importálása

export default function Navbar({ user, onLogout }) {
  // Ez a stílusfüggvény dönti el, hogyan nézzen ki a link
  const getLinkStyle = ({ isActive }) => ({
    color: isActive ? 'white' : '#bdc3c7', // Ha aktív: Fehér, ha nem: Szürke
    textDecoration: 'none',
    fontWeight: isActive ? 'bold' : 'normal', // Ha aktív: Félkövér
    borderBottom: isActive ? '2px solid white' : 'none', // Extra: kis vonal alatta, ha aktív
    paddingBottom: '2px',
    transition: 'all 0.3s ease'
  })

  return (
    <nav style={{background: '#2c3e50', padding: '15px 20px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.1)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '20px'}}>
        {/* A Brand maradhat sima Link */}
        <Link to="/" style={{color: 'white', textDecoration: 'none', fontSize: '20px', fontWeight: 'bold'}}>📖 Receptkönyv</Link>
        
        <div style={{display: 'flex', gap: '15px'}}>
            {/* Itt használjuk a NavLink-et és a fenti stílust */}
            <NavLink to="/recipes" style={getLinkStyle}>
                Receptek
            </NavLink>
            
            <NavLink to="/categories" style={getLinkStyle}>
                Kategóriák
            </NavLink>
        </div>
      </div>
      
      <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
        <div style={{textAlign: 'right', fontSize: '12px'}}>
            <div style={{fontWeight: 'bold'}}>{user.email}</div>
            {user.isAdmin && <span style={{background: '#e67e22', padding: '2px 6px', borderRadius: '4px', fontSize: '10px'}}>ADMIN</span>}
        </div>
        <button onClick={onLogout} style={{background: '#c0392b', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer'}}>Kilépés</button>
      </div>
    </nav>
  )
}