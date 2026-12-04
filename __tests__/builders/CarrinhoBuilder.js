import { Carrinho } from '../../src/domain/Carrinho.js';
import { Item } from '../../src/domain/Item.js';
import { UserMother } from './UserMother.js';

/**
 * Data Builder (Setup Flexível)
 *
 * O Carrinho combina um usuário com uma lista variável de itens. Um Object
 * Mother exigiria um método para cada combinação (umCarrinhoPremiumCom2Itens,
 * umCarrinhoVazioDeUsuarioPadrao...), gerando uma explosão de métodos.
 *
 * O Builder parte de valores padrão válidos (usuário padrão + 1 item de
 * R$ 100,00) e oferece uma API fluente para sobrescrever apenas o que é
 * relevante para cada cenário, evitando o Test Smell "Setup Obscuro".
 */
export class CarrinhoBuilder {
    constructor() {
        this.user = UserMother.umUsuarioPadrao();
        this.itens = [new Item('Produto Padrão', 100)];
    }

    comUser(user) {
        this.user = user;
        return this;
    }

    comItens(itens) {
        this.itens = [...itens];
        return this;
    }

    comItem(nome, preco) {
        this.itens.push(new Item(nome, preco));
        return this;
    }

    vazio() {
        this.itens = [];
        return this;
    }

    build() {
        // Copia o array para que builds sucessivos não compartilhem estado.
        return new Carrinho(this.user, [...this.itens]);
    }
}
