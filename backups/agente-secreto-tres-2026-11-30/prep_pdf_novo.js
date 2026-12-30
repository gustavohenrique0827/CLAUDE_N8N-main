// Comprovante em PDF com texto, enviado pelo cliente: separa o arquivo original para guardar.
const texto = String($json.texto_documento || '');
const semArquivo = [{ json: { texto_documento: texto, comp_path: '' } }];
const p = $('Extrair Payload e Direcao').first().json;
if (!/^COMPROVANTE DE PAGAMENTO/.test(texto) || p.direcao !== 'cliente') return semArquivo;
let pdf = null;
try { const b = $('Imagem do PDF').first().binary || {}; pdf = b.data || Object.values(b)[0] || null; } catch (e) { pdf = null; }
if (!pdf) return semArquivo;
const id = String(p.message_id || Date.now()).replace(/[^A-Za-z0-9_-]/g, '').slice(-60) || String(Date.now());
const path = p.tenant_id + '/comprovantes/' + id + '.pdf';
return [{ json: { texto_documento: texto, comp_path: path, comp_mime: 'application/pdf' }, binary: { data: { ...pdf, mimeType: 'application/pdf', fileName: id + '.pdf', fileExtension: 'pdf' } } }];
