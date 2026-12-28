import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Backup from '../components/Backup.jsx';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { alterarSenha, completarImagens, entrar, sair } from '../services/api.js';

/** Mostra o perfil para quem está logado e o formulário de acesso para visitantes. */
export default function LoginPerfil() {
  const { usuario, setUsuario } = useUsuario();
  if (usuario === undefined) return <p className="aviso">Carregando...</p>;
  return usuario ? <Perfil usuario={usuario} setUsuario={setUsuario} /> : <Acesso setUsuario={setUsuario} />;
}

function Perfil({ usuario, setUsuario }) {
  const [erro, setErro] = useState('');

  async function encerrar() {
    try {
      await sair();
      setUsuario(null);
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <section className="painel">
      <h1>{usuario.nome}</h1>
      <p>{usuario.email}</p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes acoes-inicio">
        <Link to="/estante" className="botao">Minha estante</Link>
        <button type="button" className="botao botao-neutro" onClick={encerrar}>Sair</button>
      </div>
      <ImagensDoCatalogo />
      <Backup />
      <AlterarSenha />
    </section>
  );
}

function ImagensDoCatalogo() {
  const [buscando, setBuscando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState('');

  async function buscar() {
    setBuscando(true);
    setResultado(null);
    setErro('');
    try {
      setResultado(await completarImagens());
    } catch (e) {
      setErro(e.message);
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div className="painel-secao">
      <h2>Imagens do catálogo</h2>
      <p>Busca no TMDB o pôster e a imagem de fundo dos filmes salvos que ainda não têm.</p>
      <button type="button" className="botao" disabled={buscando} onClick={buscar}>
        {buscando ? 'Buscando...' : 'Buscar imagens'}
      </button>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {resultado && (
        <p role="status">
          Filmes atualizados: {resultado.atualizados}.
          {resultado.semImagem.length > 0 && ` Ainda falta imagem em: ${resultado.semImagem.join(', ')}.`}
        </p>
      )}
    </div>
  );
}

function AlterarSenha() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const { senhaAtual, novaSenha, confirmacao } = Object.fromEntries(new FormData(formulario));
    setErro('');
    setSucesso(false);
    if (novaSenha !== confirmacao) {
      setErro('A confirmação não é igual à nova senha.');
      return;
    }
    setEnviando(true);
    try {
      await alterarSenha({ senhaAtual, novaSenha });
      formulario.reset();
      setSucesso(true);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario painel-secao" onSubmit={enviar}>
      <h2>Alterar senha</h2>
      <label>
        Senha atual
        <input name="senhaAtual" type="password" required autoComplete="current-password" />
      </label>
      <label>
        Nova senha (mínimo de 8 caracteres)
        <input name="novaSenha" type="password" required minLength="8" maxLength="72" autoComplete="new-password" />
      </label>
      <label>
        Confirmar nova senha
        <input name="confirmacao" type="password" required autoComplete="new-password" />
      </label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {sucesso && <p role="status">Senha alterada.</p>}
      <button type="submit" className="botao" disabled={enviando}>Alterar senha</button>
    </form>
  );
}

function Acesso({ setUsuario }) {
  const navegar = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  async function enviar(evento) {
    evento.preventDefault();
    const dados = Object.fromEntries(new FormData(evento.currentTarget));
    setEnviando(true);
    setErro('');
    try {
      setUsuario(await entrar(dados));
      navegar('/');
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  }

  return (
    <section className="painel">
      <h1>Entrar</h1>
      <form className="formulario" onSubmit={enviar}>
        <label>
          E-mail
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Senha
          <input name="senha" type="password" required autoComplete="current-password" />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button type="submit" className="botao" disabled={enviando}>Entrar</button>
      </form>
    </section>
  );
}
