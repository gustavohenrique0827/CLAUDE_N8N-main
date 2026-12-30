# Best Practices — Mobile Strategy

1. **Escolher stack pelo requisito real**, não por preferência — nativo só quando justificado
   por performance/hardware; Flutter/RN para a maioria dos casos de produto; PWA quando nem app
   instalado é necessário.
2. **Validar infraestrutura de push antes de prometer a feature.**
3. **Planejar tempo de revisão de loja com folga.**
4. **Testar em dispositivo de gama média real**, representativo do público-alvo.
5. **Solicitar permissão mínima necessária**, explicando o motivo no momento da solicitação (não
   tudo de uma vez na abertura do app).
6. **Mapear deep link para todo fluxo que entra de fora do app.**
7. **Ter plano de atualização/força de versão mínima** para casos de bug crítico.
8. **Instrumentar crash e analytics básico desde o primeiro release.**
9. **Considerar PWA como MVP mais barato** antes de comprometer com app nativo/híbrido completo.
10. **Alinhar decisão de stack com quem vai manter** — equipe pequena se beneficia mais de base de
    código única (Flutter) do que de duas bases nativas.
