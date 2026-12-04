# Trabalho Prático: Implementando Padrões de Teste (Test Patterns)

Este repositório contem os elementos necessários para execução do projeto de Test Patterns

## Solução implementada

| Arquivo | Padrão | Papel |
|---|---|---|
| `__tests__/builders/UserMother.js` | Object Mother | `umUsuarioPadrao()` e `umUsuarioPremium()`: usuários fixos e nomeados. |
| `__tests__/builders/CarrinhoBuilder.js` | Data Builder | Padrão: usuário padrão + 1 item de R$ 100. API fluente: `.comUser()`, `.comItens([...])`, `.comItem(nome, preco)`, `.vazio()`, `.build()`. |
| `__tests__/CheckoutService.test.js` | Stubs, Mocks e Dummies | Suíte do SUT no formato Arrange / Act / Assert. |

Cenários cobertos (6 testes, 100% de cobertura do `CheckoutService`):

- **Quando o pagamento falha**: Stub do gateway com `{ success: false }` e Dummies para o repository e o e-mail. Verifica o estado (`null`) e, em um teste separado, que repository e e-mail não foram chamados.
- **Quando um cliente Premium finaliza a compra**: Stubs para o gateway e o repository, Mock para o `EmailService`. Verifica a cobrança de R$ 180 (10% de desconto sobre R$ 200) e o e-mail enviado uma vez, com destinatário, assunto e corpo corretos.
- **Quando um cliente Padrão finaliza a compra**: verifica o pedido salvo com `totalFinal` de R$ 200, sem desconto.
- **Quando o envio de e-mail falha**: o checkout não falha e devolve o pedido.
- **Quando o carrinho está vazio**: o gateway é chamado com valor 0.

Ajustes de configuração: `babel.config.cjs`, para o `babel-jest` transpilar os módulos ES, e `testPathIgnorePatterns` no `package.json`, para o Jest não tratar `__tests__/builders/` como suíte de testes.

```bash
npm install
npm test
```

## Sua Tarefa

Seu objetivo é criar a suíte de testes para o `src/services/CheckoutService.js`.

1.  **Crie seu arquivo de teste:** `__tests__/CheckoutService.test.js`.
2.  **Crie os Builders:** Crie a pasta `__tests__/builders/` e implemente:
    - `UserMother.js` (Object Mother)
    - `CarrinhoBuilder.js` (Data Builder)
3.  **Implemente os Testes:** No seu arquivo de teste, cubra os principais cenários do `CheckoutService`, aplicando os padrões de Test Doubles corretos.

### Cenários Principais a Cobrir:

- **Verificação de Estado (Stub):**
  - Deve retornar `null` se o `GatewayPagamento` recusar a cobrança.
  - Deve retornar o pedido salvo com o `totalFinal` correto para um cliente padrão.
- **Verificação de Comportamento (Mock):**
  - Deve aplicar 10% de desconto ao chamar o `GatewayPagamento` se o usuário for "PREMIUM".
  - Deve chamar o `EmailService.enviarEmail` com os dados corretos após um pagamento bem-sucedido.
  - Não deve chamar o `EmailService` nem o `PedidoRepository` se o pagamento falhar.

## 5. Como Começar

1.  **Fork e Clone:** Faça um fork deste repositório e clone-o para sua máquina.
2.  **Instale as Dependências:**
    ```bash
    npm install
    ```
3.  **Execute os Testes (Modo Watch):**
    ```bash
    npm test -- --watch
    ```
    (Comece a criar seus arquivos em `__tests__/` e o Jest irá executá-los automaticamente.)
