# Workflow — React

## 1. Confirmar a decisão estrutural já tomada
Verificar em [[../frontend/SKILL]] (ou com quem estruturou o componente) qual estado já foi
decidido como local, compartilhado ou derivado — não redecidir isso aqui, apenas implementar.

## 2. Escolher o hook mais simples
Para cada necessidade: estado real (`useState`) só se não for derivável; efeito (`useEffect`) só
para sincronização com sistema externo; `useRef` para valor que não deve disparar re-render.

## 3. Implementar sem memoização especulativa
Escrever o componente sem `useMemo`/`useCallback`/`React.memo` na primeira versão, a menos que
`React.memo` seja estruturalmente necessário para um componente já sabido caro.

## 4. Medir com Profiler se houver suspeita de custo
Rodar uma interação típica com o React DevTools Profiler; identificar componentes com tempo de
commit relevante antes de tocar em memoização.

## 5. Memoizar apenas o confirmado pela medição
Aplicar `useMemo`/`useCallback` só onde o Profiler apontou custo real, com comentário citando a
medição.

## 6. Escrever teste de comportamento observável
Usar queries por papel/texto (React Testing Library) simulando a interação real do usuário —
nunca acessar estado interno diretamente.

## 7. Revisar dependências e cleanup
Conferir que todo `useEffect` tem array de dependências completo e cleanup quando assina algo
externo.

## 8. Revisar contra [[quality]] e [[checklist]]
Confirmar estado mínimo, disciplina de efeito, e teste resiliente antes de reportar como pronto.

## 9. Reportar
Informar qual componente/hook foi implementado, qual decisão de zustand vs. Context foi tomada (se
relevante) e o porquê, e se algum hook customizado novo ficou disponível para reuso por outros
componentes.
