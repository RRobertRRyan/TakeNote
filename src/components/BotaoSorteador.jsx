import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { sortearFilme } from '../services/api.js';
import Modal from './Modal.jsx';
import Poster from './Poster.jsx';

export default function BotaoSorteador() {
  const { usuario } = useUsuario();
  const navegar = useNavigate();
  const [resultado, setResultado] = useState(null); // { filme } ou { erro }
  const [sorteando, setSorteando] = useState(false);

  async function sortear() {
    if (!usuario) {
      navegar('/perfil');
      return;
    }
    setSorteando(true);
    try {
      setResultado({ filme: await sortearFilme() });
    } catch (e) {
      setResultado({ erro: e.message });
    } finally {
      setSorteando(false);
    }
  }

  const filme = resultado?.filme;
  return (
    <>
      <button type="button" className="botao botao-destaque" onClick={sortear} disabled={sorteando}>
        O que assistir hoje?
      </button>
      {resultado && (
        <Modal titulo={filme ? filme.titulo : 'Nada para sortear'} onFechar={() => setResultado(null)}>
          {filme ? (
            <div className="sorteado">
              <Poster filme={filme} />
              <div>
                <p className="card-meta">{filme.ano}, {filme.genero}</p>
                <p>{filme.sinopse}</p>
              </div>
            </div>
          ) : (
            <p>{resultado.erro}</p>
          )}
          <div className="acoes">
            <button type="button" className="botao botao-neutro" onClick={() => setResultado(null)}>Fechar</button>
            {filme && (
              <>
                <button type="button" className="botao botao-destaque" onClick={sortear} disabled={sorteando}>
                  Sortear outro
                </button>
                <button type="button" className="botao" onClick={() => navegar(`/filmes/${filme.id}`)}>
                  Ver filme
                </button>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
