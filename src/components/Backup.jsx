import { useState } from 'react';
import { exportarBackup, importarBackup } from '../services/api.js';

function baixar(dados) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
  link.download = `takefilme-backup-${dados.exportadoEm.slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function lerJson(arquivo) {
  try {
    return JSON.parse(await arquivo.text());
  } catch {
    throw new Error('Este arquivo não é um JSON válido.');
  }
}

/** Exporta e importa filmes, listas e avaliações em JSON. */
export default function Backup() {
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function executar(acao) {
    setOcupado(true);
    setMensagem('');
    setErro('');
    try {
      setMensagem(await acao());
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }

  const exportar = () => executar(async () => {
    const dados = await exportarBackup();
    baixar(dados);
    return `Backup baixado. Filmes: ${dados.filmes.length}.`;
  });

  function importar(evento) {
    const [arquivo] = evento.target.files;
    evento.target.value = ''; // permite escolher o mesmo arquivo de novo
    if (!arquivo || !window.confirm('Importar este backup? Suas listas e avaliações dos filmes do arquivo serão trocadas pelas dele.')) return;
    executar(async () => {
      const r = await importarBackup(await lerJson(arquivo));
      return `Backup importado. Filmes novos: ${r.filmesNovos}. Já existentes: ${r.filmesExistentes}. Avaliações: ${r.avaliacoes}.`;
    });
  }

  return (
    <div className="painel-secao">
      <h2>Backup</h2>
      <p>
        Salva em um arquivo JSON seus filmes, listas e avaliações. Ao importar, nada é apagado e nenhum filme é duplicado.
      </p>
      <div className="acoes acoes-inicio">
        <button type="button" className="botao" disabled={ocupado} onClick={exportar}>Exportar JSON</button>
        <label className="botao botao-neutro botao-arquivo">
          Importar JSON
          <input type="file" accept=".json,application/json" disabled={ocupado} onChange={importar} />
        </label>
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {mensagem && <p role="status">{mensagem}</p>}
    </div>
  );
}
