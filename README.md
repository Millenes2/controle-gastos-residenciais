# Controle de Gastos Residenciais

Sistema desenvolvido para gerenciamento de pessoas e transações financeiras de uma residência.

## Funcionalidades

- Cadastro de pessoas com nome e idade.
- Exclusão de pessoas.
- Cadastro de receitas e despesas.
- Listagem das transações cadastradas.
- Cálculo de receitas, despesas e saldo por pessoa.
- Cálculo dos totais gerais da residência.
- Pessoas menores de 18 anos podem cadastrar apenas despesas.
- Ao excluir uma pessoa, suas transações também são removidas.

## Tecnologias utilizadas

### Back-end

- ASP.NET Core 10
- C#
- Entity Framework Core
- SQLite

### Front-end

- React
- TypeScript
- Vite
- Axios
- CSS

## Como executar o projeto

### Requisitos

- .NET SDK 10
- Node.js 20 ou superior
- npm

### Back-end

Na pasta principal do projeto, execute:

```bash
dotnet restore
dotnet run