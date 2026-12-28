import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BotaoSorteador from '../components/BotaoSorteador.jsx';
import CatalogoLocal from '../components/CatalogoLocal.jsx';
import FiltrosCatalogo from '../components/FiltrosCatalogo.jsx';
import GradeFilmes from '../components/GradeFilmes.jsx';
import { CATEGORIAS, buscarCatalogo } from '../services/api.js';
import { chaveDoFilme, trocarFilme } from '../services/filmes.js';

const CAMPOS = ['categoria', 'titulo', 'generoId', 'ano', 'ordem'];
const VAZIO = { filmes: [], pagina: 0, totalPaginas: 0 };

/** Os filtros ficam na URL: sobrevivem ao botão voltar e podem ser compartilhados. */
function useConsulta() {
  const [parametros, setParametros] = useSearchParams();
  const consulta = Object.fromEntries(CAMPOS.map((campo) => [campo, parametros.get(campo) ?? '']));
  if (!(consulta.categoria in CATEGORIAS)) consulta.categoria = 'EM_ALTA_SEMANA';

  const mudar = (alteracoes) => {
    const nova = Object.entries({ ...consulta, ...alteracoes }).filter(([, valor]) => valor);
    setParametros(nova, { replace: true });
  };
  return [consulta, mudar];
}

export default function Home() {
  const [consulta, mudarConsulta] = useConsulta();
  const [catalogo, setCatalogo] = useState(VAZIO);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const pedidoAtual = useRef(0); // descarta respostas de consultas antigas
  const chave = JSON.stringify(consulta);

  async function carregar(pagina) {
    pedidoAtual.current += 1;
    const pedido = pedidoAtual.current;
    setCarregando(true);
    setErro('');
    try {
      const nova = await buscarCatalogo(consulta, pagina);
      if (pedido !== pedidoAtual.current) return;
      setCatalogo((atual) => {
        const anteriores = pagina === 1 ? [] : atual.filmes;
        // As listas do TMDB mudam durante o dia, e um filme pode reaparecer na página seguinte
        const vistos = new Set(anteriores.map(chaveDoFilme));
        return { ...nova, filmes: [...anteriores, ...nova.filmes.filter((f) => !vistos.has(chaveDoFilme(f)))] };
      });
    } catch (e) {
      if (pedido === pedidoAtual.current) setErro(e.message);
    } finally {
      if (pedido === pedidoAtual.current) setCarregando(false);
    }
  }

  useEffect(() => {
    setCatalogo(VAZIO);
    carregar(1);
    return () => {
      pedidoAtual.current += 1;
    };
  }, [chave]);

  const { filmes, pagina, totalPaginas } = catalogo;
  return (
    <>
      <div className="cabecalho">
        <h1>Catálogo</h1>
        <BotaoSorteador />
      </div>
      <FiltrosCatalogo consulta={consulta} onMudar={mudarConsulta} />

      {filmes.length > 0 && (
        <GradeFilmes
          filmes={filmes}
          onAtualizar={(novo) => setCatalogo((atual) => ({ ...atual, filmes: trocarFilme(atual.filmes, novo) }))}
        />
      )}
      {!carregando && !erro && filmes.length === 0 && <p className="aviso">Nenhum filme com esses filtros.</p>}
      {erro && (
        <div className="falha" role="alert">
          <p className="erro">{erro}</p>
          <button type="button" className="botao botao-neutro" onClick={() => carregar(pagina + 1)}>
            Tentar de novo
          </button>
        </div>
      )}
      {carregando && <p className="aviso" role="status">Carregando filmes...</p>}
      {!carregando && !erro && pagina < totalPaginas && (
        <div className="carregar-mais">
          <button type="button" className="botao" onClick={() => carregar(pagina + 1)}>Carregar mais</button>
        </div>
      )}
      {erro && filmes.length === 0 && <CatalogoLocal />}
    </>
  );
}
