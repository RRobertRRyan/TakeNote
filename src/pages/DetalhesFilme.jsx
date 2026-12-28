import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BannerFilme from '../components/BannerFilme.jsx';
import BotoesStatus from '../components/BotoesStatus.jsx';
import ElencoFilme from '../components/ElencoFilme.jsx';
import EntradaDiario from '../components/EntradaDiario.jsx';
import GaleriaFilme from '../components/GaleriaFilme.jsx';
import GradeFilmes from '../components/GradeFilmes.jsx';
import ModalImagens from '../components/ModalImagens.jsx';
import ModalResenha from '../components/ModalResenha.jsx';
import NotaFilme from '../components/NotaFilme.jsx';
import Poster from '../components/Poster.jsx';
import { useUsuario } from '../context/UsuarioContext.jsx';
import {
  buscarAvaliacoes,
  buscarDetalhesTmdb,
  buscarFilme,
  excluirAvaliacao,
  sincronizarFilme,
} from '../services/api.js';
import { trocarFilme } from '../services/filmes.js';
import { lerElenco, lerGaleria, lista } from '../utils/tmdbMedia.js';

/** Atende /filmes/:id (filme salvo no banco) e /tmdb/:tmdbId (filme só do TMDB). */
export default function DetalhesFilme() {
  const { id, tmdbId } = useParams();
  // A key recomeça a página do zero ao ir de um filme para outro
  return <Detalhes key={id ?? `tmdb-${tmdbId}`} id={id} tmdbId={tmdbId} />;
}

const formatarDuracao = (minutos) => (minutos < 60 ? `${minutos}min` : `${Math.floor(minutos / 60)}h ${minutos % 60}min`);

function Detalhes({ id, tmdbId }) {
  const { usuario } = useUsuario();
  const navegar = useNavigate();
  const [filme, setFilme] = useState(null);
  const [extras, setExtras] = useState(null); // elenco, galeria etc., que só o TMDB tem
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [modal, setModal] = useState(null); // 'resenha', 'imagens' ou null
  const [sincronizando, setSincronizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      let atual;
      if (id) {
        atual = await buscarFilme(id);
        setFilme((anterior) => ({ ...atual, notaTmdb: anterior?.notaTmdb }));
      }
      const idExterno = tmdbId ?? atual.tmdbId;
      if (idExterno) {
        try {
          const detalhes = await buscarDetalhesTmdb(idExterno);
          atual = detalhes.filme;
          setExtras(detalhes);
          setFilme(atual);
        } catch (e) {
          if (!atual) throw e; // um filme salvo continua utilizável sem o TMDB
        }
      }
      setAvaliacoes(atual.id ? await buscarAvaliacoes(atual.id) : []);
      setErro('');
    } catch (e) {
      setErro(e.message);
    }
  }, [id, tmdbId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar, usuario]);

  async function excluir() {
    if (!window.confirm('Excluir sua avaliação deste filme?')) return;
    try {
      await excluirAvaliacao(filme.id);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function sincronizar() {
    setSincronizando(true);
    try {
      await sincronizarFilme(filme.tmdbId);
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSincronizando(false);
    }
  }

  if (!filme) return erro ? <p className="erro" role="alert">{erro}</p> : <p className="aviso">Carregando...</p>;

  const minha = avaliacoes.find((avaliacao) => avaliacao.minha);
  const elenco = lerElenco(extras);
  const galeria = lerGaleria(extras);
  const similares = lista(extras?.similares);
  const generos = lista(extras?.generos).join(', ') || filme.genero;
  const meta = [filme.ano, generos, extras?.duracao && formatarDuracao(extras.duracao)].filter(Boolean).join(', ');
  return (
    <>
      <BannerFilme filme={filme}>
        <Poster filme={filme} />
        <div className="banner-texto">
          <h1>{filme.titulo}</h1>
          <p className="card-meta">{meta}{filme.diretor && `. Direção de ${filme.diretor}`}</p>
          <NotaFilme filme={filme} />
          {filme.sinopse && <p className="sinopse">{filme.sinopse}</p>}
          <BotoesStatus filme={filme} onAtualizar={setFilme} />
          <div className="acoes acoes-inicio">
            <button
              type="button"
              className="botao"
              onClick={() => (usuario ? setModal('resenha') : navegar('/perfil'))}
            >
              {minha ? 'Editar avaliação' : 'Avaliar filme'}
            </button>
            {minha && (
              <button type="button" className="botao botao-destaque" onClick={excluir}>Excluir avaliação</button>
            )}
            {extras?.trailerUrl && (
              <a className="botao botao-neutro" href={extras.trailerUrl} target="_blank" rel="noreferrer">
                Ver trailer no YouTube
              </a>
            )}
          </div>
          {usuario && filme.id && (
            <div className="acoes acoes-inicio acoes-admin">
              <button type="button" className="botao-texto" onClick={() => setModal('imagens')}>Editar imagens</button>
              {filme.tmdbId && (
                <button type="button" className="botao-texto" disabled={sincronizando} onClick={sincronizar}>
                  {sincronizando ? 'Atualizando...' : 'Atualizar dados do TMDB'}
                </button>
              )}
            </div>
          )}
          {erro && <p className="erro" role="alert">{erro}</p>}
        </div>
      </BannerFilme>

      {avaliacoes.length > 0 && (
        <section>
          <h2 className="titulo-secao">Resenhas</h2>
          <ul className="diario">
            {avaliacoes.map((avaliacao) => (
              <EntradaDiario
                key={avaliacao.id}
                avaliacao={avaliacao}
                titulo={avaliacao.minha ? 'Você' : avaliacao.autor}
              />
            ))}
          </ul>
        </section>
      )}
      {elenco.length > 0 && <ElencoFilme elenco={elenco} />}
      {galeria.length > 0 && <GaleriaFilme titulo={filme.titulo} imagens={galeria} />}
      {similares.length > 0 && (
        <section>
          <h2 className="titulo-secao">Filmes parecidos</h2>
          <GradeFilmes
            filmes={similares}
            onAtualizar={(novo) =>
              setExtras((atuais) => ({ ...atuais, similares: trocarFilme(atuais.similares, novo) }))}
          />
        </section>
      )}

      {modal === 'resenha' && (
        <ModalResenha
          filme={filme}
          avaliacao={minha}
          onFechar={() => setModal(null)}
          onSalvar={() => {
            setModal(null);
            carregar();
          }}
        />
      )}
      {modal === 'imagens' && (
        <ModalImagens
          filme={filme}
          onFechar={() => setModal(null)}
          onSalvar={(novo) => {
            setFilme({ ...novo, notaTmdb: filme.notaTmdb });
            setModal(null);
          }}
        />
      )}
    </>
  );
}
