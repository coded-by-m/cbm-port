# Lighthouse: medianas de 3 execuções (2026-12-10)

Plataformas de medição bloqueadas. Mobile = Moto G Power simulado, 4G lento. Desktop = preset desktop.

| Rodada | Mobile | FCP | LCP | TBT | CLS | Desktop | LCP desk |
|---|---:|---:|---:|---:|---:|---:|---:|
| Produção antes (`www.codedbym.com`) | 85 | 1685 ms | 4121 ms | 65 ms | 0 | 99 | 878 ms |
| Local, `main` (`ec8de6d`) | 83 | 1812 ms | 4483 ms | 76 ms | 0 | 99 | 885 ms |
| Local, `refinement/final-production-pass` (build final) | 86 | 1807 ms | 4072 ms | 17 ms | 0 | 99 | 841 ms |
| Teto: todo JS bloqueado | 95 | — | 2860 ms | — | — | — | — |

Acessibilidade e boas práticas: 100 em todas. SEO: 100 em produção, 69 local (`noindex` proposital fora de produção).
