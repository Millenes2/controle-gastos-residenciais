namespace ControleGastos.Api.DTOs;

/// <summary>
/// Totais individuais e gerais do sistema.
/// </summary>
public class TotaisRespostaDto
{
    public List<TotalPessoaDto> Pessoas { get; set; } = new();

    public decimal TotalReceitasGeral { get; set; }

    public decimal TotalDespesasGeral { get; set; }

    public decimal SaldoGeral { get; set; }
}
