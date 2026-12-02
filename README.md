# LabManager · Front-end

Sistema de agendamento dos laboratórios de informática da **Universidade Católica de Santos**. Projeto de Práticas Curriculares de Extensão (PCE) do curso de Sistemas de Informação.

Esta versão é uma **apresentação do front-end**. Todos os dados são simulados: não há banco de dados, autenticação real nem integração externa. As telas são navegáveis e interativas, e o código está organizado para trocar os dados simulados por uma API real depois.

## Stack

| Camada       | Tecnologia                                                   |
| ------------ | ------------------------------------------------------------ |
| Framework    | Next.js 16 (App Router) com TypeScript                       |
| Runtime      | Node.js 22 LTS                                               |
| Interface    | Tailwind CSS 4, shadcn/ui (base Radix) e ícones lucide-react |
| Fonte        | Outfit, carregada com `next/font`                            |
| API simulada | Next.js API Routes (REST, somente leitura)                   |
| Testes       | Jest, para as regras de negócio                              |
| Qualidade    | ESLint, Prettier, commitlint e husky                         |
| Pacotes      | npm                                                          |

## Como rodar

Pré-requisitos: Node.js 22 e npm. A versão está fixada em `.nvmrc` (nvm) e `.tool-versions` (asdf).

```bash
git clone git@github.com:LabManagerApp/Labmanager-Frontend.git
cd Labmanager-Frontend
npm install
npm run dev
```

Abra http://localhost:3000.

O `npm install` também ativa os hooks do husky, que validam a mensagem de cada commit.

## Scripts

| Comando                | O que faz                                                       |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                                     |
| `npm run build`        | Build de produção                                               |
| `npm start`            | Sobe o build de produção                                        |
| `npm run lint`         | ESLint                                                          |
| `npm run typecheck`    | Gera os tipos das rotas e roda o TypeScript sem emitir arquivos |
| `npm test`             | Testes com Jest                                                 |
| `npm run format`       | Formata o código com Prettier                                   |
| `npm run format:check` | Confere a formatação sem alterar arquivos                       |

## Estrutura de pastas

```
app/              rotas e páginas (App Router)
app/api/          API Routes com dados simulados
components/       componentes React (ui/ do shadcn e componentes do sistema)
lib/mocks/        dados de exemplo
lib/domain/       regras de negócio puras, testadas com Jest
lib/services/     funções que as telas usam para ler e alterar dados
```

As telas acessam dados só por `lib/services`. Trocar os dados simulados por uma API real mexe apenas nessa camada.

## Design system

A página `/design-system` reúne os tokens e os componentes base, para conferir e apresentar.

- **Tokens.** Cores, tipografia, raios e sombras estão em `app/globals.css`, com os nomes do protótipo (`bg-brand`, `text-ink-muted`, `text-kpi`, `rounded-lg`, `shadow-card`…). As variáveis do shadcn/ui apontam para esses tokens.
- **Componentes do shadcn/ui** em `components/ui/`, restilizados com os tokens: Button, Badge, Card, Alert, Tabs, Calendar, Input, Select, Checkbox e Textarea. Os botões "Solicitar" das outras telas levam laboratório, data e horário já preenchidos para Nova reserva. A tabela responsiva (`components/tabela.tsx`) vira cards empilhados no celular. O calendário mensal usa o Calendar (react-day-picker), que traz a navegação pelo teclado.
- **Componentes do sistema** em `components/`: StatusBadge, Kpi e StatTile, LabCard, SegmentedControl, MonthCalendar, WeekGrid, Legend e Logo.
- **Datas** são trafegadas como `AAAA-MM-DD` e formatadas em pt-BR por `lib/date.ts`, sem depender do fuso do navegador.

## Login e perfis de demonstração

Abra http://localhost:3000. Sem login, a raiz leva a `/login`. Escolha o perfil e digite **qualquer senha não vazia**.

| Perfil        | Usuário              | Começa em       | Rotas liberadas                                                                     |
| ------------- | -------------------- | --------------- | ----------------------------------------------------------------------------------- |
| Aluno         | Beatriz Teles        | `/aluno`        | `/aluno` (web e celular)                                                            |
| Professor     | Profa. Marina Duarte | `/laboratorios` | `/laboratorios`, `/prancheta`, `/reservas/nova`, `/minhas-reservas`                 |
| Coordenador   | Profa. Lúcia Andrade | `/admin`        | `/admin`, `/admin/solicitacoes`, `/admin/relatorios`, `/laboratorios`, `/prancheta` |
| Administrador | Carlos Lima          | `/admin`        | Tudo do coordenador e mais `/admin/gestao` (laboratórios, calendário e usuários)    |

- **Coordenador e administrador.** O coordenador opera as reservas: aprova e nega solicitações, acompanha o painel e os relatórios. O administrador faz o mesmo e ainda gerencia os laboratórios (cadastro, edição, recursos e períodos de manutenção). O histórico de cada solicitação registra quem decidiu.
- **Calendário do semestre** (Gestão → Calendário, só o administrador). Define o semestre, o prazo para pedir grade e os feriados e recessos. Depois do prazo, a Nova reserva só aceita reserva avulsa. Ao cadastrar um dia sem aula, a tela avisa quantas aulas já reservadas deixarão de acontecer (RF-007).
- **Usuários** (Gestão → Usuários, só o administrador). Cadastro e edição com e-mail institucional (`@unisantos.br`, sem repetir), perfil de acesso e desativação, que tira o acesso sem apagar o histórico. Os quatro usuários do login de demonstração ficam com perfil e acesso travados, para o login continuar funcionando.

- **Sessão simulada.** O perfil fica num cookie (`labmanager-perfil`). Não há senha nem usuário de verdade.
- **RBAC simulado.** O arquivo `proxy.ts` lê o cookie antes de cada página: sem login, manda para o login guardando o destino; em rota de outro perfil, volta para o início do perfil. No Next.js 16, `proxy.ts` é o novo nome do antigo `middleware.ts`. As regras ficam em `lib/domain/acesso.ts`, com testes.
- **Menu do usuário.** Traz "Restaurar dados de demonstração", que desfaz aprovações, reservas e cancelamentos, além de "Trocar de perfil" e "Sair".
- **Celular.** Abaixo de 768px, a navegação vira uma barra fixa no rodapé.
- **`/design-system`** é aberta a todos.

## Dados simulados e regras de negócio

- **Momento da demonstração.** Tudo acontece na quinta-feira, 12 de novembro de 2026, às 19h00 (`lib/mocks/agora.ts`), nunca na data do computador.
- **Dados** em `lib/mocks`: os 8 laboratórios, a grade do semestre 2026/2 (3 ago a 9 dez), as reservas avulsas, as solicitações e os usuários de cada perfil, tirados do protótipo.
- **Regras** em `lib/domain`, funções puras testadas com Jest: ocupação por laboratório, data e horário; status ("Livre até…", "Ocupado", "Manutenção"); conflito de reservas avulsas e de grade; melhor laboratório para uma solicitação; aulas por dia do mês; prazo de 24 horas para cancelar (uma aula, todas as restantes ou uma solicitação pendente; a aula a menos de 24 horas só o administrador cancela); justificativa mínima para negar.
- **Grade como na planilha de reserva.** A Nova reserva substitui a planilha que o professor enviava no começo do semestre: a grade aceita mais de um dia da semana (terças e quintas) e mais de um horário (18h45–22h15), o professor tira do calendário as semanas em que não vai usar o laboratório e pode planejar cada aula (título, objetivo e avaliação com a internet bloqueada). A aprovação cria uma reserva por horário (`lib/domain/plano.ts` e `lib/domain/reserva.ts`).
- **Estado** em `lib/services`: um store com React Context e `useReducer`, gravado no `localStorage` do navegador. As ações são criar solicitação, aprovar, negar, cancelar e restaurar os dados de demonstração.
- **Indicadores fixos.** No painel, "Ocupação na semana" (68%) e "Conflitos evitados" (3) vêm de `lib/mocks/indicadores.ts`, como números fixos do protótipo: não dá para calculá-los com tão poucos dados de exemplo.
- **Serviços.** As telas usam só os hooks de `lib/services` (`useLaboratorios`, `useStatusDosLaboratorios`, `useAcoes`…). Para trocar por uma API real, muda só essa camada.

## Relatórios

`/admin/relatorios` mostra indicadores, gráficos (recharts, pelo componente `chart` do shadcn/ui) e tabelas de três períodos: semestre 2026/2, outubro e novembro.

- **Exportação CSV de verdade.** O botão CSV gera um arquivo no próprio navegador, a partir dos dados do período escolhido, com todas as seções (indicadores, ocupação por laboratório, demanda por disciplina, solicitações por professor e ocupação por turno). Usa ponto e vírgula como separador e UTF-8 com BOM, para o Excel em português abrir com os acentos certos.
- **PDF.** O botão PDF só mostra um aviso: a exportação em PDF não existe nesta versão de demonstração.
- **Números fixos.** Os números dos relatórios vêm de `lib/mocks/relatorios.ts`, copiados do protótipo, porque são resumos do semestre que não dá para calcular com os poucos dados de exemplo da agenda.

## API (somente leitura)

As API Routes em `app/api` servem os mesmos dados de demonstração das telas, no padrão REST, só com `GET`. Não há autenticação nem escrita: qualquer outro método responde 405. Os dados são sempre os iniciais (quinta, 12 nov 2026, 19h00), sem o que foi feito no navegador.

| Endpoint                            | O que devolve                                                              | Parâmetros opcionais                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `GET /api/laboratorios`             | Os 8 laboratórios, cada um com `statusAgora`                               | `andar` (1 a 3), `projetor` (`true` ou `false`), `capacidadeMinima`, `situacao` (`livre` ou `ocupado`) |
| `GET /api/laboratorios/[id]`        | Um laboratório, ou 404                                                     |                                                                                                        |
| `GET /api/laboratorios/[id]/agenda` | Aulas e manutenção do laboratório nos dias com aula, sem pedidos pendentes | `inicio` e `fim` (`AAAA-MM-DD`, até 62 dias); sem eles, a semana de 9 a 13 nov                         |
| `GET /api/solicitacoes`             | As solicitações de reserva                                                 | `status` (`pendente`, `aprovada`, `negada`, `cancelada`), `tipo` (`grade`, `avulsa`), `professorId`    |
| `GET /api/reservas`                 | As reservas confirmadas                                                    | `labId`, `data` (`AAAA-MM-DD`), `status` (`ativa`, `cancelada`)                                        |

Toda resposta de sucesso é `{ "dados": …, "total": … }`; os erros são `{ "erro": "mensagem" }` com status 400 (parâmetro inválido) ou 404.

```bash
curl "http://localhost:3000/api/laboratorios?situacao=livre&projetor=true"
curl "http://localhost:3000/api/laboratorios/lab-03/agenda?inicio=2026-11-18&fim=2026-11-18"
curl "http://localhost:3000/api/solicitacoes?status=pendente&tipo=grade"
```

As rotas leem os dados por `lib/services/servidor.ts`, o mesmo ponto de troca para uma API real.

## O que é simulado

Esta é uma demonstração: **não existe banco de dados, servidor de e-mail, autenticação nem integração externa**. Tudo o que parece real é simulado:

| O que aparece na tela                        | Como funciona de verdade                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Data e hora                                  | Fixas em quinta, 12 de novembro de 2026, 19h00 (`lib/mocks/agora.ts`), nunca o relógio do computador                           |
| Login, senha e perfis                        | Qualquer senha não vazia entra; o perfil fica num cookie (RBAC simulado em `proxy.ts`)                                         |
| Laboratórios, grade, reservas e solicitações | Dados de exemplo em `lib/mocks`, tirados do protótipo                                                                          |
| Aprovar, negar, cancelar e criar reservas    | Alteram um estado guardado no `localStorage` do navegador; "Restaurar dados de demonstração" (menu do usuário) volta ao início |
| Indicadores do painel e relatórios           | Números fixos do protótipo (`lib/mocks/indicadores.ts` e `relatorios.ts`)                                                      |
| Notificações e e-mails                       | Textos de exemplo; nenhum e-mail é enviado                                                                                     |
| API REST                                     | Só leitura, servindo os dados iniciais                                                                                         |

## Decisões

- **Uma camada entre as telas e os dados.** As telas só falam com `lib/services`; trocar os dados simulados por uma API real mexe só nessa camada.
- **Regras de negócio puras e testadas.** Ocupação, conflito, melhor laboratório, prazo de 24 horas e justificativa mínima ficam em `lib/domain`, sem React, com testes Jest.
- **`proxy.ts` no lugar de `middleware.ts`.** O Next.js 16 renomeou o arquivo.
- **Sem banco.** O projeto não terá banco de dados de nenhum tipo nesta fase.
- **Bibliotecas.** Só as da stack definida e as que o shadcn/ui pede: `react-day-picker` e `date-fns` (calendário), `recharts` (gráficos) e `sonner` (avisos).
- **Acessibilidade.** Todo status tem texto e ponto, nunca só cor; calendário e tabelas usam elementos reais; os gráficos trazem o valor escrito e uma tabela para leitor de tela.

## Qualidade

Lighthouse (acessibilidade, emulação de celular) em todas as telas, com a meta de 80 pontos do projeto:

| Tela                                                                                                             | Pontos   |
| ---------------------------------------------------------------------------------------------------------------- | -------- |
| Login, Aluno, Laboratórios, Detalhe do laboratório, Prancheta, Minhas reservas, Painel, Solicitações, Relatórios | 100      |
| Nova reserva                                                                                                     | 99 a 100 |
| Design system                                                                                                    | 100      |

Nenhuma tela tem rolagem horizontal em 320px, 768px e 1024px. Os testes automatizados cobrem as regras de negócio, o estado e a API (`npm test`).

Para apresentar o projeto, use o [checklist de apresentação](docs/checklist-de-apresentacao.md).

A arquitetura da solução, a topologia de infraestrutura sugerida e a organização do código estão em [docs/arquitetura.md](docs/arquitetura.md), com os diagramas em `docs/diagramas/` (SVG e PNG).

## Como contribuir

- **Branches.** Git Flow simplificado: `main` (produção), `develop` (integração) e uma `feature/<nome>` por entrega, criada a partir de `develop`.
- **Commits.** Padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), em português. Exemplo: `feat(prancheta): adiciona busca de labs livres por horário`. O commitlint recusa mensagens fora do padrão.
- **Antes de abrir um pull request**, rode `npm run lint`, `npm run typecheck`, `npm test` e `npm run build`.

## Referência visual

O protótipo navegável exportado do Claude Design (tokens, guias do design system e as 11 telas) é material de consulta e fica fora do repositório. Quem for mexer nas telas deve pedir a pasta `docs/referencia/` à equipe e colocá-la localmente. O git a ignora.

## Andamento

- [x] Fase 0 · Setup do projeto
- [x] Fase 1 · Design system
- [x] Fase 2 · Domínio e dados simulados
- [x] Fase 3 · Layout, navegação e login
- [x] Fase 4 · Aluno
- [x] Fase 5 · Laboratórios
- [x] Fase 6 · Prancheta
- [x] Fase 7 · Nova reserva
- [x] Fase 8 · Minhas reservas
- [x] Fase 9 · Painel do administrador
- [x] Fase 10 · Solicitações
- [x] Fase 11 · Relatórios
- [x] Fase 12 · API Routes
- [x] Fase 13 · Acabamento
