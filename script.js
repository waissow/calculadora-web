// Calculadora web — JavaScript puro, sem eval.
//
// A expressão é avaliada por um parser descendente recursivo (o mesmo
// desenho das versões em Python e C++): tokeniza, respeita precedência,
// parênteses, porcentagem e unário. Nada de eval/Function.

"use strict";

// ---------------------------------------------------------------------------
// Avaliador de expressões
// ---------------------------------------------------------------------------

function tokenizar(texto) {
  const tokens = [];
  let i = 0;
  while (i < texto.length) {
    const c = texto[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i, ponto = false;
      while (j < texto.length && /[0-9.]/.test(texto[j])) {
        if (texto[j] === ".") {
          if (ponto) break;
          ponto = true;
        }
        j++;
      }
      tokens.push({ tipo: "num", valor: texto.slice(i, j) });
      i = j;
      continue;
    }
    if ("+-*/%()".includes(c)) {
      tokens.push({ tipo: "op", valor: c });
      i++;
      continue;
    }
    throw new Error("Caractere inválido: " + c);
  }
  return tokens;
}

function calcular(texto) {
  const tokens = tokenizar(texto);
  let pos = 0;
  const atual = () => tokens[pos] || null;
  const seguinte = () => tokens[pos + 1] || null;

  function aceitar(valor) {
    const tok = atual();
    if (tok && tok.tipo === "op" && tok.valor === valor) { pos++; return true; }
    return false;
  }

  function expressao() {
    let valor = termo();
    while (true) {
      if (aceitar("+")) valor += termo();
      else if (aceitar("-")) valor -= termo();
      else return valor;
    }
  }

  function termo() {
    let valor = fator();
    while (true) {
      if (aceitar("*")) {
        valor *= fator();
      } else if (aceitar("/")) {
        const divisor = fator();
        if (divisor === 0) throw new Error("Divisão por zero");
        valor /= divisor;
      } else if (aceitar("%")) {
        const divisor = fator();
        if (divisor === 0) throw new Error("Divisão por zero");
        valor %= divisor;
      } else {
        return valor;
      }
    }
  }

  function fator() {
    if (aceitar("-")) return -fator();
    if (aceitar("+")) return fator();
    return posfixo();
  }

  function posfixo() {
    let valor = primario();
    while (true) {
      const tok = atual();
      if (!tok || tok.valor !== "%") break;
      // "10 % 3" é módulo; "10%" sozinho é porcentagem.
      const prox = seguinte();
      if (prox && (prox.tipo === "num" || prox.valor === "(")) break;
      pos++;
      valor /= 100;
    }
    return valor;
  }

  function primario() {
    const tok = atual();
    if (!tok) throw new Error("Expressão incompleta");
    if (tok.tipo === "num") { pos++; return parseFloat(tok.valor); }
    if (tok.valor === "(") {
      pos++;
      const valor = expressao();
      if (!aceitar(")")) throw new Error("Falta fechar parêntese");
      return valor;
    }
    throw new Error("Token inesperado: " + tok.valor);
  }

  if (!tokens.length) throw new Error("Expressão vazia");
  const resultado = expressao();
  if (atual()) throw new Error("Sobra na expressão: " + atual().valor);
  return resultado;
}

function formatar(valor) {
  if (Number.isInteger(valor) && Math.abs(valor) < 1e15) return String(valor);
  return String(parseFloat(valor.toPrecision(10))).replace(".", ",");
}

// ---------------------------------------------------------------------------
// Interface
// ---------------------------------------------------------------------------

const elExpressao = document.getElementById("expressao");
const elResultado = document.getElementById("resultado");
const elLista = document.getElementById("lista-historico");
const elVazio = document.getElementById("historico-vazio");

let entrada = "";        // o que a pessoa está digitando
let acabouDeCalcular = false;

// Histórico fica no navegador da pessoa (localStorage), nada sai daqui.
let historico = [];
try { historico = JSON.parse(localStorage.getItem("historico") || "[]"); }
catch { historico = []; }

function mostrar() {
  elResultado.classList.remove("erro");
  elResultado.textContent = entrada ? entrada.replace(/\./g, ",").replace(/\*/g, "×").replace(/\//g, "÷") : "0";
}

function desenharHistorico() {
  elLista.innerHTML = "";
  elVazio.style.display = historico.length ? "none" : "block";
  for (const item of historico) {
    const li = document.createElement("li");
    li.title = "Clique para reutilizar o resultado";
    const conta = document.createElement("div");
    conta.className = "conta";
    conta.textContent = item.conta;
    const valor = document.createElement("div");
    valor.className = "valor";
    valor.textContent = item.valor;
    li.append(conta, valor);
    li.addEventListener("click", () => {
      entrada = String(item.bruto);
      acabouDeCalcular = false;
      elExpressao.textContent = "";
      mostrar();
    });
    elLista.appendChild(li);
  }
}

function inserir(texto) {
  // Depois de um "=", digitar número começa conta nova;
  // digitar operador continua a partir do resultado.
  if (acabouDeCalcular && /[0-9.(]/.test(texto)) entrada = "";
  acabouDeCalcular = false;
  entrada += texto;
  mostrar();
}

function igual() {
  if (!entrada) return;
  try {
    const bruto = calcular(entrada);
    const conta = entrada.replace(/\./g, ",").replace(/\*/g, "×").replace(/\//g, "÷");
    elExpressao.textContent = conta + " =";
    entrada = String(bruto);
    acabouDeCalcular = true;
    mostrar();
    historico.unshift({ conta, valor: formatar(bruto), bruto });
    historico = historico.slice(0, 50);
    localStorage.setItem("historico", JSON.stringify(historico));
    desenharHistorico();
  } catch (erro) {
    elResultado.textContent = erro.message;
    elResultado.classList.add("erro");
  }
}

document.querySelectorAll("[data-inserir]").forEach((botao) => {
  botao.addEventListener("click", () => inserir(botao.dataset.inserir));
});
document.querySelectorAll("[data-acao]").forEach((botao) => {
  botao.addEventListener("click", () => {
    const acao = botao.dataset.acao;
    if (acao === "limpar") { entrada = ""; elExpressao.textContent = ""; mostrar(); }
    if (acao === "apagar") { entrada = entrada.slice(0, -1); acabouDeCalcular = false; mostrar(); }
    if (acao === "igual") igual();
  });
});

document.getElementById("limpar-historico").addEventListener("click", () => {
  historico = [];
  localStorage.removeItem("historico");
  desenharHistorico();
});

// Teclado físico também funciona.
document.addEventListener("keydown", (evento) => {
  const tecla = evento.key;
  if (/^[0-9+\-*/%()]$/.test(tecla)) inserir(tecla);
  else if (tecla === "." || tecla === ",") inserir(".");
  else if (tecla === "Enter" || tecla === "=") { evento.preventDefault(); igual(); }
  else if (tecla === "Backspace") { entrada = entrada.slice(0, -1); acabouDeCalcular = false; mostrar(); }
  else if (tecla === "Escape") { entrada = ""; elExpressao.textContent = ""; mostrar(); }
});

// Tema claro/escuro lembrado entre visitas.
const temaSalvo = localStorage.getItem("tema");
if (temaSalvo === "escuro") document.body.classList.add("escuro");
document.getElementById("tema").addEventListener("click", () => {
  const escuro = document.body.classList.toggle("escuro");
  localStorage.setItem("tema", escuro ? "escuro" : "claro");
});

mostrar();
desenharHistorico();
