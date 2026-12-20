# Automação de resultados oficiais

## Fonte (padrão de URL — travado e testado)
- **Resultados de prova:** `https://crono.audacetech.com.br/arquivos/{ano}/{N}a-{cat}/{SÉRIE}{AA}_{N}_{sessão}_{tipo}.pdf`
  - `cat`: `sl` (Stock Light) · `tn` (Turismo Nacional)
  - `sessão`: `P1`,`P2`,`P3` (corridas) · `PE` (endurance TN) · `Q1`,`Q2`,`QF` (classificatórias) · `T1`..`T4` (treinos)
  - `tipo`: `RES` (resultado/classificação) · `VAV` (volta a volta) · `GRID` · às vezes `RES_ALT` (retificado)
- **Campeonatos (classificação geral):** `https://crono.audacetech.com.br/arquivos/{ano}/campeonatos/{Nome}.pdf`
  - Ex.: `Light_Campeonato_2026_Pilots.pdf`, `Light_Campeonato_2026_Rookies.pdf`,
    `TN_Campeonato_2026_Overall_A.pdf`, `..._Overall_B`, `..._Overall_Rookies`, `..._Overall_Senior_A`,
    `..._Sprint_A/B/Rookies/Senior_A`.
- As URLs trazem um `?v=AAAAMMDDHHMM` (carimbo de versão). **Quando esse carimbo muda, houve retificação/homologação** (sub judice etc.).

## Lógica dinâmica (como deve rodar)
1. **Só nos fins de semana de corrida** (`calendario-2027.json`). Fora disso, não roda.
2. No fim de semana: **busca de hora em hora**. Compara o carimbo de versão dos PDFs com o último visto.
3. **Quando o oficial sai** (ou muda): baixa, lê, atualiza os dados do dashboard, faz commit/push (o Netlify republica) e **avisa o Deivi**. Depois disso, para as buscas de hora em hora.
4. **Janela de homologação** (≈2–3 dias): poucas re-checagens espaçadas; se o carimbo mudar (retificação/sub judice), **avisa o Deivi** e atualiza.

## oficiais.js
Buscador + leitor testado: `baixar(ano, etapa, cat, sessão, tipo)` e `parseRes(pdf)`.
Rodar `node oficiais.js` faz um teste de ponta a ponta.
