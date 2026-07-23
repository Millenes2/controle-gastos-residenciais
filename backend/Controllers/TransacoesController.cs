using ControleGastos.Api.Data;
using ControleGastos.Api.DTOs;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Gerencia o cadastro e a listagem de transações.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TransacoesController : ControllerBase
{
    private readonly AppDbContext _context;

    public TransacoesController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as transações cadastradas.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<TransacaoRespostaDto>>> Listar()
    {
        var transacoes = await _context.Transacoes
            .AsNoTracking()
            .OrderByDescending(transacao => transacao.Id)
            .Select(transacao => new TransacaoRespostaDto
            {
                Id = transacao.Id,
                Descricao = transacao.Descricao,
                Valor = transacao.Valor,
                Tipo = transacao.Tipo,
                PessoaId = transacao.PessoaId,
                PessoaNome = transacao.Pessoa.Nome
            })
            .ToListAsync();

        return Ok(transacoes);
    }

    /// <summary>
    /// Cadastra uma receita ou despesa para uma pessoa.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<TransacaoRespostaDto>> Criar(
        TransacaoCriacaoDto dados
    )
    {
        var pessoa = await _context.Pessoas.FindAsync(dados.PessoaId);

        if (pessoa is null)
        {
            return NotFound(new
            {
                mensagem = "A pessoa informada não foi encontrada."
            });
        }

        // Menores de 18 anos só podem possuir despesas.
        if (pessoa.Idade < 18 && dados.Tipo == TipoTransacao.Receita)
        {
            return BadRequest(new
            {
                mensagem = "Pessoas menores de 18 anos só podem cadastrar despesas."
            });
        }

        // Impede o cadastro de valores iguais ou menores que zero.
        if (dados.Valor <= 0)
        {
            return BadRequest(new
            {
                mensagem = "O valor deve ser maior que zero."
            });
        }

        var descricao = dados.Descricao.Trim();

        if (string.IsNullOrWhiteSpace(descricao))
        {
            return BadRequest(new
            {
                mensagem = "A descrição é obrigatória."
            });
        }

        var transacao = new Transacao
        {
            Descricao = descricao,
            Valor = dados.Valor,
            Tipo = dados.Tipo,
            PessoaId = pessoa.Id
        };

        _context.Transacoes.Add(transacao);
        await _context.SaveChangesAsync();

        var resposta = new TransacaoRespostaDto
        {
            Id = transacao.Id,
            Descricao = transacao.Descricao,
            Valor = transacao.Valor,
            Tipo = transacao.Tipo,
            PessoaId = pessoa.Id,
            PessoaNome = pessoa.Nome
        };

        return StatusCode(StatusCodes.Status201Created, resposta);
    }
}

