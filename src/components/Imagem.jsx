import { useState } from 'react';
import { escolherImagem } from '../utils/tmdbMedia.js';

/** Mostra a primeira das urls que carregar. Se nenhuma servir, mostra o conteúdo reserva (children). */
export default function Imagem({ urls, alt = '', children = null, ...resto }) {
  const [falhas, setFalhas] = useState([]);
  const url = escolherImagem(urls, falhas);
  if (!url) return children;
  return <img {...resto} key={url} src={url} alt={alt} loading="lazy" onError={() => setFalhas((atuais) => [...atuais, url])} />;
}
