# Manual da Escola — Promover Fundamental II (BNCC)

> Guia prático e enxuto para **Coordenação**, **Professores** e **Super Admin Promover**.  
> Versão: `v1.0.3` (`?v=0.5.3`) · Custo fixo: **R$ 0** (Cloudflare Pages Free + Supabase Free).

---

## 1. Endereços da Plataforma e Instalação no Celular (PWA)

Substitua `<URL>` pelo endereço oficial da Cloudflare Pages (ex.: `https://promover-fund2.pages.dev`).

| Público | Endereço | Login |
|---|---|---|
| **Aluno** (6º ao 9º ano) | `<URL>/` | **2 campos** em instância dedicada (`ESCOLA_FIXA=true`): Usuário/Matrícula + Senha (**sem e-mail**) *(modo legado multi-escola usa `?escola=<slug>` + código)* |
| **Professor** | `<URL>/professor.html` | E-mail + Senha |
| **Coordenação** | `<URL>/escola.html` | E-mail + Senha |
| **Super Admin Promover** | `<URL>/admin.html` | E-mail + Senha |

> **Instância dedicada (`ESCOLA_FIXA=true`):** ao abrir `<URL>/`, a identidade da escola já é carregada automaticamente e o aluno digita apenas **Usuário e Senha (2 campos)**.

### Como instalar como aplicativo no celular
- **Android (Chrome):** abra o endereço desejado → menu `⋮` → **Instalar aplicativo** (ou **Adicionar à tela inicial**).
- **iPhone/iPad (Safari):** abra o endereço desejado → botão **Compartilhar** → **Adicionar à Tela de Início**.
- O ícone do **Aluno** e o ícone do **Painel Docente** (com selo `✓`) são independentes e funcionam também offline para consulta do conteúdo já visitado.

---

## 2. Guia da Coordenação (`escola.html`)

### 2.1 Identidade Visual (White-Label)
1. Acesse a aba **White-Label**.
2. Preencha nome da escola, cores e WhatsApp da secretaria. Para a logo, clique em **Enviar logo (PNG/JPG/WebP)** (compressão automática WebP ≤ 150 KB em `escola-assets`) ou cole uma URL HTTPS.
3. Confira o **indicador de contraste WCAG** no preview ao vivo antes de salvar (garante boa leitura em celulares sob sol/sala clara).
4. O selo **"Powered by Promover"** permanece ativo por padrão (`exibir_promover = true`) e pode ser alterado apenas pelo `super_admin`.

### 2.2 Turmas e Professores
1. Na aba **Turmas**, crie as turmas do ano letivo (`6º A`, `7º B`, `8º A`, `9º C`…), informando série (`6` a `9`) e nome. Para encerrar um ano sem apagar histórico, use **Arquivar**.
2. Na aba **Professores**, cadastre os docentes com **e-mail real** e vincule cada professor às respectivas turmas e áreas BNCC (`por`, `mat`, `cie`, `his`, `geo`, `ing` ou `todas`).

### 2.3 Cadastro de Alunos em Lote via CSV (LGPD — Sem E-mail)
> **Regra obrigatória LGPD (menores de 11–14 anos):** nunca preencha e-mail pessoal, CPF, endereço ou WhatsApp do aluno.

1. Na aba **Alunos**, selecione a turma desejada.
2. Envie ou cole um CSV simples com `nome;usuario` (ou uma linha por aluno com apenas o nome para gerar o usuário automaticamente), por exemplo:
   ```csv
   nome;usuario
   Ana Clara Souza;ana.souza7a
   Pedro Henrique Lima;2027042
   ```
3. O sistema cria as contas automaticamente com senhas iniciais curtas e exibe os **Cartões de Acesso com QR Code**.
4. **Imprima ou recorte os Cartões QR:** ao escanear com a câmera do celular, o aluno cai direto na tela de login (`index.html` limpo em `ESCOLA_FIXA=true`, sem linha redundante de código da escola). Para alunos já cadastrados, use o botão **QR** no card ou **Cartões QR da turma**.
5. **Troca de senha pessoal:** coordenadores, professores e alunos podem clicar em **Senha / Alterar minha senha** a qualquer momento (um aviso aparece automaticamente quando o login foi feito com senha temporária).
6. **Perfis arquivados:** ficam ocultos por padrão em `escola.html`; use **Mostrar arquivados** se precisar consultar.

### 2.4 Boas Práticas em Laboratório / Computador Compartilhado
- O sistema isola os dados locais por `<escola_slug>:<user_id>`.
- Oriente os alunos a clicar em **Sair** ao final da aula.
- Se um aluno sentar no lugar de outro, basta tocar em **"Trocar aluno"** na tela de boas-vindas.

---

## 3. Guia do Professor (`professor.html`)

### 3.1 Tarefas da Semana (por Bimestre Fixo)
- Cada ano tem **4 bimestres fixos** (`1`, `2`, `3`, `4` — padrão Ceará).
- Na aba **Tarefas**, escolha a turma, o bimestre e o assunto BNCC, defina um prazo opcional e publique.
- Usar tarefas **não duplica** o conteúdo no banco: o aluno apenas vê a atividade destacada na aba **Tarefas**.

### 3.2 Mapa de Calor BNCC e Alertas
- Na aba **Alertas**, acompanhe alunos na faixa **Abaixo do esperado** (`< 33%`).
- Na aba **Mapa de Calor**, visualize o % de domínio da turma por habilidade oficial BNCC (em **cards verticais** no celular e **tabela** no computador):
  - Vermelho (`< 33%`): **Abaixo do esperado** — retomar base/pré-requisito em sala.
  - Amarelo (`33%–59%`): **Em desenvolvimento** — revisar dicas e erros mais comuns.
  - Azul (`60%–86%`): **Adequado** — bom domínio, avançar.
  - Verde (`>= 87%`): **Avançado** — assunto dominado.

### 3.3 Reset de Senha e Resumo para Pais (WhatsApp)
- Na aba **Alunos**, clique em **Resetar senha** para gerar uma nova senha temporária em 1 clique (sem depender de e-mail).
- Use **Copiar resumo para pais** para gerar uma mensagem curta e acolhedora para o WhatsApp — **sem códigos técnicos BNCC** (`EF07MAxx`) e **sem expor notas de outros colegas**.

---

## 4. Editor Delta ("Personalizar para minha escola")

A base oficial BNCC é servida pela Cloudflare Pages Free (rápida e sem gastar cota do banco). Quando você personaliza um assunto pelo painel do professor (`#/editar/<assunto_id>`), o sistema salva **apenas a diferença (delta)** para a sua escola:

- **Editar teoria:** altere título, texto ou caixa *"Guarde"*. Blocos editados ganham o selo *"Personalizado pela escola"*.
- **Frações verticais:** digite `[[frac:3|4]]` para exibir $\frac{3}{4}$ nítido em teoria, dicas, enunciados, alternativas e comentários (no resumo WhatsApp vira `3/4` automaticamente).
- **Subir imagens:** o navegador comprime automaticamente a imagem para **WebP (`<= 150 KB`, largura máx. `1200 px`)** antes de enviar ao Storage da escola.
- **Editar / ocultar / adicionar questões:**
  - Questões oficiais `q01`..`q15` nunca são apagadas; você pode editá-las ou ocultá-las.
  - Novas questões próprias recebem IDs `c01`, `c02`… (sempre 4 alternativas fixas `A–D`).
- **Restaurar original Promover:** desfaz o delta da escola para aquele assunto e volta instantaneamente ao conteúdo oficial.

> **Escopo:** a personalização vale para **toda a escola** (`escola_id + assunto_id`), mantendo o consumo de banco muito baixo.

---

## 5. Rotina Operacional Promover (`admin.html` · Custo Fixo R$ 0)

### 5.1 Onboarding de Nova Escola Parceira Isolada
Para criar uma nova instância física dedicada (Supabase da própria escola + novo projeto Cloudflare Pages apontando para o **mesmo repositório `promover-fund2`**, com `ESCOLA_FIXA=true` e login de 2 campos), siga o guia completo em [`docs/PROVISIONAR_ESCOLA.md`](./PROVISIONAR_ESCOLA.md).

### 5.2 Backup Semanal `.json` (Obrigatório)
O plano **Supabase Free não faz backup automático**.
- **Toda sexta-feira**, o `super_admin` deve abrir `admin.html` e clicar em **Baixar Backup Global `.json`**.
- Guarde o arquivo fora do computador único (ex.: Google Drive privado da Promover com data no nome: `backup-fund2-AAAA-MM-DD.json`).

### 5.3 Lembrete de Pausa de 7 Dias do Supabase Free
- Projetos no plano **Supabase Free** são **pausados automaticamente após 7 dias sem uso**.
- **Como prevenir:** o repositório conta com um **ping automático via GitHub Actions** (`.github/workflows/keepalive-supabase.yml`) que chama o endpoint público de branding a cada **4 dias**, mantendo o projeto ativo mesmo nas férias. Ainda assim, vale abrir `admin.html` ao menos 1 vez por semana para o backup.
- **Restauração de backup:** em caso de desastre, valide o arquivo com `node scripts/restaurar-backup.js backup.json` (modo simulação `--dry-run`) e siga as instruções do script para `--aplicar`.
- **Se pausar:** acesse o dashboard do Supabase → selecione o projeto `promover-fund2` → clique em **Restore project** (nenhum dado é perdido se restaurado dentro do prazo do Supabase).

---

## 6. Avisos de Segurança Conhecidos
- **Repositório GitHub:** deve permanecer **privado (`PRIVATE`)**.
- **Segredos:** `js/config-cloud.js` contém apenas a URL e a chave `publishable` pública; a `service_role` vive exclusivamente nas Edge Functions do Supabase.
- **Proteção de senhas vazadas (HaveIBeenPwned):** o aviso `auth_leaked_password_protection` do Supabase Advisors refere-se a um recurso exclusivo do plano Pro; no plano Free (custo R$ 0), mantenha senhas fortes para staff (`super_admin`, `coordenador`, `professor`) e reset rápido de senha para alunos.
