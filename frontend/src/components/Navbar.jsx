import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
    const { user, isAuthenticated, isLibrarian, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navStyle = {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '14px',
        alignItems: 'center',
        padding: '12px 24px',
        backgroundColor: '#d6ebff',
        borderBottom: '1px solid #b8d8f8',
        boxShadow: '0 2px 6px rgba(24, 90, 157, 0.06)',
        color: '#0f2942',
    };

    const linkStyle = {
        color: '#0b3c6d',
        textDecoration: 'none',
        fontWeight: '600',
        padding: '6px 10px',
        borderRadius: '8px',
        backgroundColor: '#eef6ff',
        border: '1px solid #b8d8f8',
    };

    const primaryLinkStyle = {
        color: '#ffffff',
        textDecoration: 'none',
        fontWeight: '600',
        padding: '7px 14px',
        borderRadius: '8px',
        backgroundColor: '#1976d2',
        border: 'none',
    };

    const logoutBtnStyle = {
        backgroundColor: '#1976d2',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        padding: '7px 14px',
        fontWeight: '600',
        cursor: 'pointer',
    };

    return (
        <nav style={navStyle}>
            <Link to='/' style={linkStyle}>Librat</Link>

            {isAuthenticated && <Link to='/loans' style={linkStyle}>Huazimet</Link>}

            {isLibrarian && <Link to='/librarian' style={linkStyle}>Paneli Bibliotekarit</Link>}

            <div style={{ marginLeft: 'auto', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                {isAuthenticated ? (
                    <>
                        <span style={{ color: '#0f2942', fontSize: '14px' }}>
                            <strong>{user?.username}</strong> ({user?.role})
                        </span>
                        <button type="button" onClick={handleLogout} style={logoutBtnStyle}>
                            Dil
                        </button>
                    </>
                ) : (
                    <>
                        <Link to='/login' style={linkStyle}>Kyqu</Link>
                        <Link to='/register' style={primaryLinkStyle}>Regjistrohu</Link>
                    </>
                )}
            </div>
        </nav>
    );
}