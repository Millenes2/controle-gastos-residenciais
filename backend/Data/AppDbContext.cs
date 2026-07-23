using ControleGastos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Data;

/// <summary>
/// Representa a conexão entre a aplicação e o banco de dados.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    // Representa a tabela de pessoas no banco.
    public DbSet<Pessoa> Pessoas { get; set; }

    // Representa a tabela de transações no banco.
    public DbSet<Transacao> Transacoes { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Quando uma pessoa for excluída,
        // suas transações também serão apagadas.
        modelBuilder.Entity<Transacao>()
            .HasOne(transacao => transacao.Pessoa)
            .WithMany(pessoa => pessoa.Transacoes)
            .HasForeignKey(transacao => transacao.PessoaId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}