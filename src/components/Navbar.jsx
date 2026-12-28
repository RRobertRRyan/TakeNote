import { Link, NavLink } from 'react-router-dom';
import { useUsuario } from '../context/UsuarioContext.jsx';

export default function Navbar() {
  const { usuario } = useUsuario();
  return (
    <header className="navbar">
      <nav className="navbar-conteudo" aria-label="Principal">
        <Link to="/" className="navbar-marca">TakeFilme</Link>
        <NavLink to="/" end>Catálogo</NavLink>
        <NavLink to="/estante">Minha estante</NavLink>
        {usuario && <NavLink to="/adicionar">Adicionar filme</NavLink>}
        <NavLink to="/perfil" className="navbar-perfil">{usuario ? usuario.nome : 'Entrar'}</NavLink>
      </nav>
    </header>
  );
}
