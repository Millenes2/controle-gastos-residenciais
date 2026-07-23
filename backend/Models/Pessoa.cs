namespace ControleGastos.Api.Models;

/// <summary>
/// Representa uma pessoa cadastrada no sistema.
/// </summary>
public class Pessoa
{
    public int Id { get; set; }

    public string Nome { get; set; } = string.Empty;

    public int Idade { get; set; }

    // Uma pessoa pode possuir várias transações.
    public List<Transacao> Transacoes { get; set; } = new();
}
