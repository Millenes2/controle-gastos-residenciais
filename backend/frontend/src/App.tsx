import { useEffect, useState, type FormEvent } from "react";
import { api } from "./services/api";
import "./App.css";

interface Pessoa {
  id: number;
  nome: string;
  idade: number;
}

interface Transacao {
  id: number;
  descricao: string;
  valor: number;
  tipo: number;
  pessoaId: number;
  pessoaNome: string;
}

interface TotalPessoa {
  pessoaId: number;
  nome: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

interface Totais {
  pessoas: TotalPessoa[];
  totalReceitasGeral: number;
  totalDespesasGeral: number;
  saldoGeral: number;
}

const formatarDinheiro = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function obterMensagemErro(erro: unknown, mensagemPadrao: string) {
  const resposta = erro as {
    response?: {
      data?: unknown;
    };
  };

  const dados = resposta.response?.data;

  if (typeof dados === "string") {
    return dados;
  }

  if (dados && typeof dados === "object") {
    if ("mensagem" in dados && typeof dados.mensagem === "string") {
      return dados.mensagem;
    }

    if ("title" in dados && typeof dados.title === "string") {
      return dados.title;
    }
  }

  return mensagemPadrao;
}

function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [totais, setTotais] = useState<Totais | null>(null);

  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState(1);
  const [pessoaId, setPessoaId] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const pessoaSelecionada = pessoas.find(
    (pessoa) => pessoa.id === Number(pessoaId),
  );

  async function carregarDados() {
    try {
      setErro("");

      const [respostaPessoas, respostaTransacoes, respostaTotais] =
        await Promise.all([
          api.get<Pessoa[]>("/pessoas"),
          api.get<Transacao[]>("/transacoes"),
          api.get<Totais>("/totais"),
        ]);

      setPessoas(respostaPessoas.data);
      setTransacoes(respostaTransacoes.data);
      setTotais(respostaTotais.data);
    } catch (erro) {
      setErro(
        obterMensagemErro(
          erro,
          "Não foi possível carregar os dados do sistema.",
        ),
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  async function cadastrarPessoa(evento: FormEvent) {
    evento.preventDefault();

    if (!nome.trim()) {
      setErro("Digite o nome da pessoa.");
      return;
    }

    if (idade === "" || Number(idade) < 0) {
      setErro("Digite uma idade válida.");
      return;
    }

    try {
      setSalvando(true);
      setErro("");
      setMensagem("");

      await api.post("/pessoas", {
        nome: nome.trim(),
        idade: Number(idade),
      });

      setNome("");
      setIdade("");
      setMensagem("Pessoa cadastrada com sucesso.");

      await carregarDados();
    } catch (erro) {
      setErro(
        obterMensagemErro(erro, "Não foi possível cadastrar a pessoa."),
      );
    } finally {
      setSalvando(false);
    }
  }

  async function excluirPessoa(pessoa: Pessoa) {
    const confirmar = window.confirm(
      `Deseja excluir ${pessoa.nome}? As transações dessa pessoa também serão apagadas.`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setErro("");
      setMensagem("");

      await api.delete(`/pessoas/${pessoa.id}`);

      setMensagem("Pessoa excluída com sucesso.");

      if (Number(pessoaId) === pessoa.id) {
        setPessoaId("");
      }

      await carregarDados();
    } catch (erro) {
      setErro(obterMensagemErro(erro, "Não foi possível excluir a pessoa."));
    }
  }

  function selecionarPessoa(id: string) {
    setPessoaId(id);

    const pessoa = pessoas.find((item) => item.id === Number(id));

    if (pessoa && pessoa.idade < 18) {
      setTipo(1);
    }
  }

  async function cadastrarTransacao(evento: FormEvent) {
    evento.preventDefault();

    const valorNumerico = Number(valor.replace(",", "."));

    if (!pessoaId) {
      setErro("Selecione uma pessoa.");
      return;
    }

    if (!descricao.trim()) {
      setErro("Digite a descrição da transação.");
      return;
    }

    if (!valorNumerico || valorNumerico <= 0) {
      setErro("Digite um valor maior que zero.");
      return;
    }

    if (pessoaSelecionada && pessoaSelecionada.idade < 18 && tipo === 2) {
      setErro("Menores de 18 anos só podem cadastrar despesas.");
      return;
    }

    try {
      setSalvando(true);
      setErro("");
      setMensagem("");

      await api.post("/transacoes", {
        descricao: descricao.trim(),
        valor: valorNumerico,
        tipo,
        pessoaId: Number(pessoaId),
      });

      setDescricao("");
      setValor("");
      setTipo(1);

      setMensagem("Transação cadastrada com sucesso.");

      await carregarDados();
    } catch (erro) {
      setErro(
        obterMensagemErro(erro, "Não foi possível cadastrar a transação."),
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="pagina">
      <header className="cabecalho">
        <div>
          <h1>Controle de Gastos Residenciais</h1>
          <p>Gerencie pessoas, receitas, despesas e saldos da residência.</p>
        </div>
      </header>

      <main className="conteudo">
        {erro && <div className="aviso erro">{erro}</div>}
        {mensagem && <div className="aviso sucesso">{mensagem}</div>}

        {carregando ? (
          <div className="card">
            <p>Carregando dados...</p>
          </div>
        ) : (
          <>
            <div className="grade-formularios">
              <section className="card">
                <h2>Cadastrar pessoa</h2>

                <form onSubmit={cadastrarPessoa} className="formulario">
                  <label htmlFor="nome">
                    Nome
                    <input
                      id="nome"
                      type="text"
                      value={nome}
                      onChange={(evento) => setNome(evento.target.value)}
                      placeholder="Ex.: Maria"
                    />
                  </label>

                  <label htmlFor="idade">
                    Idade
                    <input
                      id="idade"
                      type="number"
                      min="0"
                      max="130"
                      value={idade}
                      onChange={(evento) => setIdade(evento.target.value)}
                      placeholder="Ex.: 25"
                    />
                  </label>

                  <button type="submit" disabled={salvando}>
                    {salvando ? "Salvando..." : "Cadastrar pessoa"}
                  </button>
                </form>
              </section>

              <section className="card">
                <h2>Cadastrar transação</h2>

                <form onSubmit={cadastrarTransacao} className="formulario">
                  <label htmlFor="pessoa">
                    Pessoa
                    <select
                      id="pessoa"
                      value={pessoaId}
                      onChange={(evento) =>
                        selecionarPessoa(evento.target.value)
                      }
                    >
                      <option value="">Selecione uma pessoa</option>

                      {pessoas.map((pessoa) => (
                        <option key={pessoa.id} value={pessoa.id}>
                          {pessoa.nome} — {pessoa.idade} anos
                        </option>
                      ))}
                    </select>
                  </label>

                  <label htmlFor="descricao">
                    Descrição
                    <input
                      id="descricao"
                      type="text"
                      value={descricao}
                      onChange={(evento) => setDescricao(evento.target.value)}
                      placeholder="Ex.: Conta de energia"
                    />
                  </label>

                  <div className="linha-formulario">
                    <label htmlFor="valor">
                      Valor
                      <input
                        id="valor"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={valor}
                        onChange={(evento) => setValor(evento.target.value)}
                        placeholder="0,00"
                      />
                    </label>

                    <label htmlFor="tipo">
                      Tipo
                      <select
                        id="tipo"
                        value={tipo}
                        onChange={(evento) =>
                          setTipo(Number(evento.target.value))
                        }
                      >
                        <option value={1}>Despesa</option>

                        <option
                          value={2}
                          disabled={
                            pessoaSelecionada !== undefined &&
                            pessoaSelecionada.idade < 18
                          }
                        >
                          Receita
                        </option>
                      </select>
                    </label>
                  </div>

                  {pessoaSelecionada && pessoaSelecionada.idade < 18 && (
                    <small>
                      Menores de 18 anos só podem cadastrar despesas.
                    </small>
                  )}

                  <button
                    type="submit"
                    disabled={salvando || pessoas.length === 0}
                  >
                    {salvando ? "Salvando..." : "Cadastrar transação"}
                  </button>
                </form>
              </section>
            </div>

            <section className="card">
              <h2>Resumo geral</h2>

              <div className="grade-totais">
                <div className="total receita">
                  <span>Receitas</span>
                  <strong>
                    {formatarDinheiro.format(
                      totais?.totalReceitasGeral ?? 0,
                    )}
                  </strong>
                </div>

                <div className="total despesa">
                  <span>Despesas</span>
                  <strong>
                    {formatarDinheiro.format(
                      totais?.totalDespesasGeral ?? 0,
                    )}
                  </strong>
                </div>

                <div className="total saldo">
                  <span>Saldo geral</span>
                  <strong>
                    {formatarDinheiro.format(totais?.saldoGeral ?? 0)}
                  </strong>
                </div>
              </div>
            </section>

            <section className="card">
              <h2>Pessoas cadastradas</h2>

              {pessoas.length === 0 ? (
                <p>Nenhuma pessoa cadastrada.</p>
              ) : (
                <div className="tabela-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Nome</th>
                        <th>Idade</th>
                        <th>Ação</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pessoas.map((pessoa) => (
                        <tr key={pessoa.id}>
                          <td>{pessoa.nome}</td>
                          <td>{pessoa.idade} anos</td>
                          <td>
                            <button
                              className="botao-excluir"
                              type="button"
                              onClick={() => excluirPessoa(pessoa)}
                            >
                              Excluir
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card">
              <h2>Transações</h2>

              {transacoes.length === 0 ? (
                <p>Nenhuma transação cadastrada.</p>
              ) : (
                <div className="tabela-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Pessoa</th>
                        <th>Descrição</th>
                        <th>Tipo</th>
                        <th>Valor</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transacoes.map((transacao) => (
                        <tr key={transacao.id}>
                          <td>{transacao.pessoaNome}</td>
                          <td>{transacao.descricao}</td>
                          <td>
                            <span
                              className={
                                transacao.tipo === 1
                                  ? "etiqueta despesa"
                                  : "etiqueta receita"
                              }
                            >
                              {transacao.tipo === 1 ? "Despesa" : "Receita"}
                            </span>
                          </td>
                          <td>{formatarDinheiro.format(transacao.valor)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card">
              <h2>Totais por pessoa</h2>

              {!totais || totais.pessoas.length === 0 ? (
                <p>Nenhum total disponível.</p>
              ) : (
                <div className="tabela-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Pessoa</th>
                        <th>Receitas</th>
                        <th>Despesas</th>
                        <th>Saldo</th>
                      </tr>
                    </thead>

                    <tbody>
                      {totais.pessoas.map((total) => (
                        <tr key={total.pessoaId}>
                          <td>{total.nome}</td>
                          <td>
                            {formatarDinheiro.format(total.totalReceitas)}
                          </td>
                          <td>
                            {formatarDinheiro.format(total.totalDespesas)}
                          </td>
                          <td
                            className={
                              total.saldo < 0 ? "valor-negativo" : "valor-positivo"
                            }
                          >
                            {formatarDinheiro.format(total.saldo)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;