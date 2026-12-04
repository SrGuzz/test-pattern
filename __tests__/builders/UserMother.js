import { User } from '../../src/domain/User.js';

/**
 * Object Mother (Setup Fixo)
 *
 * Fornece instâncias prontas e nomeadas de User. Usuários são entidades
 * simples, com poucas variações relevantes (PADRAO ou PREMIUM), que quase
 * não mudam entre os testes. Por isso um conjunto pequeno de métodos
 * estáticos com nomes do domínio é suficiente e deixa o teste legível:
 * "UserMother.umUsuarioPremium()" diz o que importa, sem expor detalhes.
 */
export class UserMother {
    static umUsuarioPadrao() {
        return new User(1, 'Usuário Padrão', 'padrao@email.com', 'PADRAO');
    }

    static umUsuarioPremium() {
        return new User(2, 'Usuário Premium', 'premium@email.com', 'PREMIUM');
    }
}
