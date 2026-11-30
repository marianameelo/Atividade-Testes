import pytest
from sistema import usuarios, senha_valida, email_valido, cadastrar, login

OK = "OK: cadastro realizado"
ERR_IDADE = "ERRO: idade fora do intervalo permitido"


@pytest.fixture(autouse=True)
def limpar_usuarios():
    """Garante que cada teste começa com a base de usuários vazia."""
    usuarios.clear()


def cadastro_padrao():
    return cadastrar("Ana", "ana@email.com", "senha123", 25)


# ---------------------------------------------------------------
# ETAPA 1 - Níveis de teste
# ---------------------------------------------------------------
def test_unidade_senha_valida():
    assert senha_valida("abcdefg1") is True


def test_unidade_email_valido():
    assert email_valido("ana@email.com") is True


def test_integracao_cadastro_salva_usuario_e_rejeita_duplicado():
    assert cadastro_padrao() == OK
    assert "ana@email.com" in usuarios
    assert cadastro_padrao() == "ERRO: e-mail já cadastrado"


def test_sistema_cadastro_e_login():
    cadastro_padrao()
    assert login("ana@email.com", "senha123") == "OK: login realizado"


def test_aceitacao_conta_protegida_apos_erros():
    cadastro_padrao()
    for _ in range(3):
        login("ana@email.com", "errada")
    # mesmo com a senha certa, a conta deve continuar protegida
    assert login("ana@email.com", "senha123") == "ERRO: conta bloqueada"


# ---------------------------------------------------------------
# ETAPA 2 - Caixa-preta: idade (partição + valor limite)
# ---------------------------------------------------------------
@pytest.mark.parametrize(
    "idade, esperado",
    [
        (17, ERR_IDADE),   # limite inferior - 1
        (18, OK),          # limite inferior
        (19, OK),          # limite inferior + 1
        (50, OK),          # classe válida (meio)
        (119, OK),         # limite superior - 1
        (120, OK),         # limite superior
        (121, ERR_IDADE),  # limite superior + 1
        (-5, ERR_IDADE),   # classe inválida (negativo)
    ],
)
def test_idade(idade, esperado):
    assert cadastrar("Ana", "ana@email.com", "senha123", idade) == esperado


# ---------------------------------------------------------------
# ETAPA 3 - Caixa-preta: senha
# ---------------------------------------------------------------
@pytest.mark.parametrize(
    "senha, esperado",
    [
        ("abc1", False),       # < 8 caracteres
        ("abcdef1", False),    # 7 caracteres com número (limite - 1)
        ("abcdefgh", False),   # 8 caracteres sem número
        ("abcdefg1", True),    # 8 caracteres com número (limite)
        ("abcdefghij1", True), # > 8 caracteres com número
        ("", False),           # vazia
    ],
)
def test_senha_valida(senha, esperado):
    assert senha_valida(senha) is esperado


# ---------------------------------------------------------------
# ETAPA 4 - Caixa-branca: um teste por retorno de cadastrar()
# ---------------------------------------------------------------
def test_cadastrar_nome_vazio():
    assert cadastrar("   ", "ana@email.com", "senha123", 25) == "ERRO: nome obrigatório"


def test_cadastrar_email_invalido():
    assert cadastrar("Ana", "ana-email.com", "senha123", 25) == "ERRO: e-mail inválido"


def test_cadastrar_email_duplicado():
    cadastro_padrao()
    assert cadastrar("Outra", "ana@email.com", "senha123", 30) == "ERRO: e-mail já cadastrado"


def test_cadastrar_idade_invalida():
    assert cadastrar("Ana", "ana@email.com", "senha123", 10) == ERR_IDADE


def test_cadastrar_senha_invalida():
    msg = "ERRO: senha deve ter ao menos 8 caracteres e 1 número"
    assert cadastrar("Ana", "ana@email.com", "curta", 25) == msg


def test_cadastrar_sucesso():
    assert cadastro_padrao() == OK


# ---------------------------------------------------------------
# ETAPA 5 - Caminhos do login()
# ---------------------------------------------------------------
def test_p1_usuario_inexistente():
    assert login("ninguem@email.com", "x") == "ERRO: usuário não encontrado"


def test_p2_conta_ja_bloqueada():
    cadastro_padrao()
    usuarios["ana@email.com"].bloqueado = True
    assert login("ana@email.com", "senha123") == "ERRO: conta bloqueada"


def test_p3_senha_correta():
    cadastro_padrao()
    assert login("ana@email.com", "senha123") == "OK: login realizado"


def test_p4_senha_errada_incrementa_tentativas():
    cadastro_padrao()
    assert login("ana@email.com", "errada") == "ERRO: senha incorreta (1/3)"
    assert login("ana@email.com", "errada") == "ERRO: senha incorreta (2/3)"


def test_p5_terceira_tentativa_bloqueia():
    cadastro_padrao()
    login("ana@email.com", "errada")
    login("ana@email.com", "errada")
    assert login("ana@email.com", "errada") == "ERRO: conta bloqueada após 3 tentativas"
    assert usuarios["ana@email.com"].bloqueado is True


def test_acerto_zera_tentativas():
    cadastro_padrao()
    login("ana@email.com", "errada")
    login("ana@email.com", "errada")
    login("ana@email.com", "senha123")
    assert usuarios["ana@email.com"].tentativas_falhas == 0


# ---------------------------------------------------------------
# ETAPA 7 - Error guessing
# Estes testes descrevem o comportamento DESEJADO. Como o código atual
# falha neles, estão marcados como xfail (defeito conhecido).
# Para ver a falha de verdade, rode: pytest --runxfail
# ---------------------------------------------------------------
@pytest.mark.xfail(reason="DEFEITO: validação de e-mail aceita 'a@b.'")
def test_email_terminando_em_ponto_deveria_ser_invalido():
    assert email_valido("a@b.") is False


@pytest.mark.xfail(reason="DEFEITO: e-mail com maiúsculas vira outro usuário")
def test_email_case_insensitive():
    cadastro_padrao()
    assert cadastrar("Ana 2", "ANA@email.com", "senha123", 25) == "ERRO: e-mail já cadastrado"


@pytest.mark.xfail(reason="DEFEITO: senha guardada em texto puro")
def test_senha_nao_deve_ficar_em_texto_puro():
    cadastro_padrao()
    assert usuarios["ana@email.com"].senha != "senha123"


@pytest.mark.xfail(reason="DEFEITO: e-mail com espaço no meio é aceito")
def test_email_com_espaco_deveria_ser_invalido():
    assert email_valido("a na@email.com") is False
