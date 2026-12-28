import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { STATUS, alternarStatus } from '../services/api.js';

/** Botões da estante. Avisa o componente pai com o filme já atualizado pelo servidor. */
export default function BotoesStatus({ filme, onAtualizar }) {
  const { usuario } = useUsuario();
  const navegar = useNavigate();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  async function alternar(status) {
    if (!usuario) {
      navegar('/perfil');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      onAtualizar(await alternarStatus(filme, status));
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="botoes-status">
      {['QUERO_ASSISTIR', 'ASSISTIDO'].map((status) => (
        <button
          key={status}
          type="button"
          className="botao-status"
          aria-pressed={filme.status.includes(status)}
          disabled={salvando}
          onClick={() => alternar(status)}
        >
          {STATUS[status]}
        </button>
      ))}
      <button
        type="button"
        className="botao-favorito"
        aria-pressed={filme.status.includes('FAVORITO')}
        aria-label={`Favoritar ${filme.titulo}`}
        title="Favorito"
        disabled={salvando}
        onClick={() => alternar('FAVORITO')}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1z" />
        </svg>
      </button>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}
