import type { Metadata } from "next";
import { ArrowUpRight, Plus, Search } from "lucide-react";

import { Campo, InputComIcone } from "@/components/campo";
import { ChipToggle } from "@/components/chip-toggle";
import { LabCard } from "@/components/lab-card";
import { BarraDeProgresso } from "@/components/barra-de-progresso";
import { ItemDeSolicitacao } from "@/components/item-de-solicitacao";
import { Passos } from "@/components/passos";
import { Logo } from "@/components/logo";
import { MonthCalendar } from "@/components/month-calendar";
import { Kpi, StatTile } from "@/components/stat";
import {
  Principal,
  Tabela,
  TabelaCabecalho,
  TabelaCelula,
  TabelaCorpo,
  TabelaLinha,
  TabelaTitulo,
} from "@/components/tabela";
import { Chip, StatusBadge, STATUSES } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { DatePickerDemo, SegmentedDemo, WeekGridDemo } from "./demos";
import { HOLIDAYS, lab03MonthDays, TODAY } from "./examples";
import {
  COLOR_GROUPS,
  RADII,
  SHADCN_MAPPING,
  SHADOWS,
  SPACING,
  TYPE_STYLES,
} from "./tokens";

export const metadata: Metadata = {
  title: "Design system",
  description: "Tokens e componentes base do LabManager.",
};

const SECTIONS = [
  { id: "cores", label: "Cores" },
  { id: "tipografia", label: "Tipografia" },
  { id: "medidas", label: "Espaços, raios e sombras" },
  { id: "botoes", label: "Botões" },
  { id: "status", label: "Status" },
  { id: "indicadores", label: "Indicadores" },
  { id: "campos", label: "Campos" },
  { id: "etapas", label: "Etapas" },
  { id: "tabela", label: "Tabela" },
  { id: "itens", label: "Itens" },
  { id: "alertas", label: "Alertas" },
  { id: "abas", label: "Abas e segmentado" },
  { id: "labcard", label: "Card de laboratório" },
  { id: "calendario", label: "Calendário mensal" },
  { id: "grade", label: "Grade semanal" },
];

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-6">
      <Card>
        <CardHeader className="flex-col items-start gap-1">
          <CardTitle id={`${id}-titulo`}>{title}</CardTitle>
          {description ? (
            <CardDescription>{description}</CardDescription>
          ) : null}
        </CardHeader>
        <CardContent className="gap-6">{children}</CardContent>
      </Card>
    </section>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-label text-ink-muted">{title}</h3>
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1376px] flex-col gap-8 px-4 pb-12 sm:px-8">
      <header className="flex flex-col gap-6 pt-8">
        <Logo />
        <div className="flex flex-col gap-1 pt-4">
          <h1 className="text-page-title">Design system</h1>
          <p className="text-ink-muted">
            Tokens e componentes base do LabManager, traduzidos do protótipo.
            Cores, tipografia e medidas vêm de um único lugar: o tema em
            app/globals.css.
          </p>
        </div>
        <nav aria-label="Seções">
          <ul className="flex flex-wrap gap-2">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="inline-flex h-8 items-center rounded-full bg-surface px-3.5 text-[13px] font-medium text-ink shadow-card transition-colors outline-none hover:bg-brand-softer focus-visible:ring-3 focus-visible:ring-brand-soft"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="flex flex-col gap-4">
        <Section
          id="cores"
          title="Cores"
          description="Fundo frio, cards brancos e um único azul. Cor só aparece quando carrega significado."
        >
          {COLOR_GROUPS.map((group) => (
            <Group key={group.title} title={group.title}>
              <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                {group.tokens.map((token) => (
                  <li key={token.name} className="flex flex-col gap-2">
                    <span
                      aria-hidden="true"
                      className="h-14 rounded-md ring-1 ring-border ring-inset"
                      style={{ background: `var(--${token.name})` }}
                    />
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">{token.name}</span>
                      <span className="text-body-sm text-ink-muted uppercase">
                        {token.hex}
                      </span>
                    </span>
                    <span className="text-xs text-ink-muted">
                      {token.usage}
                    </span>
                  </li>
                ))}
              </ul>
            </Group>
          ))}
          <Group title="Mapeamento para as variáveis do shadcn/ui">
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SHADCN_MAPPING.map((item) => (
                <li
                  key={item.token}
                  className="flex items-center justify-between gap-3 rounded-md bg-surface-muted px-3 py-2 text-body-sm"
                >
                  <span className="font-medium">{item.token}</span>
                  <code className="text-ink-muted">{item.variable}</code>
                </li>
              ))}
            </ul>
          </Group>
        </Section>

        <Section
          id="tipografia"
          title="Tipografia"
          description="Outfit nos pesos 300, 400 e 500. Títulos nunca em negrito. Número grande, rótulo pequeno."
        >
          <ul className="flex flex-col">
            {TYPE_STYLES.map((style) => (
              <li
                key={style.name}
                className="grid gap-2 border-t border-border py-4 first:border-t-0 first:pt-0 md:grid-cols-[200px_1fr] md:gap-6"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{style.name}</span>
                  <span className="text-xs text-ink-muted">{style.spec}</span>
                  <span className="text-xs text-ink-muted">{style.usage}</span>
                </div>
                <p className={`${style.className} min-w-0 break-words`}>
                  {style.sample}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="medidas"
          title="Espaços, raios e sombras"
          description="Espaços em múltiplos de 4px. Vão entre cards de 16px e margem da página de 32px."
        >
          <Group title="Espaçamento">
            <ul className="flex flex-col gap-2">
              {SPACING.map((space) => (
                <li
                  key={space.name}
                  className="grid grid-cols-[88px_56px_1fr] items-center gap-3 text-body-sm sm:grid-cols-[88px_56px_64px_1fr]"
                >
                  <span className="font-medium">{space.name}</span>
                  <span className="text-ink-muted">{space.px}px</span>
                  <span
                    aria-hidden="true"
                    className="h-3 rounded-[3px] bg-brand-soft"
                    style={{ width: space.px }}
                  />
                  <span className="hidden text-ink-muted sm:inline">
                    {space.usage}
                  </span>
                </li>
              ))}
            </ul>
          </Group>
          <Group title="Raios">
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {RADII.map((radius) => (
                <li key={radius.name} className="flex flex-col gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-20 bg-surface-muted ring-1 ring-border-strong ring-inset ${radius.className}`}
                  />
                  <span className="text-sm font-medium">
                    {radius.name} · {radius.value}
                  </span>
                  <span className="text-xs text-ink-muted">{radius.usage}</span>
                </li>
              ))}
            </ul>
          </Group>
          <Group title="Sombras">
            <ul className="grid grid-cols-1 gap-6 bg-background p-6 sm:grid-cols-2">
              {SHADOWS.map((shadow) => (
                <li
                  key={shadow.name}
                  className={`flex flex-col gap-1 rounded-lg bg-surface p-5 ${shadow.className}`}
                >
                  <span className="text-sm font-medium">{shadow.name}</span>
                  <span className="text-xs text-ink-muted">{shadow.usage}</span>
                </li>
              ))}
            </ul>
          </Group>
        </Section>

        <Section
          id="botoes"
          title="Botões"
          description="Rótulo sempre com verbo no infinitivo. Brand só na ação de destaque da tela."
        >
          <Group title="Variações">
            <div className="flex flex-wrap items-center gap-2">
              <Button>Aprovar</Button>
              <Button variant="brand">
                <Plus aria-hidden="true" />
                Nova reserva
              </Button>
              <Button variant="outline">Negar</Button>
              <Button variant="ghost">Voltar</Button>
              <Button variant="danger">Cancelar reserva</Button>
              <Button variant="link">Esqueci minha senha</Button>
              <Button variant="subtle" size="icon" aria-label="Abrir detalhe">
                <ArrowUpRight />
              </Button>
            </div>
          </Group>
          <Group title="Tamanhos e estado desabilitado">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Solicitar</Button>
              <Button>Enviar</Button>
              <Button size="lg">Entrar</Button>
              <Button disabled>Resolva o conflito de horário</Button>
            </div>
          </Group>
        </Section>

        <Section
          id="status"
          title="Status"
          description="Todo badge tem texto e um ponto, para o status nunca depender só da cor."
        >
          <Group title="Reserva e disponibilidade">
            <ul className="flex flex-wrap gap-2">
              {STATUSES.map((status) => (
                <li key={status}>
                  <StatusBadge status={status} />
                </li>
              ))}
            </ul>
          </Group>
          <Group title="Softwares e recursos">
            <ul className="flex flex-wrap gap-1.5">
              {[
                "VS Code",
                "PostgreSQL",
                "Node.js",
                "Python",
                "Git",
                "Docker",
              ].map((item) => (
                <li key={item}>
                  <Chip>{item}</Chip>
                </li>
              ))}
            </ul>
          </Group>
        </Section>

        <Section
          id="indicadores"
          title="Indicadores"
          description="No máximo quatro KPIs por tela. Tiles em grupos de dois ou quatro dentro de um card."
        >
          <div className="flex flex-wrap gap-x-14 gap-y-6">
            <Kpi
              value={5}
              unit=" de 8"
              label="Labs livres agora"
              detail="Qui, 19h00"
            />
            <Kpi
              value={6}
              label="Solicitações pendentes"
              detail="2 novas hoje"
            />
            <Kpi
              value={68}
              unit="%"
              label="Ocupação na semana"
              detail="5 pontos acima da anterior"
            />
            <Kpi value={3} label="Conflitos evitados" detail="neste mês" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Pendentes" value={6} />
            <StatTile label="Grade" value={2} />
            <StatTile label="Avulsas" value={4} />
            <StatTile label="Aprovadas hoje" value={0} />
          </div>
        </Section>

        <Section
          id="campos"
          title="Campos"
          description="Rótulo em cima, dica ou erro embaixo. A validação aparece no próprio campo, e a mensagem diz o que fazer."
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Campo
              rotulo="Disciplina"
              htmlFor="ds-disciplina"
              dica="Como aparece na grade."
            >
              <Input
                id="ds-disciplina"
                defaultValue="Interação Humano-Computador"
              />
            </Campo>
            <Campo
              rotulo="Alunos"
              htmlFor="ds-alunos"
              erro="O Lab 03 comporta 40 alunos."
            >
              <Input id="ds-alunos" defaultValue="44" aria-invalid />
            </Campo>
            <Campo rotulo="Laboratório" htmlFor="ds-lab">
              <Select defaultValue="lab-03">
                <SelectTrigger id="ds-lab">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lab-03">
                    Lab 03 · 40 lugares · projetor
                  </SelectItem>
                  <SelectItem value="lab-04">
                    Lab 04 · 40 lugares · projetor
                  </SelectItem>
                  <SelectItem value="lab-05">Lab 05 · 32 lugares</SelectItem>
                </SelectContent>
              </Select>
            </Campo>
            <div className="lg:col-span-2">
              <label htmlFor="ds-busca" className="sr-only">
                Buscar
              </label>
              <InputComIcone
                id="ds-busca"
                type="search"
                icone={Search}
                placeholder="Buscar laboratório, disciplina ou professor"
              />
            </div>
            <div className="flex flex-col justify-end gap-2 pb-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Checkbox defaultChecked />
                Precisa de projetor
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Checkbox />
                Reservar toda semana
              </label>
            </div>
            <Campo
              rotulo="Justificativa (mínimo de 20 caracteres)"
              htmlFor="ds-justificativa"
              erro="Escreva pelo menos 20 caracteres para negar."
              className="md:col-span-2"
            >
              <Textarea
                id="ds-justificativa"
                placeholder="Explique o motivo ao professor"
                defaultValue="Sem vaga"
                aria-invalid
              />
            </Campo>
            <Campo rotulo="Desabilitado" htmlFor="ds-off">
              <Input
                id="ds-off"
                disabled
                defaultValue="Definido pela coordenação"
              />
            </Campo>
          </div>
        </Section>

        <Section
          id="etapas"
          title="Etapas e etiquetas alternáveis"
          description="Etapas guiam um formulário longo. Etiquetas alternáveis escolhem vários itens; o estado vai em aria-pressed, não só na cor."
        >
          <Group title="Etapas (Nova reserva)">
            <div className="flex flex-col gap-4">
              <Passos
                etapas={["Dados da reserva", "Revisão", "Enviada"]}
                atual={0}
              />
              <Passos
                etapas={["Dados da reserva", "Revisão", "Enviada"]}
                atual={1}
              />
              <Passos
                etapas={["Dados da reserva", "Revisão", "Enviada"]}
                atual={2}
              />
            </div>
          </Group>
          <Group title="Softwares necessários">
            <ul className="flex flex-wrap gap-2">
              {[
                ["VS Code", true],
                ["PostgreSQL", false],
                ["Python", true],
                ["Docker", false],
              ].map(([nome, ativo]) => (
                <li key={String(nome)}>
                  <ChipToggle ativo={ativo as boolean}>
                    {nome as string}
                  </ChipToggle>
                </li>
              ))}
            </ul>
          </Group>
        </Section>

        <Section
          id="tabela"
          title="Tabela"
          description="Primeira coluna com o dado principal e uma segunda linha em small. Status e tipo em badge, uma ação pequena na última coluna. Abaixo de 768px cada linha vira um card empilhado."
        >
          <Tabela aria-label="Exemplo de tabela">
            <TabelaCabecalho>
              <tr>
                <TabelaTitulo>Disciplina</TabelaTitulo>
                <TabelaTitulo>Laboratório</TabelaTitulo>
                <TabelaTitulo>Tipo</TabelaTitulo>
                <TabelaTitulo>Status</TabelaTitulo>
                <TabelaTitulo>
                  <span className="sr-only">Ações</span>
                </TabelaTitulo>
              </tr>
            </TabelaCabecalho>
            <TabelaCorpo>
              {[
                [
                  "Engenharia de Software",
                  "Sistemas de Informação · 38 alunos",
                  "Lab 03",
                  "grade",
                  "aprovada",
                ],
                [
                  "Oficina de Git",
                  "Extensão · 20 alunos",
                  "A definir",
                  "avulsa",
                  "pendente",
                ],
                [
                  "Reposição de Engenharia de Software",
                  "Sistemas de Informação · 38 alunos",
                  "Lab 05",
                  "avulsa",
                  "negada",
                ],
              ].map(([titulo, detalhe, lab, tipo, status]) => (
                <TabelaLinha key={titulo}>
                  <TabelaCelula>
                    <Principal titulo={titulo} detalhe={detalhe} />
                  </TabelaCelula>
                  <TabelaCelula rotulo="Laboratório">{lab}</TabelaCelula>
                  <TabelaCelula rotulo="Tipo">
                    <StatusBadge status={tipo as "grade" | "avulsa"} />
                  </TabelaCelula>
                  <TabelaCelula rotulo="Status">
                    <StatusBadge
                      status={status as "aprovada" | "pendente" | "negada"}
                    />
                  </TabelaCelula>
                  <TabelaCelula className="md:text-right">
                    <Button variant="outline" size="sm">
                      Ver
                    </Button>
                  </TabelaCelula>
                </TabelaLinha>
              ))}
            </TabelaCorpo>
          </Tabela>
        </Section>

        <Section
          id="itens"
          title="Item de solicitação e barra de andamento"
          description="Avatar com as iniciais, disciplina e alunos na primeira linha, professor, tipo e data na segunda. À direita, Aprovar e Negar ou um selo."
        >
          <div className="max-w-2xl">
            <ItemDeSolicitacao
              iniciais="PN"
              titulo="Banco de Dados · 42 alunos"
              detalhe="Prof. Paulo Nogueira · Grade · Segundas, 18h45–20h25"
            >
              <Button size="sm">Aprovar</Button>
              <Button variant="outline" size="sm">
                Negar
              </Button>
            </ItemDeSolicitacao>
            <ItemDeSolicitacao
              iniciais="HC"
              titulo="Governança de TI · 30 alunos"
              detalhe="Profa. Helena Costa · Avulsa · Qui, 19 nov · 18h45–20h25"
            >
              <StatusBadge status="conflito" />
              <Button variant="outline" size="sm">
                Resolver
              </Button>
            </ItemDeSolicitacao>
          </div>
          <div className="flex max-w-md flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Semestre 2026/2</span>
              <span className="text-ink-muted">Semana 15 de 19</span>
            </div>
            <BarraDeProgresso percentual={79} rotulo="Andamento do semestre" />
          </div>
        </Section>

        <Section
          id="alertas"
          title="Alertas"
          description="Título curto com o que aconteceu e uma frase com o que a pessoa pode fazer."
        >
          <div className="grid gap-3 lg:grid-cols-2">
            <Alert variant="danger" role="note">
              <AlertTitle>Conflito em 2 de 4 datas</AlertTitle>
              <AlertDescription>
                O Lab 03 já está reservado em 18 e 25 nov, das 20h35 às 22h15
                (Semana de Tecnologia). Troque de laboratório ou ajuste o
                horário.
              </AlertDescription>
            </Alert>
            <Alert variant="warning" role="note">
              <AlertTitle>Fora do prazo de cancelamento</AlertTitle>
              <AlertDescription>
                Faltam menos de 24 horas para esta reserva. Fale com a
                coordenação para cancelar.
              </AlertDescription>
            </Alert>
            <Alert variant="success" role="note">
              <AlertTitle>Nenhum conflito</AlertTitle>
              <AlertDescription>
                O Lab 07 está livre nas 4 datas, das 20h35 às 22h15.
              </AlertDescription>
            </Alert>
            <Alert variant="info" role="note">
              <AlertTitle>Link enviado</AlertTitle>
              <AlertDescription>
                Mandamos um link para redefinir a senha em
                marina.duarte@unisantos.br.
              </AlertDescription>
            </Alert>
          </div>
        </Section>

        <Section
          id="abas"
          title="Abas e controle segmentado"
          description="Abas filtram o conteúdo de um card. O segmentado troca o modo de uma visão inteira. No máximo quatro opções."
        >
          <Group title="Abas">
            <Tabs defaultValue="todos">
              <TabsList aria-label="Filtrar reservas">
                <TabsTrigger value="todos">Todos os labs</TabsTrigger>
                <TabsTrigger value="curso">Meu curso</TabsTrigger>
                <TabsTrigger value="minhas">Só minhas</TabsTrigger>
              </TabsList>
              <TabsContent
                value="todos"
                className="text-body-sm text-ink-muted"
              >
                Reservas dos 8 laboratórios.
              </TabsContent>
              <TabsContent
                value="curso"
                className="text-body-sm text-ink-muted"
              >
                Só as reservas de Sistemas de Informação.
              </TabsContent>
              <TabsContent
                value="minhas"
                className="text-body-sm text-ink-muted"
              >
                Só as reservas feitas por você.
              </TabsContent>
            </Tabs>
          </Group>
          <Group title="Controle segmentado">
            <SegmentedDemo />
          </Group>
        </Section>

        <Section
          id="labcard"
          title="Card de laboratório"
          description="O card inteiro abre o detalhe do laboratório. O contorno azul marca o laboratório escolhido no formulário."
        >
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <li className="flex">
              <LabCard
                className="flex-1"
                name="Lab 03"
                capacity={40}
                location="2º andar, sala 204"
                hasProjector
                software={[
                  "VS Code",
                  "PostgreSQL",
                  "Node.js",
                  "Python",
                  "Git",
                  "Docker",
                ]}
                availability={{
                  state: "livre",
                  detail: "Livre o resto do dia",
                }}
                href="#labcard"
                selected
                actions={
                  <>
                    <Button variant="outline" size="sm">
                      Ver agenda
                    </Button>
                    <Button size="sm">Solicitar</Button>
                  </>
                }
              />
            </li>
            <li className="flex">
              <LabCard
                className="flex-1"
                name="Lab 05"
                capacity={32}
                location="3º andar, sala 301"
                hasProjector={false}
                software={["Packet Tracer", "Wireshark"]}
                availability={{ state: "livre", detail: "Livre até 20h35" }}
                href="#labcard"
                actions={
                  <>
                    <Button variant="outline" size="sm">
                      Ver agenda
                    </Button>
                    <Button size="sm">Solicitar</Button>
                  </>
                }
              />
            </li>
            <li className="flex">
              <LabCard
                className="flex-1"
                name="Lab 01"
                capacity={48}
                location="1º andar, sala 101"
                hasProjector
                software={["PostgreSQL", "MySQL", "VS Code"]}
                availability={{
                  state: "ocupado",
                  detail:
                    "Estrutura de Dados · Prof. Paulo Nogueira · até 20h25",
                }}
                href="#labcard"
                actions={
                  <>
                    <Button variant="outline" size="sm">
                      Ver agenda
                    </Button>
                    <Button size="sm">Solicitar</Button>
                  </>
                }
              />
            </li>
            <li className="flex">
              <LabCard
                className="flex-1"
                name="Lab 06"
                capacity={30}
                location="3º andar, sala 302"
                hasProjector
                software={["Figma", "Adobe CC"]}
                availability={{
                  state: "manutencao",
                  detail: "Em manutenção até sexta, 13 nov",
                }}
                href="#labcard"
                actions={
                  <>
                    <Button variant="outline" size="sm">
                      Ver agenda
                    </Button>
                    <Button size="sm">Solicitar</Button>
                  </>
                }
              />
            </li>
          </ul>
        </Section>

        <Section
          id="calendario"
          title="Calendário mensal"
          description="Mostra de relance quais dias têm reserva. A semana começa na segunda e fins de semana e feriados ficam sem aula."
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
            <Group title="Seletor de data (formulário)">
              <DatePickerDemo />
            </Group>
            <Group title="Visão de mês do Lab 03">
              <MonthCalendar
                year={2026}
                month={11}
                today={TODAY}
                offDates={HOLIDAYS}
                days={lab03MonthDays()}
                size="large"
                legend={[
                  { swatch: "today", label: "Hoje" },
                  { swatch: "has", label: "Dias com aula" },
                  { swatch: "off", label: "Sem aula" },
                ]}
              />
            </Group>
          </div>
        </Section>

        <Section
          id="grade"
          title="Grade semanal"
          description="Colunas são dias e linhas são os horários de aula. No celular, um dia por vez."
        >
          <WeekGridDemo />
        </Section>
      </main>
    </div>
  );
}
