// Roda o no "Montar Proxima Pergunta" novo com dados de exemplo.
const { novo } = require('./ensaio.json');
const code = novo.find(n => n.name === 'Montar Proxima Pergunta').parameters.jsCode;
const perguntar = (dados, campos = {}) => new Function('$', code)(() => ({ first: () => ({ json: { data_atual: dados, fields: campos } }) }))[0].json.texto_resposta;
const todos = Object.fromEntries([...code.matchAll(/\{ id: '([a-z_0-9]+)'/g)].map(m => [m[1], 'x']));
const base = { ...todos }; for (const k of Object.keys(base)) if (k.startsWith('mkt_')) delete base[k];
let erros = 0; const t = (nome, ok) => { if (!ok) { erros++; console.log('ERRO', nome); } };
t('pergunta marketing', /marketing/.test(perguntar(base)));
console.log('resposta:', perguntar({ ...base, mkt_usa: false })); t('nao encerra marketing', /j.? tenho todos/.test(perguntar({ ...base, mkt_usa: false })));
t('sim pergunta redes', /perfis/.test(perguntar({ ...base, mkt_usa: true })));
t('nao booleano nao repete', !/WhatsApp no sistema/.test(perguntar({ ...base, mkt_usa: 'nao', whats_usa: false })));
console.log(erros ? erros + ' erros' : '4 casos ok'); process.exit(erros);
