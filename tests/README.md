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

## Tournament (v0.6)

Execute também:

```sh
node tests/tournament.cjs
```

10 campeonatos de 4 clubes e 10 de 20 clubes com sementes fixas e arenas aleatórias: 170 disputas. Valida sorteio sem duplicatas, reinício sem avançar, classificação, cruzamentos, progressão, campeão/vice, pontuação única, início de novo torneio e retorno à batalha livre.

| Clubes | Campeonatos | Disputas | Mínimo | Máximo | Desempates por tempo |
|---:|---:|---:|---:|---:|---:|
| 4 | 10 | 60 | 45,47 s | 55,01 s | 0 |
| 20 | 10 | 110 | 45,23 s | 55,58 s | 0 |

A regressão das 250 batalhas livres manteve os resultados da v0.5. As telas de grupo, semifinal e campeão foram renderizadas e conferidas em Canvas local.

## Football Legends (v0.7)

```sh
node tests/legends.cjs
```

Teste sem dependências externas, simulando localStorage entre sessões: recuperação de resultados e classificação, troca entre modos e formatos, reinício de disputa interrompida, final restaurada, título sem duplicação, ranking por formato e combinado, galeria e degradação segura com dados inválidos ou armazenamento bloqueado. Inclui conclusão de campeonatos de 4 e 20 clubes.

Regressão v0.7: 250 partidas livres mantiveram os resultados da v0.5; 20 torneios completos (170 disputas), 45,33–56,07 s, sem desempates por tempo. A gravação com voz e persistência no navegador real ainda não foram testadas nesta versão.

## Rivalries (v0.8)

```sh
node tests/rivalries.cjs
```

Valida 67 clubes, 21 seleções prontas, 125 duelos (25 sementes por arena), seleção personalizada com quantidade exata, bloqueio do modo campeonato para 2 clubes, campeonatos personalizado e mundial, ranking internacional, salvamento independente por conjunto de clubes e leitura do estado anterior sem configuração de rivalidades.

| Arena | Duelos | Mínimo | Máximo | Desempates por tempo |
|---|---:|---:|---:|---:|
| Clássica | 25 | 45,43 s | 52,03 s | 0 |
| Labirinto | 25 | 45,47 s | 53,73 s | 0 |
| Turbina | 25 | 48,29 s | 53,51 s | 0 |
| Fortaleza | 25 | 45,36 s | 54,27 s | 0 |
| Insanity | 25 | 45,33 s | 55,73 s | 0 |

Regressão: testes de Legends, 250 batalhas livres e 20 torneios (170 disputas) aprovados. Prévia de duelo e Mundial inspecionada em Canvas local.

## Spectacle (v0.9)

```sh
node tests/spectacle.cjs
```

Valida sequência de eventos do duelo, ausência de som final repetido, geração de quatro efeitos de áudio com valores finitos e sem consumir aleatoriedade da física, retorno ao som clássico quando Espetáculo está desligado. Simula o MediaRecorder para confirmar roteamento ao destino de mixagem somente durante gravação com a opção de efeitos selecionada, liberação de sessão e gravação silenciosa sem trilha de áudio.

Regressão: 250 batalhas livres, 170 disputas de campeonato, 125 duelos e testes de persistência (545 partidas principais), zero desempates por tempo, mesmos resultados da v0.8. Abertura de duelo, abertura de Mundial, arena e campeão renderizados em Canvas local. Pendente: reprodução dos efeitos e captura de voz/efeitos no navegador e aparelho reais.

## Production Studio (v1.0)

```sh
node tests/production.cjs
node tests/recorder-production.cjs
```

Testes de sugestões de melhores momentos, geração de título e descrição com resultado real, recorte por reprodução em mídia simulada, conservação da trilha de áudio, tratamento de navegador incompatível e limpeza de recursos. Teste do gravador valida preferência MP4 com fallback WebM, marcadores de eventos, voz direta e teste de microfone que não reinicia a partida.

Regressão completa: 250 batalhas livres, 170 disputas de campeonato e 125 duelos (545 partidas), zero desempates por tempo; Legends e Spectacle também passaram. Teste da exportação real e do microfone depende do navegador/aparelho.

## Marble Wars (v0.5)

```sh
node tests/marble-wars.cjs
node tests/production.cjs
```

135 corridas (15 sementes por pista e quantidade), verificando todos os participantes na chegada, classificação sem duplicatas, valores físicos finitos, duração máxima de 68 s e primeira chegada após 14 s. Resultado: 100% concluídas, 33,0–59,4 s de duração total de jogo, sem contagem regressiva. Validados também modo humorístico roteirizado, largada manual, sugestões de melhores momentos das chegadas e metadados de publicação. A gravação no navegador real ainda precisa ser testada para este jogo.

## Marble Wars (v0.6)

O mesmo teste agora abrange as quatro pistas (180 corridas, 45 na Fábrica do Caos) e verifica deslocamento, velocidades finitas e contato físico dos quatro tipos novos de mecanismos. As 135 corridas anteriores mantiveram os resultados. Na Fábrica do Caos, o tempo total de jogo foi de 34,9–46,6 s com 4, 37,6–45,1 s com 20 e 38,1–45,3 s com 40 bolinhas. Todas as bolinhas chegaram à meta. Apresentação das três zonas e pódio conferidos em Canvas local. Gravação no navegador e voz no celular ainda não testadas nesta versão.

## Marble Championship (v0.7)

```sh
node tests/marble-championship.cjs
node tests/marble-wars.cjs
node tests/production.cjs
node tests/recorder-production.cjs
```

12 campeonatos de cada formato (24 completos, 168 corridas). Verifica sorteio sem duplicatas, quantidades por bateria, classificação fiel à ordem de chegada, cruzamento, avanço único, reinício sem avanços, resultado da final, metadados da gravação, novo campeonato e retorno à corrida livre. Os 180 testes de corrida livre mantiveram os resultados da v0.6.

| Participantes | Corridas | Duração mínima | Duração máxima | Campeões distintos |
|---:|---:|---:|---:|---:|
| 20 | 84 | 33,50 s | 59,98 s | 7 |
| 40 | 84 | 34,72 s | 48,55 s | 10 |

Sem contagem regressiva. Todos cruzaram a meta. Prévia de início, classificação e grande final inspecionada em Canvas local. Progresso do campeonato não persiste ao recarregar. Teste real de gravação e voz pendente.

## Marble Legends (v0.8)

```sh
node tests/marble-legends.cjs
node tests/marble-championship.cjs
node tests/marble-wars.cjs
```

Simula localStorage entre sessões, verifica retomada de bateria interrompida (recomeça), restauração do resultado e tempos de uma bateria concluída e do pódio final, troca entre os dois formatos e corrida livre, ranking separado por formato, títulos únicos, histórico cronológico, novo campeonato sem apagar histórico, dados corrompidos preservados e armazenamento bloqueado ou sem espaço.

Regressão: 180 corridas livres e 168 corridas de campeonato aprovadas, mesmas durações da v0.7; Production Studio e Recorder também aprovados. Os dados ficam no navegador, não são sincronizados. Validação real no dispositivo, inclusive gravação de voz, permanece pendente.

## Marble World (v0.9)

```sh
node tests/marble-world.cjs
node tests/marble-legends.cjs
node tests/marble-championship.cjs
node tests/marble-wars.cjs
```

80 corridas internacionais livres (40 por catálogo, dez sementes por pista), 16 campeonatos completos (oito por formato, 240 corridas); verificação de 32 participantes únicos, classificação entre grupos/ quartas/semifinais/final, campeão, persistência e metadados de publicação.

| Formato | Corridas | Mínimo | Máximo |
|---|---:|---:|---:|
| Clubes do mundo – livre | 40 | 34,49 s | 50,47 s |
| Seleções – livre | 40 | 34,49 s | 50,47 s |
| Mundial de clubes | 120 | 34,33 s | 59,98 s |
| Copa do Mundo | 120 | 35,30 s | 59,98 s |

Sem contagem regressiva. 348 corridas de regressão anteriores mantiveram os resultados; 668 corridas principais testadas ao todo. Teste manual em DOM simulado com dados gerados pelo código v0.8 verificou identidade dos checkpoints e histórico após carregar a v0.9 e iniciar o Mundial. Prévia em Canvas local inspecionada. Listas e competição são próprias do jogo, não oficiais. Gravação e voz no aparelho permanecem pendentes.

## Marble Spectacle (v1.0)

```sh
node tests/marble-spectacle.cjs
node tests/production.cjs
node tests/recorder-production.cjs
```

Teste de isolamento: mesma semente em modos Espetáculo e clássico produz exatamente os mesmos vencedores, ordenação e tempos. Verifica marcação de largada, mudanças de liderança, setores, primeira chegada, todas as chegadas e pódio; síntese dos seis efeitos por Web Audio simulado, rota de áudio e fallback clássico. Production Studio verifica os novos clipes e limites do vídeo.

Regressão completa: 668 corridas principais (180 livres originais, 168 de campeonatos anteriores, 80 livres internacionais e 240 de mundiais) com resultados idênticos à v0.9. Persistência e gravador simulado aprovados. Abertura de 40 participantes, corrida, liderança, chegada e pódio renderizados em Canvas local. Reprodução de áudio, gravação e narração no dispositivo real ainda pendentes.

## Chicken Panic (v0.2)

```sh
node tests/chicken-panic.cjs
node tests/production.cjs
node tests/recorder-production.cjs
```

Cinco distâncias de salto automatizado por dificuldade. Estratégias venceram em Tranquilo (5/5, 35,87 s), Desafio (2/5, 33,05 s) e Caos (2/5, 28,24 s), sem contagem regressiva. Também testa queda sem saltar, parada quando não há comando, calibração e histerese de voz simulada, metadados/clipes e compatibilidade do gravador. A prévia do canvas foi inspecionada; microfone físico e captura de vídeo/voz no aparelho real ainda não foram verificados.

## Chicken Challenge (v0.3)

```sh
node tests/chicken-challenge.cjs
node tests/chicken-panic.cjs
node tests/production.cjs
node tests/recorder-production.cjs
```

13 estratégias de salto em cada combinação de três fases e três dificuldades (117 tentativas; 74 vencedoras, ao menos uma por combinação). Validação de recordes antigos, desbloqueios, critérios de desempate, dois turnos no DOM simulado, reinício de duelo e sintetizador de efeitos. Abertura, cenas novas, personagens e resultado do duelo inspecionados em Canvas. Teste de áudio/microfone/gravação real ainda pendente.

## Endless Panic (v0.4)

```sh
node tests/chicken-endless.cjs
node tests/chicken-challenge.cjs
node tests/chicken-panic.cjs
node tests/production.cjs
node tests/recorder-production.cjs
```

12 sementes em cada uma das três dificuldades (36 casos); 102 tentativas automatizadas no total, com pelo menos uma estratégia chegando a 15.000 unidades em cada caso. Nos 36 melhores percursos, 252 chefões superados, surpresas reveladas e máximo de seis obstáculos ativos. Validados gerador determinístico, mesma semente nos dois turnos, encerramento manual, dados de recorde e sugestões de melhores momentos. As 117 tentativas das fases fixas mantiveram os resultados anteriores. Prévia em Canvas conferida. O teste de áudio, microfone e gravação reais continua pendente.
