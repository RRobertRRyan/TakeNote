import { useState } from 'react';
import { resolverImagem, TAMANHOS_BACKDROP } from '../utils/tmdbMedia.js';
import Modal from './Modal.jsx';

export default function GaleriaFilme({ titulo, imagens }) {
  const [aberta, setAberta] = useState(null); // posição da cena ampliada
  const andar = (passo) => setAberta((aberta + passo + imagens.length) % imagens.length);

  return (
    <section>
      <h2 className="titulo-secao">Cenas</h2>
      <ul className="galeria">
        {imagens.map((url, i) => (
          <li key={url}>
            <button type="button" aria-label={`Ampliar cena ${i + 1} de ${imagens.length}`} onClick={() => setAberta(i)}>
              <img src={resolverImagem(url, TAMANHOS_BACKDROP.medio)} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      {aberta !== null && (
        <Modal titulo={titulo} largo onFechar={() => setAberta(null)}>
          <img
            className="cena-ampliada"
            src={resolverImagem(imagens[aberta], TAMANHOS_BACKDROP.padrao)}
            alt={`Cena ${aberta + 1} de ${imagens.length}`}
          />
          <div className="acoes">
            <button type="button" className="botao botao-neutro" onClick={() => andar(-1)}>Anterior</button>
            <button type="button" className="botao botao-neutro" onClick={() => andar(1)}>Próxima</button>
            <button type="button" className="botao" onClick={() => setAberta(null)}>Fechar</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
