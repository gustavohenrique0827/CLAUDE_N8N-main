const r = $input.first().json;
const texto = r.texto_imagem || '';
const ok = /^COMPROVANTE DE PAGAMENTO/.test(texto);
// PDF so imagem: guarda o proprio PDF. Foto: guarda a imagem baixada do WhatsApp.
let pdf = null;
try { if ($('Usar Imagem do PDF').first().json.imagemBase64) { const b = $('Imagem do PDF').first().binary || {}; pdf = b.data || Object.values(b)[0] || null; } } catch (e) { pdf = null; }
let b64 = '';
if (!pdf) { try { b64 = $('Converter Imagem Base64').first().json.imagemBase64 || ''; } catch (e) { b64 = ''; } }
if (!ok || (!pdf && !b64)) return [{ json: { texto_imagem: texto, comp_path: '' } }];
const p = $('Extrair Payload e Direcao').first().json;
const mime = pdf ? 'application/pdf' : String(p.mimetype || 'image/jpeg').split(';')[0];
const ext = ({ 'application/pdf': 'pdf', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' })[mime] || 'jpg';
const id = String(p.message_id || Date.now()).replace(/[^A-Za-z0-9_-]/g, '').slice(-60) || String(Date.now());
const path = p.tenant_id + '/comprovantes/' + id + '.' + ext;
const bin = pdf ? { ...pdf, mimeType: mime, fileName: id + '.' + ext, fileExtension: ext }
  : await this.helpers.prepareBinaryData(Buffer.from(b64, 'base64'), id + '.' + ext, mime);
return [{ json: { texto_imagem: texto, comp_path: path, comp_mime: mime }, binary: { data: bin } }];