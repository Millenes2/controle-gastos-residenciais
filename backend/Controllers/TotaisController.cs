using ControleGastos.Api.Data;
using ControleGastos.Api.DTOs;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Realiza a consulta dos totais financeiros.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TotaisController : ControllerBase
{
    private readonly AppDbContext _context;

    public TotaisController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Retorna receitas, despesas e saldo de cada pessoa,
    /// além dos totais gerais do sistema.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<TotaisRespostaDto>> Consultar()
    {
        var pessoas = await _context.Pessoas
            .AsNoTracking()
            .Include(pessoa => pessoa.Transacoes)
            .OrderBy(pessoa => pessoa.Nome)
            .ToListAsync();

        var totaisPorPessoa = pessoas
            .Select(pessoa =>
            {
                var receitas = pessoa.Transacoes
                    .Where(transacao =>
                        transacao.Tipo == TipoTransacao.Receita)
                    .Sum(transacao => transacao.Valor);

                var despesas = pessoa.Transacoes
                    .Where(transacao =>
                        transacao.Tipo == TipoTransacao.Despesa)
                    .Sum(transacao => transacao.Valor);

                return new TotalPessoaDto
                {
                    PessoaId = pessoa.Id,
                    Nome = pessoa.Nome,
                    TotalReceitas = receitas,
                    TotalDespesas = despesas,
                    Saldo = receitas - despesas
                };
            })
            .ToList();

        var totalReceitasGeral = totaisPorPessoa
            .Sum(pessoa => pessoa.TotalReceitas);

        var totalDespesasGeral = totaisPorPessoa
            .Sum(pessoa => pessoa.TotalDespesas);

        var resposta = new TotaisRespostaDto
        {
            Pessoas = totaisPorPessoa,
            TotalReceitasGeral = totalReceitasGeral,
            TotalDespesasGeral = totalDespesasGeral,
            SaldoGeral = totalReceitasGeral - totalDespesasGeral
        };

        return Ok(resposta);
    }
}
