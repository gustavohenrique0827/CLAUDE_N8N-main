const instancia = $('Resolver Instancia WhatsApp').first().json;
const entrada = $('Normalizar Entrada Agente Secreto').first().json;
const payload = entrada.payload || {};
const fromMe = !!payload.fromMe;
const info = (payload._data && payload._data.Info) || {};
// Mensagem enviada por mim em chat @lid: o WAHA deixa 'to' vazio e traz o chat em Info.Chat.
const clientChatId = fromMe ? (payload.to || info.Chat || '') : (payload.from || '');
const telefoneRealAlt = fromMe ? (info.RecipientAlt || '') : (info.SenderAlt || '');
const isGrupo = clientChatId.endsWith('@g.us') || info.IsGroup === true;
const isStatusOuVazio = !clientChatId || clientChatId === 'status@broadcast' || clientChatId.endsWith('@broadcast');
const corpoBruto = payload.body || '';
const ehNotificacaoAutomatica = /envie\s*["']?parar["']?\s*para\s*cancelar|cancelar\s*a\s*inscri[cç][aã]o|voc[eê]s?\s+tem\s+\d+\s+novas?\s+atualiza[cç][oõ]es?\s+da\s+conta|c[oó]digo\s+de\s+verifica[cç][aã]o|n[aã]o\s+compartilhe\s+(este|esse)\s+c[oó]digo|pend[eê]ncias?\s+financ|regulariza[cç][aã]o\s+(do\s+cadastro|de\s+d[eé]bito)|bloqueio\s+prevent|negativa[cç][aã]o|d[eé]bito\s+em\s+aberto|capital\s+de\s+giro|aprova[cç][aã]o\s+em\s+at[eé]\s+\d|juros\s+a\s+partir\s+de/i.test(corpoBruto);
const semNumeroReal = !telefoneRealAlt && clientChatId.endsWith('@lid');
// Figurinha nao e conversa: nao vai para a IA (cada uma ocupava o servidor por muitos minutos).
const _msgBruta = (payload._data && payload._data.Message) || {};
const ehFigurinha = String(info.MediaType || '').toLowerCase() === 'sticker' || !!_msgBruta.stickerMessage || !!_msgBruta.lottieStickerMessage || /^image\/webp/i.test((payload.media && payload.media.mimetype) || '');
const deveIgnorar = isStatusOuVazio || isGrupo || ehNotificacaoAutomatica || semNumeroReal || ehFigurinha;

return [{
  json: {
    tenant_id: instancia.tenant_id,
    whatsapp_instance_id: instancia.id,
    direcao: fromMe ? 'responsavel' : 'cliente',
    chat_id_cliente: clientChatId,
    telefone_real_alt: telefoneRealAlt,
    is_grupo: isGrupo,
    nome_whatsapp: fromMe ? '' : ((payload._data && payload._data.notifyName) || payload.notifyName || info.PushName || ''),
    message_id: payload.id || '',
    texto: deveIgnorar ? '' : (payload.body || ''),
    has_media: deveIgnorar ? false : !!payload.hasMedia,
    media_url: (payload.media && payload.media.url) || '',
    mimetype: (payload.media && payload.media.mimetype) || '',
    timestamp: payload.timestamp ? new Date(payload.timestamp * 1000).toISOString() : new Date().toISOString()
  }
}];