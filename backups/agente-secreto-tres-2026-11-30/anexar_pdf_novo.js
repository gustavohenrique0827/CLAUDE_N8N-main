const prep = $('Preparar PDF Comprovante').first().json;
const up = $input.first().json || {};
const enviado = !up.error && (up.Key || up.Id);
return [{ json: { texto_documento: prep.texto_documento, comp_path: enviado ? prep.comp_path : '' } }];
