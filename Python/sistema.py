from dataclasses import dataclass
from typing import Dict, Optional

@dataclass
class Usuario:
    nome: str
    email: str
    senha: str
    idade: int
    tentativas_falhas: int = 0
    bloqueado: bool = False

usuarios: Dict[str, Usuario] = {}

def senha_valida(senha: str) -> bool:
    return len(senha) >= 8 and any(c.isdigit() for c in senha)

def email_valido(email: str) -> bool:
    return "@" in email and "." in email.split("@")[-1]

def cadastrar(nome: str, email: str, senha: str, idade: int) -> str:
    if not nome.strip():
        return "ERRO: nome obrigatório"
    if not email_valido(email):
        return "ERRO: e-mail inválido"
    if email in usuarios:
        return "ERRO: e-mail já cadastrado"
    if idade < 18 or idade > 120:
        return "ERRO: idade fora do intervalo permitido"
    if not senha_valida(senha):
        return "ERRO: senha deve ter ao menos 8 caracteres e 1 número"

    usuarios[email] = Usuario(nome.strip(), email, senha, idade)
    return "OK: cadastro realizado"

def login(email: str, senha: str) -> str:
    usuario: Optional[Usuario] = usuarios.get(email)

    if usuario is None:
        return "ERRO: usuário não encontrado"

    if usuario.bloqueado:
        return "ERRO: conta bloqueada"

    if senha == usuario.senha:
        usuario.tentativas_falhas = 0
        return "OK: login realizado"

    usuario.tentativas_falhas += 1

    if usuario.tentativas_falhas >= 3:
        usuario.bloqueado = True
        return "ERRO: conta bloqueada após 3 tentativas"

    return f"ERRO: senha incorreta ({usuario.tentativas_falhas}/3)"

if __name__ == "__main__":
    print(cadastrar("Ana", "ana@email.com", "senha123", 25))
    print(login("ana@email.com", "errada"))
    print(login("ana@email.com", "errada"))
    print(login("ana@email.com", "errada"))
    print(login("ana@email.com", "senha123"))
