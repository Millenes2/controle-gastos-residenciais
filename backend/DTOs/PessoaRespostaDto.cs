namespace ControleGastos.Api.DTOs;

/// <summary>
/// Dados de uma pessoa devolvidos pela API.
/// </summary>
public class PessoaRespostaDto
{
    public int Id { get; set; }

    public string Nome { get; set; } = string.Empty;

    public int Idade { get; set; }
}
