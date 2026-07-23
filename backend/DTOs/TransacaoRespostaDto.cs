using ControleGastos.Api.Models;

namespace ControleGastos.Api.DTOs;

/// <summary>
/// Dados de uma transação devolvidos pela API.
/// </summary>
public class TransacaoRespostaDto
{
    public int Id { get; set; }

    public string Descricao { get; set; } = string.Empty;

    public decimal Valor { get; set; }

    public TipoTransacao Tipo { get; set; }

    public int PessoaId { get; set; }

    public string PessoaNome { get; set; } = string.Empty;
}
