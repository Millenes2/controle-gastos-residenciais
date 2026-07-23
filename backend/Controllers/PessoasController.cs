using ControleGastos.Api.Data;
using ControleGastos.Api.DTOs;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Gerencia o cadastro de pessoas.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PessoasController : ControllerBase
{
    private readonly AppDbContext _context;

    public PessoasController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as pessoas cadastradas.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<PessoaRespostaDto>>> Listar()
    {
        var pessoas = await _context.Pessoas
            .AsNoTracking()
            .OrderBy(pessoa => pessoa.Nome)
            .Select(pessoa => new PessoaRespostaDto
            {
                Id = pessoa.Id,
                Nome = pessoa.Nome,
                Idade = pessoa.Idade
            })
            .ToListAsync();

        return Ok(pessoas);
    }

    /// <summary>
    /// Busca uma pessoa pelo identificador.
    /// </summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<PessoaRespostaDto>> BuscarPorId(int id)
    {
        var pessoa = await _context.Pessoas
            .AsNoTracking()
            .Where(pessoa => pessoa.Id == id)
            .Select(pessoa => new PessoaRespostaDto
            {
                Id = pessoa.Id,
                Nome = pessoa.Nome,
                Idade = pessoa.Idade
            })
            .FirstOrDefaultAsync();

        if (pessoa is null)
        {
            return NotFound(new { mensagem = "Pessoa não encontrada." });
        }

        return Ok(pessoa);
    }

    /// <summary>
    /// Cadastra uma nova pessoa.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<PessoaRespostaDto>> Criar(
        PessoaCriacaoDto dados
    )
    {
        var nome = dados.Nome.Trim();

        if (string.IsNullOrWhiteSpace(nome))
        {
            return BadRequest(new { mensagem = "O nome é obrigatório." });
        }

        var pessoa = new Pessoa
        {
            Nome = nome,
            Idade = dados.Idade
        };

        _context.Pessoas.Add(pessoa);
        await _context.SaveChangesAsync();

        var resposta = new PessoaRespostaDto
        {
            Id = pessoa.Id,
            Nome = pessoa.Nome,
            Idade = pessoa.Idade
        };

        return CreatedAtAction(
            nameof(BuscarPorId),
            new { id = pessoa.Id },
            resposta
        );
    }

    /// <summary>
    /// Exclui uma pessoa e todas as transações vinculadas a ela.
    /// </summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var pessoa = await _context.Pessoas.FindAsync(id);

        if (pessoa is null)
        {
            return NotFound(new { mensagem = "Pessoa não encontrada." });
        }

        _context.Pessoas.Remove(pessoa);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}