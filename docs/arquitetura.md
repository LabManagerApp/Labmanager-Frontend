# Arquitetura do LabManager

Este documento reúne a arquitetura da solução, a topologia de infraestrutura sugerida e como o código desta entrega está organizado. Ele complementa as seções 9 (Arquitetura da solução) e 10 (Solução tecnológica) da especificação do PCE.

**Esta entrega é o front-end com dados simulados.** Os diagramas mostram a solução completa e marcam o que já existe e o que fica para a próxima fase (back-end e banco de dados).

## 1. Arquitetura da solução

![Arquitetura da solução](diagramas/arquitetura-da-solucao.svg)

O LabManager segue o estilo **cliente-servidor** com o padrão **MVC** dentro do servidor:

| Camada         | Responsabilidade                                                                                   | Onde está no código                                | Situação                                   |
| -------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------ |
| **View**       | Telas de cada perfil, responsivas (320, 768 e 1024 px), com Tailwind CSS e shadcn/ui               | `app/(app)/…`, `components/`                       | Pronto                                     |
| **Controller** | Recebe as requisições, aplica o controle de acesso por perfil (RBAC) e valida os dados             | `proxy.ts`, `app/api/…`, `lib/services/`           | Parcial: RBAC no proxy e API só de leitura |
| **Model**      | Regras de negócio: conflito de horário, grade semanal, prazo de 24 horas, cancelamento, calendário | `lib/domain/` (funções puras, testadas com Jest)   | Pronto                                     |
| **Dados**      | Persistência com Prisma ORM e PostgreSQL, com transações que impedem reserva dupla (RNF-001)       | ainda não existe; hoje os dados ficam no navegador | Próxima fase                               |

Integrações externas:

- **E-mail institucional (SMTP):** notificações de solicitação recebida, aprovada, negada e cancelada (RF-008). Nesta entrega, as notificações são textos de exemplo.
- **Login institucional (SSO) e sistema acadêmico:** integrações futuras, fora do escopo atual (seção 2.4 da especificação).

## 2. Topologia da infraestrutura sugerida

![Topologia da infraestrutura](diagramas/topologia-da-infraestrutura.svg)

- **Entrada única por HTTPS (porta 443).** O firewall da universidade só libera a porta 443. Um proxy reverso **Nginx** na DMZ termina o TLS (1.2 ou superior, seção 8.2) e encaminha para a aplicação.
- **Aplicação em container Docker** (`labmanager-app`, Next.js sobre Node.js 22) num servidor da rede interna. Uma segunda réplica é opcional, para picos de uso no começo do semestre.
- **Banco de dados isolado.** O PostgreSQL roda num servidor sem acesso pela internet; só a aplicação conecta, pela porta 5432. Os dados ficam num volume persistente, com **backup diário criptografado** fora do servidor (LGPD, RNF-007).
- **Mesma imagem em todos os ambientes.** O GitHub (organização LabManagerApp) roda lint, checagem de tipos, testes e build a cada pull request e gera a imagem Docker usada em desenvolvimento, homologação e produção.

## 3. Organização do código nesta entrega

```mermaid
flowchart TD
  rotas["app/ · rotas e páginas (App Router)"] --> telas["components/ · telas e componentes"]
  proxy["proxy.ts · RBAC por perfil"] -.protege.-> rotas
  telas --> servicos["lib/services · hooks, ações e estado"]
  api["app/api · REST somente leitura"] --> servidor["lib/services/servidor.ts"]
  servicos --> dominio["lib/domain · regras de negócio puras"]
  servidor --> dominio
  servicos --> mocks["lib/mocks · dados de exemplo"]
  servidor --> mocks
  servicos --> navegador[("localStorage do navegador")]
```

- **As telas só falam com `lib/services`.** Para ligar o back-end real, troca-se essa camada (hoje um estado em `localStorage`) por chamadas à API, sem reescrever as telas.
- **As regras ficam em `lib/domain`**, sem React, e são as mesmas que a API vai usar no servidor. Por isso estão cobertas por testes automatizados.
- **O controle de acesso (`proxy.ts`)** decide, antes de cada página, se o perfil pode abrir a rota. Na versão final, a mesma regra precisa ser repetida em cada endpoint da API (RNF-002).

## 4. Próximos passos técnicos

1. Criar o schema Prisma das entidades (Laboratório, Usuário, Solicitação de Reserva, Reserva, Período sem aula e Auditoria) e as migrations.
2. Implementar a API de escrita (criar, aprovar, negar e cancelar solicitações; gestão de laboratórios, calendário e usuários) com validação no servidor e log de auditoria (RNF-004).
3. Trocar `lib/services` para usar a API, mantendo as telas.
4. Montar o `Dockerfile` e o `docker-compose` (aplicação + PostgreSQL) e o pipeline do GitHub Actions.
