# Especialistas da Aurora quebrando (2026-12-03)

Causa: o Merge "Entrada e Integracao" (append) entrega 2 itens ao agente; o 2o nao tem pergunta e o Gemini recusa ("empty input").
Correcao: executeOnce nos nos de agente depois do Switch; em System Admin e Automation Manager a Entrada Unificada passa a repassar is_platform_admin (so quando chamado como sub-workflow).

Voltar atras: restaurar a versao anterior no historico do n8n.

| Workflow | versao antes | depois |
|---|---|---|
| System Admin 8CS6wLNOIIhk9aDz | 24c9979d-7aef-489b-ba5b-cb0e2b7273b6 | b2ca8c9e-1e98-4607-b371-c2e0073223df |
| Automation Manager b0Qs6IcfeVHCp6q1 | 1ac352e0-420c-4998-8d48-0cfab2c1f792 | 22e4f30c-2f32-499c-9833-4d83b67fe836 |

## Segunda passada (23 especialistas): executeOnce + registro de consumo antes do Return (antes o Return nao era o ultimo passo e a resposta nao voltava)

| Workflow | id | versao antes | depois |
|---|---|---|---|
| [PLUPPEX AI OS] System Admin | 8CS6wLNOIIhk9aDz | b2ca8c9e-1e98-4607-b371-c2e0073223df | 6731dc08-3721-49b2-bff3-0850b1bebfd0 |
| [PLUPPEX AI OS] Automation Manager | b0Qs6IcfeVHCp6q1 | 22e4f30c-2f32-499c-9833-4d83b67fe836 | 90f7ed3b-4bb3-415d-ade7-de81aefcea6f |
| [PLUPPEX AI OS] Gerencia Comercial | 6E9sNWQauFkSnHYF | 3deeee44-448e-4052-98b5-168ba8283c01 | 2a18a87e-d3aa-49ef-8ecb-767ad84ab6c8 |
| [PLUPPEX AI OS] CTO AI | 92apSDegRTjIlh2x | 139d4737-9e9f-4d49-86a1-e63486c94cb6 | 86275477-c7af-4834-9d62-9a863b0fc652 |
| [PLUPPEX AI OS] Marketing Intelligence | 9jUXBur2WHkxMJST | a0a06cb5-5797-4fa6-b8b3-f7130087f649 | f48907d1-92a7-4a5f-b0b1-6c625fb6cb9e |
| [PLUPPEX AI OS] People Intelligence | 9UVVDDgVYLzLZ9qs | f65f8d07-669f-4c80-b747-17c9258c9b2f | 58bc9f9d-432a-47ab-b368-929b8fcf8099 |
| [PLUPPEX AI OS] Gerencia Juridica | DBWRuco72opYJQEj | b592ea23-fd30-475f-8300-d0da47f60869 | 2d5b5a7e-ef0a-4927-99b3-a97a92f86bbd |
| [PLUPPEX AI OS] Gerencia Financeira | dKKqBO6QsI9IxOQt | 9d983c2f-2aca-421e-af58-e69bff2a0136 | a540bcea-d557-4524-a73f-0e954a51b787 |
| [PLUPPEX AI OS] Knowledge Engine | dVLtsV7CfYh6CetG | f11d8113-89df-4dde-8bfa-ad205c15eadb | cb32e125-7ac8-4b3e-a677-074344b178b1 |
| [PLUPPEX AI OS] CPO AI | dZr7LYU7CvCFIDRF | 2f61dda9-b5e9-446d-84f0-b5a186dcef27 | 3c887ad3-923a-4ea8-a72a-2eb19b3a7813 |
| [PLUPPEX AI OS] General Counsel AI | GohGPWCmzbeMwo5L | a0cf13ae-a16b-4d57-b0f9-6a1147e45cdc | 467da69d-cf30-4f8a-b7db-e7c445acf78b |
| [PLUPPEX AI OS] Gerencia Tecnologia | HV5UHbUrURd040O7 | 9c17b93f-0088-443e-b329-f30dcb29e02e | 25b242e7-0f43-49fe-b787-934a2854422b |
| [PLUPPEX AI OS] Gerencia Marketing | lNw04Y6uwuHYISLR | 60400672-abb8-483a-87cc-4836853c4bd2 | 501d20a6-1fba-483e-853d-99ce6d9b5c99 |
| [PLUPPEX AI OS] Gerencia Produto | LpFDlodUfrkYGZys | 68f65702-ccd8-4ee7-bcc2-5f39e15b1fd6 | 014de28e-f93d-48de-a5ff-00e2e18d5f21 |
| [PLUPPEX AI OS] CHRO AI | lWr0qHUeFZ4oAFzN | 761c1767-d9d6-4b80-9e20-2bd97a69ec3a | 33e1e14a-04dc-4de0-8257-507e09762654 |
| [PLUPPEX AI OS] Financial Intelligence | NcjixPCsJp1KbVJb | 8368d6f1-d56f-46be-ae1b-811bbbb3ed4d | acb14e5f-38e3-4610-a642-859fd4ac2737 |
| [PLUPPEX AI OS] Gerencia Operacoes | NOpk4YgFxDpIZ4pi | 190c24d6-9159-472d-b9c2-7fd1a73b8a9b | 08cc3adb-dd88-4bf8-820a-c60becac8e7f |
| [PLUPPEX AI OS] Product Intelligence | O9EdFsi2TFOmVpm3 | 18142d72-3522-4eb5-a17b-6e6c710e72f5 | c3a63a59-05c2-4cea-a1b3-d205c86d6e81 |
| [PLUPPEX AI OS] Gerencia RH | PWfeeLlI3vXN9e7G | 60d7cb4d-3b86-4d86-adec-7499d316ee7b | f0752627-1a3a-43a4-b486-2e55969d8510 |
| [PLUPPEX AI OS] Gerencia Projetos | q7mCVOv8wnNraQoF | 1d3d9902-e93e-4674-8329-7b67e4c0bece | 6238a8cc-53d4-44e2-9e83-f62dbd66b23f |
| [PLUPPEX AI OS] Operations & BI Intelligence | QanfJSFASSv02VPc | 05be6d1c-064b-449a-981d-c75c8ba41e7b | 5170aa5a-141b-4f72-aef1-b228d77ee309 |
| [PLUPPEX AI OS] CIO AI | Z3xQFzxeNwmBuaKb | d15e8173-2bb2-42f2-945b-e29aafca4a08 | 752a6617-b7d2-4387-a93d-0eb2c73bfc29 |
| [PLUPPEX AI OS] Gerencia Inteligencia Artificial | zKpqY7i8F5WczTLF | c623c6b8-f035-4641-aa51-dde25cfc25b9 | afa1adc8-18a3-47d8-aa5a-213e6509ae77 |
