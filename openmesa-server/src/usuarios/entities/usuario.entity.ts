export type PerfilUsuario = 'caixa' | 'fiscal' | 'empresa' | 'admin';

export class Usuario {
  usuario: string;
  nome: string;
  senhaHash: string;
  perfil: PerfilUsuario;
  restauranteId: string | null;
  ativo: boolean;
}
