import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  escolherImagem, fundoCss, lerElenco, lerGaleria, resolverFundos, resolverImagem, resolverPoster,
} from './tmdbMedia.js';

const BASE = 'https://image.tmdb.org/t/p/';

test('monta caminhos do TMDB e troca o tamanho dos links prontos', () => {
  assert.equal(resolverImagem('/a-B_1.jpg', 'w342'), `${BASE}w342/a-B_1.jpg`);
  assert.equal(resolverPoster({ posterUrl: `${BASE}w500/a.jpg` }, 'w185'), `${BASE}w185/a.jpg`);
  assert.equal(resolverPoster({ posterUrl: 'https://exemplo.com/p.jpg' }), 'https://exemplo.com/p.jpg');
});

test('recusa valores vazios, inesperados ou perigosos', () => {
  const ruins = [null, undefined, '', '  ', 7, {}, 'null', 'javascript:alert(1)', 'data:image/png;base64,x',
    'http://exemplo.com/a.jpg', '//exemplo.com/a.jpg', '/../segredo.jpg', '/pasta/a.jpg', '/a.svg'];
  for (const ruim of ruins) assert.equal(resolverImagem(ruim, 'w500'), null, String(ruim));
});

test('o fundo cai para o pôster e depois para nada', () => {
  const posterUrl = '/p.jpg';
  assert.deepEqual(resolverFundos({ posterUrl, backdropUrl: '/b.jpg' }), [`${BASE}w1280/b.jpg`, `${BASE}w500/p.jpg`]);
  assert.deepEqual(resolverFundos({ posterUrl, backdropUrl: null }), [`${BASE}w500/p.jpg`]);
  assert.deepEqual(resolverFundos({ posterUrl: null, backdropUrl: '' }), []);
  assert.deepEqual(resolverFundos(null), []);
  assert.equal(fundoCss([]), undefined);
  assert.equal(fundoCss(['https://a.com/x")y.jpg']), 'url("https://a.com/x%22)y.jpg")');
});

test('depois de um erro de carregamento, usa a próxima imagem', () => {
  assert.equal(escolherImagem(['a', 'b']), 'a');
  assert.equal(escolherImagem([null, 'a', 'b'], ['a']), 'b');
  assert.equal(escolherImagem(['a'], ['a']), null);
  assert.equal(escolherImagem([]), null);
});

test('elenco e galeria aceitam campos ausentes, null ou vazios', () => {
  for (const detalhes of [null, {}, { credits: null, images: null }, { credits: { cast: null }, images: { backdrops: null } }]) {
    assert.deepEqual(lerElenco(detalhes), []);
    assert.deepEqual(lerGaleria(detalhes), []);
  }
  const ana = { nome: 'Ana', personagem: null, fotoUrl: null };
  assert.deepEqual(lerElenco({ credits: { cast: [null, ana, { nome: null }] } }), [ana]);
  assert.deepEqual(lerGaleria({ images: { backdrops: [null, '/c.jpg', 'javascript:x'] } }), ['/c.jpg']);
});
