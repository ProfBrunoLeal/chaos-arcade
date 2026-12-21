# Testes

## Football Battle

Execute na raiz do projeto, com Node.js:

```sh
node tests/football-battle.cjs
```

O teste roda a física original do HTML em um ambiente com DOM simulado,
sem dependências externas, com 25 sementes por combinação de arena e número
de clubes (250 partidas). Verifica campeão único, eliminações, valores
finitos, duração de 45 a 60 segundos (tolerância de um passo) e seleção aleatória.

Resultado em 21/12/2026, v0.5 (tempo de jogo, sem contagem regressiva):

| Arena | Clubes | Média | Desempates |
|---|---:|---:|---:|
| Clássica | 4 | 47,65 s | 0/25 |
| Clássica | 20 | 51,30 s | 0/25 |
| Labirinto | 4 | 51,03 s | 0/25 |
| Labirinto | 20 | 53,81 s | 0/25 |
| Turbina | 4 | 49,50 s | 0/25 |
| Turbina | 20 | 53,30 s | 0/25 |
| Fortaleza | 4 | 51,81 s | 0/25 |
| Fortaleza | 20 | 55,13 s | 0/25 |
| Insanity | 4 | 52,50 s | 0/25 |
| Insanity | 20 | 55,04 s | 0/25 |

Mínimo: 45,43 s. Máximo: 57,42 s.

A v0.4 publicada foi aberta em Chrome: seleção da Fortaleza, 20 clubes,
contagem regressiva e controles de gravação estavam disponíveis.
As três fases da Insanity e a tela de campeão foram renderizadas em Canvas local na v0.5, incluindo efeitos de eliminação e vice-campeão.
Pendente: teste de gravação com voz, HD e Full HD no celular real.
