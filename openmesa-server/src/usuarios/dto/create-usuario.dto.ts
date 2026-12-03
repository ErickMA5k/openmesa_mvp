import type { PerfilUsuario } from '../entities/usuario.entity.js';

export class CreateUsuarioDto {
  usuario: string;
  nome: string;
  senha: string;
  perfil: PerfilUsuario;
  restauranteId?: string | null;
}
