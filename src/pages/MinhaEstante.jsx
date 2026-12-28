import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import BotaoSorteador from '../components/BotaoSorteador.jsx';
import CardFilme from '../components/CardFilme.jsx';
import EntradaDiario from '../components/EntradaDiario.jsx';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { STATUS, buscarDiario, buscarEstante } from '../services/api.js';

const ABAS = { ...STATUS, DIARIO: 'Diário' };

export default function MinhaEstante() {
  const { usuario } = useUsuario();
  const [aba, setAba] = useState('QUERO_ASSISTIR');
  const [itens, setItens] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!usuario) return undefined;
    let ignorar = false;
    (aba === 'DIARIO' ? buscarDiario() : buscarEstante(aba))
      .then((lista) => !ignorar && setItens(lista))
      .catch((e) => !ignorar && setErro(e.message));
    return () => {
      ignorar = true;
    };
  }, [aba, usuario]);

  if (usuario === undefined) return <p className="aviso">Carregando...</p>;
  if (usuario === null) return <Navigate to="/perfil" replace />;

  function trocarAba(nova) {
    if (nova === aba) return;
    setItens(null);
    setErro('');
    setAba(nova);
  }

  // Quem perdeu o status desta aba sai da tela
  const atualizar = (novo) =>
    setItens((atuais) => atuais.map((f) => (f.id === novo.id ? novo : f)).filter((f) => f.status.includes(aba)));

  return (
    <>
      <div className="cabecalho">
        <h1>Minha estante</h1>
        <BotaoSorteador />
      </div>
      <div className="abas">
        {Object.entries(ABAS).map(([chave, nome]) => (
          <button key={chave} type="button" aria-pressed={aba === chave} onClick={() => trocarAba(chave)}>
            {nome}
          </button>
        ))}
      </div>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {!erro && !itens && <p className="aviso">Carregando...</p>}
      {itens?.length === 0 && (
        <p className="aviso">
          {aba === 'DIARIO' ? 'Você ainda não avaliou nenhum filme.' : `Nenhum filme em ${ABAS[aba]}.`}{' '}
          <Link to="/">Explorar o catálogo</Link>
        </p>
      )}
      {itens?.length > 0 && aba === 'DIARIO' && (
        <ul className="diario">
          {itens.map((avaliacao) => (
            <EntradaDiario
              key={avaliacao.id}
              avaliacao={avaliacao}
              titulo={<Link to={`/filmes/${avaliacao.filmeId}`}>{avaliacao.filmeTitulo}</Link>}
            />
          ))}
        </ul>
      )}
      {itens?.length > 0 && aba !== 'DIARIO' && (
        <div className="grade">
          {itens.map((filme) => <CardFilme key={filme.id} filme={filme} onAtualizar={atualizar} />)}
        </div>
      )}
    </>
  );
}
