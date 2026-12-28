import { useState } from 'react';
import { salvarAvaliacao } from '../services/api.js';
import EstrelasAvaliacao from './EstrelasAvaliacao.jsx';
import Modal from './Modal.jsx';

/** Data local em AAAA-MM-DD (toISOString usaria UTC e poderia trocar o dia). */
function hoje() {
  const agora = new Date();
  const doisDigitos = (n) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
}

export default function ModalResenha({ filme, avaliacao, onFechar, onSalvar }) {
  const [nota, setNota] = useState(avaliacao?.nota ?? 0);
  const [resenha, setResenha] = useState(avaliacao?.resenha ?? '');
  const [dataAssistido, setDataAssistido] = useState(avaliacao?.dataAssistido ?? hoje());
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  async function enviar(evento) {
    evento.preventDefault();
    if (!nota) {
      setErro('Escolha uma nota de meia a cinco estrelas.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await salvarAvaliacao(filme.id, { nota, resenha, dataAssistido });
      onSalvar();
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={`Avaliar ${filme.titulo}`} onFechar={onFechar}>
      <form className="formulario" onSubmit={enviar}>
        <div className="campo-nota">
          <EstrelasAvaliacao nota={nota} onChange={setNota} />
          <output>{nota ? `${nota.toLocaleString('pt-BR')} de 5` : 'Escolha a nota'}</output>
        </div>
        <label>
          Assisti em
          <input
            type="date"
            required
            max={hoje()}
            value={dataAssistido}
            onChange={(e) => setDataAssistido(e.target.value)}
          />
        </label>
        <label>
          Resenha (opcional)
          <textarea rows="5" maxLength="1000" value={resenha} onChange={(e) => setResenha(e.target.value)} />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="acoes">
          <button type="button" className="botao botao-neutro" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="botao" disabled={salvando}>Salvar avaliação</button>
        </div>
      </form>
    </Modal>
  );
}
