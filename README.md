# Cashly – Testes Automatizados com Playwright

**Aluno(a):**

- Mariana Cecília da Silva Melo
- Alexander Emanuel de Souza Matos
- José Elias do Nascimento Neto
- João Victor da Silva
- Joás Fortunato de Lima Silva
- Andressa Maria de Andrade Silva

**Disciplina:** Engenharia de Requisitos, Teste e Qualidade de Software
**Curso:** ADS – 4º período – 2026.2
**Docente:** William Ferreira de Barros

## Sobre o projeto

O **Cashly** é um aplicativo de controle financeiro pessoal. O usuário registra
receitas e despesas, acompanha o saldo, visualiza um dashboard com gráficos de
gastos por categoria e período, define metas e limites de gastos e recebe
relatórios periódicos. O objetivo é facilitar a organização e a tomada de
decisão sobre o próprio dinheiro.

Este repositório contém a **bateria de testes end-to-end** que valida os fluxos
de autenticação e cadastro, que são a porta de entrada para todas as outras
funcionalidades.

## Estratégia de testes

Como o login e o cadastro dão acesso a todos os dados financeiros do usuário,
foram escolhidos cenários de alto risco: o que deve funcionar, o que deve ser
bloqueado e o desempenho da primeira tela.

| #   | Tipo               | Cenário                                   | Risco / requisito protegido                |
| --- | ------------------ | ----------------------------------------- | ------------------------------------------ |
| 1   | Funcional positivo | Login válido entra no sistema             | Usuário cadastrado deve acessar sua conta  |
| 2   | Funcional negativo | Login com senha errada é recusado         | Acesso indevido deve ser bloqueado         |
| 3   | Funcional negativo | Cadastro com senhas diferentes é recusado | Regra: senha e confirmação devem coincidir |
| 4   | Funcional positivo | Cadastro válido redireciona ao login      | Novo usuário deve conseguir criar conta    |
| 5   | Não funcional      | Tela de login carrega em menos de 3 s     | Desempenho percebido na primeira tela      |

## Tecnologias

- Playwright (@playwright/test) com TypeScript
- Padrão Page Object (`pages/`)
- Relatório HTML do Playwright

## Estrutura da pasta

```
10-11/
├── tests/                # arquivos de teste (.spec.ts)
├── pages/                # Page Objects (LoginPages, RegisterPages)
├── evidencias/           # prints e relatórios de execuções
├── backup-completo/      # backup das evidências
├── playwright.config.ts  # configuração do Playwright
├── .env.example          # modelo das variáveis de ambiente
└── package.json
```

## Pré-requisitos

- Node.js 18 ou superior
- Git

## Como executar

```bash
# 1. clonar e entrar na pasta
git clone https://github.com/marianameelo/Atividade-Testes.git
cd Atividade-Testes/Playwright/10-11

# 2. instalar dependências e navegadores
npm install
npx playwright install

# 3. configurar variáveis de ambiente
cp .env.example .env
# edite o .env com a URL e as credenciais de teste

# 4. executar a bateria com o navegador visível e gerar o relatório
npx playwright test --headed --reporter=html

# 5. abrir o relatório
npx playwright show-report
```

Para rodar apenas um teste: `npx playwright test -g "login válido"`

## Variáveis de ambiente

| Variável     | Descrição                          |
| ------------ | ---------------------------------- |
| `BASE_URL`   | Endereço do Cashly                 |
| `USER_EMAIL` | E-mail de um usuário já cadastrado |
| `USER_PASS`  | Senha desse usuário                |

## Observações

- O teste 4 gera um e-mail único a cada execução (`aluno<timestamp>@teste.com`),
  evitando conflito com cadastros anteriores.
- O teste 5 registra o tempo medido no relatório (anotação "tempo") e falha se
  ultrapassar 3000 ms.
- Limitações atuais: não há teste de carga, de múltiplos navegadores nem de
  bloqueio após várias tentativas de login.
