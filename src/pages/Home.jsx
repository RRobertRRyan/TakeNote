import { useEffect, useState } from 'react';
import BotaoSorteador from '../components/BotaoSorteador.jsx';
import CardFilme from '../components/CardFilme.jsx';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { STATUS, buscarFilmes, buscarGeneros } from '../services/api.js';

const SEM_FILTROS = { titulo: '', genero: '', ano: '', status: '' };

export default function Home() {
  const { usuario } = useUsuario();
  const [filtros, setFiltros] = useState(SEM_FILTROS);
  const [generos, setGeneros] = useState([]);
  const [filmes, setFilmes] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    buscarGeneros().then(setGeneros).catch(() => {}); // a busca de filmes já mostra o erro de conexão
  }, []);

  useEffect(() => {
    // Só busca por ano completo; "19" ainda é um ano sendo digitado
    if (filtros.ano && filtros.ano.length < 4) return undefined;
    let ignorar = false; // descarta respostas de buscas antigas
    const espera = setTimeout(() => {
      buscarFilmes(filtros)
        .then((lista) => {
          if (ignorar) return;
          setFilmes(lista);
          setErro('');
        })
        .catch((e) => !ignorar && setErro(e.message));
    }, 250);
    return () => {
      ignorar = true;
      clearTimeout(espera);
    };
  }, [filtros, usuario]);

  const mudar = (campo) => (e) => setFiltros({ ...filtros, [campo]: e.target.value });
  const mudarAno = (e) => setFiltros({ ...filtros, ano: e.target.value.replace(/\D/g, '') });
  const atualizar = (novo) => setFilmes((atuais) => atuais.map((f) => (f.id === novo.id ? novo : f)));

  return (
    <>
      <div className="cabecalho">
        <h1>Catálogo</h1>
        <BotaoSorteador />
      </div>

      <form className="filtros" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="filtro-titulo">
          Título
          <input type="search" value={filtros.titulo} onChange={mudar('titulo')} />
        </label>
        <label>
          Gênero
          <select value={filtros.genero} onChange={mudar('genero')}>
            <option value="">Todos</option>
            {generos.map((genero) => <option key={genero}>{genero}</option>)}
          </select>
        </label>
        <label>
          Ano
          <input inputMode="numeric" maxLength="4" value={filtros.ano} onChange={mudarAno} />
        </label>
        {usuario && (
          <label>
            Status
            <select value={filtros.status} onChange={mudar('status')}>
              <option value="">Todos</option>
              {Object.entries(STATUS).map(([chave, nome]) => <option key={chave} value={chave}>{nome}</option>)}
            </select>
          </label>
        )}
      </form>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {!erro && !filmes && <p className="aviso">Carregando filmes...</p>}
      {!erro && filmes?.length === 0 && (
        <p className="aviso">
          Nenhum filme com esses filtros.{' '}
          <button type="button" className="botao-texto" onClick={() => setFiltros(SEM_FILTROS)}>Limpar filtros</button>
        </p>
      )}
      {!erro && filmes?.length > 0 && (
        <div className="grade">
          {filmes.map((filme) => <CardFilme key={filme.id} filme={filme} onAtualizar={atualizar} />)}
        </div>
      )}
    </>
  );
}
