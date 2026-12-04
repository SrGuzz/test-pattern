import { CheckoutService } from '../src/services/CheckoutService.js';
import { Pedido } from '../src/domain/Pedido.js';
import { Item } from '../src/domain/Item.js';
import { UserMother } from './builders/UserMother.js';
import { CarrinhoBuilder } from './builders/CarrinhoBuilder.js';

const CARTAO = '4111-1111-1111-1111';

describe('CheckoutService', () => {
    // ---------------------------------------------------------------
    // Etapa 4 — Stub (Verificação de Estado)
    // ---------------------------------------------------------------
    describe('quando o pagamento falha', () => {
        let carrinho;
        let gatewayStub;
        let repositoryDummy;
        let emailDummy;
        let checkoutService;

        beforeEach(() => {
            // Arrange
            carrinho = new CarrinhoBuilder().build();

            // Stub: única função é devolver uma resposta pré-definida.
            gatewayStub = { cobrar: jest.fn().mockResolvedValue({ success: false }) };

            // Dummies: só preenchem o construtor; não devem ser usados.
            repositoryDummy = { salvar: jest.fn() };
            emailDummy = { enviarEmail: jest.fn() };

            checkoutService = new CheckoutService(gatewayStub, repositoryDummy, emailDummy);
        });

        it('deve retornar null (verificação de estado)', async () => {
            // Act
            const pedido = await checkoutService.processarPedido(carrinho, CARTAO);

            // Assert
            expect(pedido).toBeNull();
        });

        it('não deve salvar o pedido nem enviar e-mail (verificação de comportamento)', async () => {
            // Act
            await checkoutService.processarPedido(carrinho, CARTAO);

            // Assert
            expect(repositoryDummy.salvar).not.toHaveBeenCalled();
            expect(emailDummy.enviarEmail).not.toHaveBeenCalled();
        });
    });

    // ---------------------------------------------------------------
    // Etapa 5 — Mock (Verificação de Comportamento)
    // ---------------------------------------------------------------
    describe('quando um cliente Premium finaliza a compra', () => {
        it('deve cobrar com 10% de desconto e enviar e-mail de confirmação', async () => {
            // Arrange
            const usuarioPremium = UserMother.umUsuarioPremium();
            const carrinho = new CarrinhoBuilder()
                .comUser(usuarioPremium)
                .comItens([new Item('Fone de Ouvido', 120), new Item('Mouse', 80)]) // R$ 200,00
                .build();

            // Stubs: controlam o fluxo, devolvendo respostas pré-definidas.
            const gatewayStub = { cobrar: jest.fn().mockResolvedValue({ success: true }) };
            const pedidoSalvo = new Pedido(42, carrinho, 180, 'PROCESSADO');
            const repositoryStub = { salvar: jest.fn().mockResolvedValue(pedidoSalvo) };

            // Mock: queremos verificar SE foi chamado e COM QUAIS argumentos.
            const emailMock = { enviarEmail: jest.fn().mockResolvedValue(undefined) };

            const checkoutService = new CheckoutService(gatewayStub, repositoryStub, emailMock);

            // Act
            const pedido = await checkoutService.processarPedido(carrinho, CARTAO);

            // Assert
            expect(gatewayStub.cobrar).toHaveBeenCalledWith(180, CARTAO);
            expect(emailMock.enviarEmail).toHaveBeenCalledTimes(1);
            expect(emailMock.enviarEmail).toHaveBeenCalledWith(
                'premium@email.com',
                'Seu Pedido foi Aprovado!',
                'Pedido 42 no valor de R$180'
            );
            expect(pedido).toBe(pedidoSalvo);
        });
    });

    // ---------------------------------------------------------------
    // Cenários complementares (README do projeto)
    // ---------------------------------------------------------------
    describe('quando um cliente Padrão finaliza a compra', () => {
        it('deve retornar o pedido salvo com o totalFinal sem desconto (verificação de estado)', async () => {
            // Arrange
            const carrinho = new CarrinhoBuilder()
                .comUser(UserMother.umUsuarioPadrao())
                .vazio()
                .comItem('Teclado', 150)
                .comItem('Mousepad', 50) // R$ 200,00
                .build();

            const gatewayStub = { cobrar: jest.fn().mockResolvedValue({ success: true }) };
            // Stub que simula o banco: devolve o pedido recebido, agora com ID.
            const repositoryStub = {
                salvar: jest.fn().mockImplementation(async (pedido) =>
                    new Pedido(7, pedido.carrinho, pedido.totalFinal, pedido.status)
                ),
            };
            const emailStub = { enviarEmail: jest.fn().mockResolvedValue(undefined) };

            const checkoutService = new CheckoutService(gatewayStub, repositoryStub, emailStub);

            // Act
            const pedido = await checkoutService.processarPedido(carrinho, CARTAO);

            // Assert
            expect(pedido.id).toBe(7);
            expect(pedido.totalFinal).toBe(200);
            expect(pedido.status).toBe('PROCESSADO');
            expect(pedido.carrinho).toBe(carrinho);
        });
    });

    describe('quando o envio de e-mail falha', () => {
        it('não deve falhar o checkout e deve retornar o pedido salvo', async () => {
            // Arrange
            const carrinho = new CarrinhoBuilder().build();
            const gatewayStub = { cobrar: jest.fn().mockResolvedValue({ success: true }) };
            const pedidoSalvo = new Pedido(99, carrinho, 100, 'PROCESSADO');
            const repositoryStub = { salvar: jest.fn().mockResolvedValue(pedidoSalvo) };
            const emailStub = { enviarEmail: jest.fn().mockRejectedValue(new Error('SMTP fora do ar')) };
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

            const checkoutService = new CheckoutService(gatewayStub, repositoryStub, emailStub);

            // Act
            const pedido = await checkoutService.processarPedido(carrinho, CARTAO);

            // Assert
            expect(pedido).toBe(pedidoSalvo);
            expect(consoleSpy).toHaveBeenCalledWith('Falha ao enviar e-mail', 'SMTP fora do ar');

            consoleSpy.mockRestore();
        });
    });

    describe('quando o carrinho está vazio', () => {
        it('deve cobrar o valor zero no gateway', async () => {
            // Arrange
            const carrinho = new CarrinhoBuilder().vazio().build();
            const gatewayStub = { cobrar: jest.fn().mockResolvedValue({ success: false }) };
            const checkoutService = new CheckoutService(
                gatewayStub,
                { salvar: jest.fn() },
                { enviarEmail: jest.fn() }
            );

            // Act
            await checkoutService.processarPedido(carrinho, CARTAO);

            // Assert
            expect(gatewayStub.cobrar).toHaveBeenCalledWith(0, CARTAO);
        });
    });
});
