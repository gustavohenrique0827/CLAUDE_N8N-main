// E da equipe? Compara so o telefone (DDD + 8 ultimos digitos) com usuarios ativos e colaboradores nao inativos da empresa.
const t = $('Quando Chamado (Sub-workflow)').first().json;
const norm = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length >= 12 && d.startsWith('55')) d = d.slice(2); if (d.length < 8) return null; return { ddd: d.length >= 10 ? d.slice(0, 2) : '', l8: d.slice(-8) }; };
const alvo = norm(t.telefone);
const linhas = n => { try { return $(n).all().map(i => i.json).filter(j => j && !j.error && j.phone); } catch (e) { return []; } };
const equipe = [
  // Numeros do proprio sistema (o que envia os avisos): nunca viram card, em nenhuma empresa.
  { nome: 'Aurora (numero de avisos do SPY)', phone: '556393004799', origem: 'sistema' },
  ...linhas('Buscar Usuarios').map(u => ({ nome: u.name, phone: u.phone, origem: 'usuario' })),
  ...linhas('Buscar Colaboradores').filter(c => !/inativ|deslig|demitid/i.test(String(c.status || ''))).map(c => ({ nome: c.nome, phone: c.phone, origem: 'colaborador' })),
];
const achados = !alvo || !t.tenant_id ? [] : equipe.filter(p => { const n = norm(p.phone); return n && n.l8 === alvo.l8 && (!n.ddd || !alvo.ddd || n.ddd === alvo.ddd); });
return [{ json: { encontrado: achados.length > 0, total: achados.length, colaboradores: achados.map(a => ({ nome: a.nome, origem: a.origem })), resposta: achados.length ? 'Contato da equipe' : 'Contato nao e da equipe' } }];
