namespace ControleGastos.Api.Models;

/// <summary>
/// Representa uma receita ou despesa vinculada a uma pessoa.
/// </summary>
public class Transacao
{
    // Identificador único gerado automaticamente pelo banco.
    public int Id { get; set; }

    public string Descricao { get; set; } = string.Empty;

    // Decimal é utilizado porque o valor representa dinheiro.
    public decimal Valor { get; set; }

    public TipoTransacao Tipo { get; set; }

    // Chave estrangeira que identifica o proprietário da transação.
    public int PessoaId { get; set; }

    // Permite acessar os dados completos da pessoa relacionada.
    public Pessoa Pessoa { get; set; } = null!;
}