import { useState } from 'react';
import { salvarImagens } from '../services/api.js';
import { fundoCss, resolverImagem, TAMANHOS_BACKDROP, TAMANHOS_POSTER } from '../utils/tmdbMedia.js';
import Modal from './Modal.jsx';
import Poster from './Poster.jsx';

export default function ModalImagens({ filme, onFechar, onSalvar }) {
  const [posterUrl, setPosterUrl] = useState(filme.posterUrl ?? '');
  const [backdropUrl, setBackdropUrl] = useState(filme.backdropUrl ?? '');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  async function enviar(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErro('');
    try {
      onSalvar(await salvarImagens(filme.id, { posterUrl, backdropUrl }));
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={`Imagens de ${filme.titulo}`} onFechar={onFechar}>
      <form className="formulario" onSubmit={enviar}>
        <div className="previa-imagens" aria-hidden="true">
          <Poster filme={{ ...filme, posterUrl }} tamanho={TAMANHOS_POSTER.miniatura} />
          <span
            className="previa-fundo"
            style={{ backgroundImage: fundoCss([resolverImagem(backdropUrl, TAMANHOS_BACKDROP.medio)]) }}
          />
        </div>
        <label>
          Link do pôster (vertical)
          <input
            type="text"
            inputMode="url"
            maxLength="500"
            placeholder="https://"
            value={posterUrl}
            onChange={(e) => setPosterUrl(e.target.value)}
          />
        </label>
        <label>
          Link da imagem de fundo (horizontal)
          <input
            type="text"
            inputMode="url"
            maxLength="500"
            placeholder="https://"
            value={backdropUrl}
            onChange={(e) => setBackdropUrl(e.target.value)}
          />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="acoes">
          <button type="button" className="botao botao-neutro" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="botao" disabled={salvando}>Salvar imagens</button>
        </div>
      </form>
    </Modal>
  );
}
