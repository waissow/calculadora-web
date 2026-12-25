# Calculadora Web

![Calculadora Web — HTML, CSS e JavaScript](imagens/capa.jpg)

Calculadora no navegador feita com HTML, CSS e JavaScript puro — sem framework, sem build, sem `eval`. Abriu o `index.html`, funcionou.

É a terceira versão da mesma ideia (tem em [Python](https://github.com/waissow/calculadora-python) e em [C++](https://github.com/waissow/calculadora-cpp)): o parser é o mesmo desenho, o que muda é a roupa. Aqui eu caprichei no visual porque é a que dá pra mostrar pra qualquer pessoa.

## Como usar

Baixa o repositório e abre o `index.html` no navegador. Só isso. Também dá pra publicar no GitHub Pages direto, porque é site estático.

## O que tem

- Conta com precedência de verdade: `2 + 3 × 4` = 14, parênteses, porcentagem e módulo
- Teclado físico funciona (números, operadores, Enter, Backspace, Esc)
- Histórico das contas, salvo no seu navegador — clicar numa conta antiga reaproveita o resultado
- Tema claro/escuro que lembra sua escolha
- Responsiva: no celular o histórico desce pra baixo da calculadora
- Depois do `=`, digitar número começa conta nova e digitar operador continua do resultado, igual calculadora de verdade

## Por dentro

Três arquivos e acabou:

| Arquivo | O que faz |
|---|---|
| `index.html` | estrutura e botões |
| `style.css` | visual, tema claro/escuro com variáveis CSS |
| `script.js` | parser da expressão + interface + histórico |

O avaliador é um parser descendente recursivo escrito à mão. Nada de `eval` nem `Function` — expressão de usuário não vira código, nunca.

Histórico e tema ficam no `localStorage` do seu navegador. Nenhum dado sai da sua máquina.

## Licença

MIT — pode usar, estudar e adaptar.

---

[Walysson Lima](https://github.com/waissow) · Fortaleza/CE · Engenharia de IA & Química
