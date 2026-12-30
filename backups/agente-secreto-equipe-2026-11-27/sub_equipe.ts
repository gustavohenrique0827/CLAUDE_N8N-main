import { workflow, node, trigger, newCredential, expr } from '@n8n/workflow-sdk';

const inicio = trigger({ type: 'n8n-nodes-base.executeWorkflowTrigger', version: 1.1, config: { name: 'Quando Chamado (Sub-workflow)', parameters: { workflowInputs: { values: [ { name: 'tenant_id', type: 'string' }, { name: 'nome', type: 'string' }, { name: 'telefone', type: 'string' }, { name: 'is_platform_admin', type: 'boolean' }, { name: 'tenant_alvo_nome', type: 'string' } ] } } } });

const usuarios = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Buscar Usuarios', executeOnce: true, alwaysOutputData: true, retryOnFail: true, maxTries: 3, waitBetweenTries: 1000, onError: 'continueRegularOutput', parameters: { method: 'GET', url: expr('https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/users?select=name,phone&active=is.true&deleted_at=is.null&phone=not.is.null&limit=500&tenant_id=eq.{{ $(\'Quando Chamado (Sub-workflow)\').first().json.tenant_id }}'), authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', options: { timeout: 15000 } }, credentials: { httpHeaderAuth: newCredential('Supabase Service Key (HTTP Request)') } } });
const colabs = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Buscar Colaboradores', executeOnce: true, alwaysOutputData: true, retryOnFail: true, maxTries: 3, waitBetweenTries: 1000, onError: 'continueRegularOutput', parameters: { method: 'GET', url: expr('https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/colaboradores?select=nome,phone,status&phone=not.is.null&limit=500&tenant_id=eq.{{ $(\'Quando Chamado (Sub-workflow)\').first().json.tenant_id }}'), authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', options: { timeout: 15000 } }, credentials: { httpHeaderAuth: newCredential('Supabase Service Key (HTTP Request)') } } });

const conferir = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Conferir Equipe', parameters: { jsCode: `// E da equipe? Compara so o telefone (DDD + 8 ultimos digitos) com usuarios ativos e colaboradores nao inativos da empresa.
const t = $('Quando Chamado (Sub-workflow)').first().json;
const norm = v => { let d = String(v || '').replace(/\\D/g, ''); if (d.length >= 12 && d.startsWith('55')) d = d.slice(2); if (d.length < 8) return null; return { ddd: d.length >= 10 ? d.slice(0, 2) : '', l8: d.slice(-8) }; };
const alvo = norm(t.telefone);
const linhas = n => { try { return $(n).all().map(i => i.json).filter(j => j && !j.error && j.phone); } catch (e) { return []; } };
const equipe = [
  ...linhas('Buscar Usuarios').map(u => ({ nome: u.name, phone: u.phone, origem: 'usuario' })),
  ...linhas('Buscar Colaboradores').filter(c => !/inativ|deslig|demitid/i.test(String(c.status || ''))).map(c => ({ nome: c.nome, phone: c.phone, origem: 'colaborador' })),
];
const achados = !alvo || !t.tenant_id ? [] : equipe.filter(p => { const n = norm(p.phone); return n && n.l8 === alvo.l8 && (!n.ddd || !alvo.ddd || n.ddd === alvo.ddd); });
return [{ json: { encontrado: achados.length > 0, total: achados.length, colaboradores: achados.map(a => ({ nome: a.nome, origem: a.origem })), resposta: achados.length ? 'Contato da equipe' : 'Contato nao e da equipe' } }];
` } } });

export default workflow('agente-equipe', '[PLUPPEX AI OS] Agente Secreto - E da Equipe')
  .add(inicio)
  .to(usuarios)
  .to(colabs)
  .to(conferir);
