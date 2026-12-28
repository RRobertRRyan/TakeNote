import { useEffect, useState } from 'react';
import { CATEGORIAS, ORDENS, buscarGenerosTmdb } from '../services/api.js';

const ATRASO_DIGITACAO = 400;

/** consulta: { categoria, titulo, generoId, ano, ordem }. onMudar recebe só os campos alterados. */
export default function FiltrosCatalogo({ consulta, onMudar }) {
  const [generos, setGeneros] = useState([]);
  const titulo = useCampoComAtraso(consulta.titulo, (valor) => onMudar({ titulo: valor.trim() }));
  const ano = useCampoComAtraso(consulta.ano, (valor) => {
    // "19" ainda é um ano sendo digitado
    if (valor === '' || valor.length === 4) onMudar({ ano: valor });
  });

  useEffect(() => {
    buscarGenerosTmdb().then(setGeneros).catch(() => {}); // a página já mostra o erro do catálogo
  }, []);

  const buscando = Boolean(consulta.titulo);
  const semFiltros = !buscando && !consulta.generoId && !consulta.ano && !consulta.ordem;

  return (
    <>
      <div className="abas">
        {Object.entries(CATEGORIAS).map(([chave, nome]) => (
          <button
            key={chave}
            type="button"
            aria-pressed={semFiltros && consulta.categoria === chave}
            onClick={() => onMudar({ categoria: chave, titulo: '', generoId: '', ano: '', ordem: '' })}
          >
            {nome}
          </button>
        ))}
      </div>
      <form className="filtros" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="filtro-titulo">
          Título
          <input type="search" maxLength="200" value={titulo.valor} onChange={(e) => titulo.mudar(e.target.value)} />
        </label>
        <label>
          Gênero
          <select
            value={buscando ? '' : consulta.generoId}
            disabled={buscando}
            onChange={(e) => onMudar({ generoId: e.target.value })}
          >
            <option value="">Todos</option>
            {generos.map(({ id, nome }) => <option key={id} value={id}>{nome}</option>)}
          </select>
        </label>
        <label>
          Ano
          <input
            inputMode="numeric"
            maxLength="4"
            value={ano.valor}
            onChange={(e) => ano.mudar(e.target.value.replace(/\D/g, ''))}
          />
        </label>
        <label>
          Ordenar por
          <select
            value={buscando ? '' : consulta.ordem}
            disabled={buscando}
            onChange={(e) => onMudar({ ordem: e.target.value })}
          >
            <option value="">Padrão</option>
            {Object.entries(ORDENS).map(([chave, nome]) => <option key={chave} value={chave}>{nome}</option>)}
          </select>
        </label>
      </form>
    </>
  );
}

/** Campo de texto que só avisa a mudança quando a pessoa para de digitar (debounce). */
function useCampoComAtraso(valorExterno, aoParar) {
  const [valor, setValor] = useState(valorExterno);
  const [ultimoExterno, setUltimoExterno] = useState(valorExterno);
  const [digitando, setDigitando] = useState(false);

  // Mudança vinda de fora, como limpar os filtros ou usar o botão voltar
  if (valorExterno !== ultimoExterno) {
    setUltimoExterno(valorExterno);
    if (!digitando) setValor(valorExterno);
  }

  useEffect(() => {
    if (!digitando) return undefined;
    const espera = setTimeout(() => {
      setDigitando(false);
      aoParar(valor);
    }, ATRASO_DIGITACAO);
    return () => clearTimeout(espera);
  }); // reinicia a cada renderização enquanto há digitação, sempre com o aoParar atual

  return {
    valor,
    mudar: (novo) => {
      setValor(novo);
      setDigitando(true);
    },
  };
}
