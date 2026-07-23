using System.ComponentModel.DataAnnotations;
using ControleGastos.Api.Models;

namespace ControleGastos.Api.DTOs;

/// <summary>
/// Dados necessários para cadastrar uma transação.
/// </summary>
public class TransacaoCriacaoDto
{
    [Required(ErrorMessage = "A descrição é obrigatória.")]
    [StringLength(
        150,
        MinimumLength = 2,
        ErrorMessage = "A descrição deve possuir entre 2 e 150 caracteres."
    )]
    public string Descricao { get; set; } = string.Empty;

    public decimal Valor { get; set; }

    [EnumDataType(
        typeof(TipoTransacao),
        ErrorMessage = "O tipo da transação é inválido."
    )]
    public TipoTransacao Tipo { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "A pessoa é obrigatória.")]
    public int PessoaId { get; set; }
}
