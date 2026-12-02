# Checklist de apresentação do LabManager

Roteiro para mostrar o projeto em uns 10 minutos. Tudo é demonstração: os dados são de exemplo e o relógio está parado em **quinta-feira, 12 de novembro de 2026, 19h00**.

## Antes de começar

- [ ] Node.js 22 instalado (`node --version`).
- [ ] `npm install` rodou sem erro.
- [ ] `npm run build && npm start` (mais fiel à versão final) ou `npm run dev`, e http://localhost:3000 abre no login.
- [ ] Janela do navegador em tela cheia; deixe uma segunda aba pronta para o celular (ferramentas de desenvolvedor, largura 390px).
- [ ] **Restaurar os dados**: entre com qualquer perfil e use "Restaurar dados de demonstração" no menu do usuário. Isso desfaz o que foi feito em ensaios anteriores.
- [ ] Qualquer senha entra. Se o login recusar, a senha está vazia.

## Roteiro

### 1. Login e aluno (2 min)

- [ ] Em `/login`, mostre o painel azul com os laboratórios livres agora.
- [ ] Entre como **Aluno**. Em `/aluno`, mude o horário, filtre por "Livres", busque "docker" e clique em um laboratório para ver a grade da semana.
- [ ] Mostre a versão do celular: abas Agora, Labs, Hoje e Avisos na barra inferior.

### 2. Professor (4 min)

- [ ] Troque de perfil (menu do usuário) para **Professor**.
- [ ] **Laboratórios**: filtre por software, alterne Cards e Lista, abra o **Lab 03** e clique nos horários e na visão Mês.
- [ ] **Prancheta**: mude o horário, desmarque o projetor e troque o número de alunos; clique em Solicitar.
- [ ] **Nova reserva**: o Lab 03 já aparece em **conflito** (18 e 25 nov). Use "Usar este" em uma alternativa, continue para a revisão e envie.
- [ ] Mostre o que substitui a planilha de grade: marque **Ter** e **Qui** e os horários **18h45** e **20h35** (aula de 18h45–22h15), clique numa data no calendário para tirá-la da grade e abra **Plano das aulas** para marcar uma avaliação sem internet.
- [ ] **Minhas reservas**: a solicitação nova está no topo, Pendente. Abra Engenharia de Software e cancele uma aula; mostre a Oficina de Git de sexta, bloqueada pela regra das **24 horas**.

### 3. Coordenador e administrador (4 min)

- [ ] Troque para **Coordenador**. No **Painel**, aprove uma pendência direto e filtre o calendário por andar.
- [ ] **Solicitações**: abra a de conflito (Governança de TI), tente **negar com poucas letras** (o mínimo é 20 caracteres) e depois com a justificativa completa; aprove outra escolhendo o laboratório.
- [ ] **Relatórios**: troque o período e o turno, baixe o **CSV** (abre no Excel) e clique em PDF para mostrar o aviso.
- [ ] Troque para **Administrador** e abra **Gestão**:
  - **Laboratórios**: edite o Lab 03, agende uma manutenção para 18 nov e salve; cadastre um laboratório novo.
  - **Calendário do semestre**: cadastre um recesso (veja quantas aulas serão afetadas) e antecipe o prazo da grade para 11 nov; como Professor, a Nova reserva passa a aceitar só avulsa.
  - **Usuários**: cadastre uma pessoa, troque o perfil de alguém e desative um acesso; veja que os usuários do login ficam travados.
- [ ] Volte ao Professor e confirme em Minhas reservas o que a coordenação decidiu, e veja o Lab 03 "Em manutenção" no dia escolhido.

## Ao terminar

- [ ] "Restaurar dados de demonstração" para a próxima apresentação.

## Se algo der errado

| Sintoma                                 | O que fazer                                                          |
| --------------------------------------- | -------------------------------------------------------------------- |
| Tela em branco ou dados estranhos       | "Restaurar dados de demonstração" ou limpar o `localStorage` do site |
| Redireciona para o login                | O cookie de perfil expirou; entre de novo                            |
| Entrou numa tela e voltou para o início | Aquele perfil não tem acesso à rota (regra do RBAC simulado)         |
| A porta 3000 está ocupada               | `npm run dev -- -p 3100`                                             |

## O que dizer sobre os limites

- Não há banco de dados nem servidor: os dados são de exemplo e ficam no navegador.
- Os números de ocupação do painel e dos relatórios são fixos, copiados do protótipo.
- O PDF dos relatórios só mostra um aviso; o CSV é gerado de verdade.
- Os e-mails e as notificações são textos de exemplo.
