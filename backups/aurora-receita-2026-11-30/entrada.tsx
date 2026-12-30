import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { montarPainelReceita, prepararDados } from '@spy/server/receita';
import { useDashboard } from '@spy/src/pages/dashboard/useDashboard';
import Central from '@spy/src/pages/dashboard/CentralReceita';
import Mapa from '@spy/src/pages/dashboard/MapaDaReceita';
import Previsao from '@spy/src/pages/dashboard/PrevisaoDecisao';
import Oportunidades from '@spy/src/pages/dashboard/Oportunidades';
import Vazamentos from '@spy/src/pages/dashboard/VazamentosReceita';
import Ruptura from '@spy/src/pages/dashboard/RupturaReceita';
import Inteligencia from '@spy/src/pages/dashboard/InteligenciaAurora';
import Vendedores from '@spy/src/pages/dashboard/components/VendedoresPanel';
import { fixture } from './fixture.mjs';
const comContratos = process.argv[2] !== 'sem';
const brutos = fixture(); if (!comContratos) brutos.contracts = [];
const d = prepararDados(brutos as any, new Date());
(globalThis as any).__dados = { ...d, clienteBase: d.clientes, leadActivities: d.atividades, squads: [], appointments: [], sellerRestricted: false };
const painel: any = montarPainelReceita(brutos as any, { telas: ['central','mapa','previsao','vendedores','oportunidades','vazamentos','ruptura','inteligencia'], limite: 8 });
const comDash = (C: any) => function H() { const dashboard = useDashboard(); return <C dashboard={dashboard} />; };
const telas: any = { central_de_receita: Central, mapa_da_receita: comDash(Mapa), previsao_e_decisao: comDash(Previsao), vendedores: comDash(Vendedores), oportunidades: comDash(Oportunidades), vazamentos_de_receita: Vazamentos, ruptura: comDash(Ruptura), inteligencia_aurora: comDash(Inteligencia) };
let falhas = 0;
for (const [nome, C] of Object.entries(telas) as any) {
  let texto = '';
  const variantes: any = { central_de_receita: [{ __aba: 'central' }], vazamentos_de_receita: ['esperando','propostas','leads','paradas','churn'].map((v) => ({ __vaz: v })), ruptura: ['tempo','churn','estoque','funil'].map((v) => ({ __visao: v })), inteligencia_aurora: ['clientes','vendas','marketing','produtos'].map((v) => ({ __intel: v })), mapa_da_receita: ['visaoGeral','canais','produtos','segmentos'].map((v) => ({ __sub: v })), oportunidades: ['todas','risco','semContato','recuperaveis','prioritarias'].map((v) => ({ __filtro: v })) };
  const html = () => (variantes[nome] || [{}]).map((v: any) => { Object.assign(globalThis, { __aba: null, __visao: null, __vaz: null, __intel: null, __sub: null, __filtro: null }, v); return renderToStaticMarkup(<MemoryRouter><C /></MemoryRouter>); }).join(' ');
  try { texto = html().replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/ /g, ' ').replace(/\s+/g, ' '); }
  catch (e: any) { console.log(nome, 'NAO RENDERIZOU', e.message); falhas++; continue; }
  const valores = [...new Set(JSON.stringify(painel.telas[nome]).replace(/ /g, ' ').match(/R\$ [0-9.]+,[0-9]{2}/g) || [])];
  const faltam = valores.filter((v) => !texto.includes(v));
  console.log(`${nome}: ${valores.length - faltam.length}/${valores.length} valores iguais aos da tela`, faltam.length ? 'nao achados: ' + faltam.slice(0, 8).join(' | ') : '');
  if (process.argv[3] === nome + 'X') console.log(texto);
  if (process.argv[3] === nome + 'estoque') console.log(texto.slice(texto.indexOf('Estoque'), texto.length).split('Em ruptura').slice(1).join(' | ').slice(0, 900));
  if (process.argv[3] === nome) { console.log(texto.slice(0, 2600)); console.log(JSON.stringify(painel.telas[nome]).slice(0, 1800)); }
}
console.log('periodo', painel.periodo, JSON.stringify(painel.base), 'tamanho', JSON.stringify(painel).length);
