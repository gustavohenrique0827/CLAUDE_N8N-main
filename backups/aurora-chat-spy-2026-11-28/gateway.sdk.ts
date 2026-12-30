import { workflow, node, trigger, ifElse, newCredential, expr } from '@n8n/workflow-sdk';

const entrada = trigger({
  type: 'n8n-nodes-base.webhook', version: 2.1,
  config: { name: 'Chat do SPY', parameters: { httpMethod: 'POST', path: 'aurora-spy-chat', responseMode: 'lastNode', options: {} } }
});

const quem = node({
  type: 'n8n-nodes-base.httpRequest', version: 4.2,
  config: { name: 'Quem Esta Logado', executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { method: 'GET', url: 'https://snwkzvgompfgqoqbpihe.supabase.co/auth/v1/user', sendHeaders: true,
      headerParameters: { parameters: [
        { name: 'apikey', value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNud2t6dmdvbXBmZ3FvcWJwaWhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MzMwODQsImV4cCI6MjA5NjUwOTA4NH0.5A9lErTCcg51ROX2nWzrJNzT8ydrEm2udAV18SA-So0' },
        { name: 'Authorization', value: expr("{{ $('Chat do SPY').first().json.headers.authorization || 'Bearer ausente' }}") }
      ] },
      options: { timeout: 6000 } } }
});
const cadastro = node({
  type: 'n8n-nodes-base.httpRequest', version: 4.2,
  config: { name: 'Cadastro do Usuario', executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { method: 'GET', url: expr("https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/users?select=id,name,tenant_id,is_master,is_tenant_admin,active,deleted_at,tenants(name)&id=eq.{{ $('Quem Esta Logado').first().json.id || '00000000-0000-0000-0000-000000000000' }}"), sendHeaders: true,
      headerParameters: { parameters: [
        { name: 'apikey', value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNud2t6dmdvbXBmZ3FvcWJwaWhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MzMwODQsImV4cCI6MjA5NjUwOTA4NH0.5A9lErTCcg51ROX2nWzrJNzT8ydrEm2udAV18SA-So0' },
        { name: 'Authorization', value: expr("{{ $('Chat do SPY').first().json.headers.authorization || 'Bearer ausente' }}") }
      ] },
      options: { timeout: 6000 } } }
});
const colaborador = node({
  type: 'n8n-nodes-base.httpRequest', version: 4.2,
  config: { name: 'Colaborador Ligado', executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { method: 'GET', url: expr("https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/colaboradores?select=id,nome,tenant_id&limit=5&user_id=eq.{{ $('Quem Esta Logado').first().json.id || '00000000-0000-0000-0000-000000000000' }}"), sendHeaders: true,
      headerParameters: { parameters: [
        { name: 'apikey', value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNud2t6dmdvbXBmZ3FvcWJwaWhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MzMwODQsImV4cCI6MjA5NjUwOTA4NH0.5A9lErTCcg51ROX2nWzrJNzT8ydrEm2udAV18SA-So0' },
        { name: 'Authorization', value: expr("{{ $('Chat do SPY').first().json.headers.authorization || 'Bearer ausente' }}") }
      ] },
      options: { timeout: 6000 } } }
});
const reuniao = node({
  type: 'n8n-nodes-base.httpRequest', version: 4.2,
  config: { name: 'Reuniao do Pedido', executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { method: 'GET', url: expr("https://snwkzvgompfgqoqbpihe.supabase.co/rest/v1/reunioes?select=id&limit=1&id=eq.{{ encodeURIComponent(String(($('Chat do SPY').first().json.body || {}).sessionId || '').startsWith('aurora-reuniao-') ? String($('Chat do SPY').first().json.body.sessionId).slice(15) : '00000000-0000-0000-0000-000000000000') }}"), sendHeaders: true,
      headerParameters: { parameters: [
        { name: 'apikey', value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNud2t6dmdvbXBmZ3FvcWJwaWhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MzMwODQsImV4cCI6MjA5NjUwOTA4NH0.5A9lErTCcg51ROX2nWzrJNzT8ydrEm2udAV18SA-So0' },
        { name: 'Authorization', value: expr("{{ $('Chat do SPY').first().json.headers.authorization || 'Bearer ausente' }}") }
      ] },
      options: { timeout: 6000 } } }
});

const decidir = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Identificar e Decidir', executeOnce: true, parameters: { jsCode: `const pedido = $('Chat do SPY').first().json;
const corpo = pedido.body || {};
const auth = String((pedido.headers || {}).authorization || '');
const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
const quem = $('Quem Esta Logado').first().json || {};
const parar = (resposta) => [{ json: { liberado: false, resposta } }];
const negar = (erro) => parar({ error: erro });
if (!token || !quem.id) return negar('Sessão inválida ou expirada. Entre de novo no SPY.');
if ((quem.factors || []).some((f) => f && f.status === 'verified')) {
  let aal = '';
  try { aal = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')).aal || ''; } catch (e) {}
  if (aal !== 'aal2') return negar('Verificação em duas etapas pendente.');
}
const u = $('Cadastro do Usuario').all().map((i) => i.json).find((r) => r && r.id === quem.id);
if (!u || u.active === false || u.deleted_at || !u.tenant_id) return negar('Não consegui identificar o seu cadastro no SPY.');
const mensagem = String(corpo.chatInput || '').trim();
if (!mensagem) return negar('Mensagem vazia.');
const EMPRESAS_COM_AURORA = ['27ef95ee-84dd-499e-9f25-cd9baecb5fe4', '23a2c336-71f1-456c-90e7-e10ff4502cb3'];
const master = u.is_master === true;
if (!master && !EMPRESAS_COM_AURORA.includes(u.tenant_id)) return parar({ output: 'A Aurora ainda não está disponível para a sua empresa.' });
const ligacoes = ['de', 'da', 'do', 'das', 'dos', 'e'];
const nome = String(u.name || '').trim().toLowerCase().split(' ').filter(Boolean)
  .map((p, i) => (i > 0 && ligacoes.includes(p)) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(' ') || 'Colaborador';
const colabs = $('Colaborador Ligado').all().map((i) => i.json).filter((c) => c && c.id && c.tenant_id === u.tenant_id);
let sessionId = 'aurora-spy-' + u.id;
const pedida = String(corpo.sessionId || '');
if (pedida.startsWith('aurora-reuniao-')) {
  const rid = pedida.slice(15);
  if (!$('Reuniao do Pedido').all().some((i) => i.json && String(i.json.id) === rid)) return negar('Reunião não encontrada ou sem permissão de acesso.');
  sessionId = pedida + '-' + u.id;
}
return [{ json: { liberado: true, pedido: {
  chatInput: mensagem.slice(0, 60000),
  sessionId,
  acesso_total: master || u.is_tenant_admin === true,
  aurora_context: {
    modo: master ? 'pessoal' : 'spy',
    canal: 'chat_spy',
    tenant_id: u.tenant_id,
    tenant_nome: (u.tenants && u.tenants.name) || '',
    colaborador_id: colabs.length === 1 ? String(colabs[0].id) : '',
    colaborador_nome: nome,
    user_id: u.id,
    is_master: master,
    is_platform_admin: master
  }
} } }];` } } });

const liberado = ifElse({ version: 2.2, config: { name: 'IF - Pode Usar a Aurora?', parameters: { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: 'libera', leftValue: expr('{{ $json.liberado === true }}'), operator: { type: 'boolean', operation: 'true', singleValue: true }, rightValue: '' }], combinator: 'and' } } } });

const aurora = node({
  type: 'n8n-nodes-base.httpRequest', version: 4.2,
  config: { name: 'Falar com a Aurora', onError: 'continueRegularOutput',
    parameters: { method: 'POST', url: 'https://n8n.spycrm.com.br/webhook/aurora-spy-interno', authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json', jsonBody: expr('{{ JSON.stringify($json.pedido) }}'), options: { timeout: 54000 } },
    credentials: { httpHeaderAuth: newCredential('Aurora WhatsApp Vendedores Webhook Auth', 'm7rRAgV7hGddv5n0') } }
});

const resposta = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Responder ao SPY', parameters: { jsCode: `const r = $input.first().json || {};
const d = r.resposta || r;
if (d.error) return [{ json: { error: typeof d.error === 'string' ? d.error : 'Aurora está indisponível agora.' } }];
return [{ json: { output: String(d.output || 'Não consegui responder agora. Tente novamente.'), audioBase64: d.audioBase64 || null } }];` } } });

export default workflow('aurora-chat-spy', '[PLUPPEX AI OS] Aurora - Chat do SPY', { saveDataSuccessExecution: 'none', saveManualExecutions: true, errorWorkflow: 'XEPfAJgvGoC1n9eQ' })
  .add(entrada)
  .to(quem)
  .to(cadastro)
  .to(colaborador)
  .to(reuniao)
  .to(decidir)
  .to(liberado.onTrue(aurora.to(resposta)).onFalse(resposta));
