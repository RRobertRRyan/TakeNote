import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BotoesStatus from '../components/BotoesStatus.jsx';
import EntradaDiario from '../components/EntradaDiario.jsx';
import EstrelasAvaliacao from '../components/EstrelasAvaliacao.jsx';
import ModalResenha from '../components/ModalResenha.jsx';
import Poster from '../components/Poster.jsx';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { buscarAvaliacoes, buscarFilme, excluirAvaliacao } from '../services/api.js';

export default function DetalhesFilme() {
  const { id } = useParams();
  const { usuario } = useUsuario();
  const navegar = useNavigate();
  const [filme, setFilme] = useState(null);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      const [novoFilme, novasAvaliacoes] = await Promise.all([buscarFilme(id), buscarAvaliacoes(id)]);
      setFilme(novoFilme);
      setAvaliacoes(novasAvaliacoes);
      setErro('');
    } catch (e) {
      setErro(e.message);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar, usuario]);

  async function excluir() {
    if (!window.confirm('Excluir sua avaliação deste filme?')) return;
    try {
      await excluirAvaliacao(id);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  if (!filme) return erro ? <p className="erro" role="alert">{erro}</p> : <p className="aviso">Carregando...</p>;

  const minha = avaliacoes.find((avaliacao) => avaliacao.minha);
  return (
    <>
      <article className="detalhes">
        <Poster filme={filme} />
        <div>
          <h1>{filme.titulo}</h1>
          <p className="card-meta">
            {filme.ano}, {filme.genero}{filme.diretor && `. Direção de ${filme.diretor}`}
          </p>
          <p className="card-nota">
            <EstrelasAvaliacao nota={filme.media} />
            <span>
              {filme.totalAvaliacoes > 0
                ? `${filme.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} (${filme.totalAvaliacoes})`
                : 'Ainda sem avaliações'}
            </span>
          </p>
          {filme.sinopse && <p className="sinopse">{filme.sinopse}</p>}
          <BotoesStatus filme={filme} onAtualizar={setFilme} />
          <div className="acoes acoes-inicio">
            <button
              type="button"
              className="botao"
              onClick={() => (usuario ? setModalAberto(true) : navegar('/perfil'))}
            >
              {minha ? 'Editar avaliação' : 'Avaliar filme'}
            </button>
            {minha && (
              <button type="button" className="botao botao-destaque" onClick={excluir}>Excluir avaliação</button>
            )}
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
        </div>
      </article>

      {avaliacoes.length > 0 && (
        <section>
          <h2>Resenhas</h2>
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

      {modalAberto && (
        <ModalResenha
          filme={filme}
          avaliacao={minha}
          onFechar={() => setModalAberto(false)}
          onSalvar={() => {
            setModalAberto(false);
            carregar();
          }}
        />
      )}
    </>
  );
}
