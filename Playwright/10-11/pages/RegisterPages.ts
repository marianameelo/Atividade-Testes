import { Page, expect } from "@playwright/test";

export class RegisterPages {
  constructor(private page: Page) {}

  async abrir() {
    await this.page.goto("/register");
  }

  async cadastrar(
    nome: string,
    email: string,
    senha: string,
    confirmarSenha: string,
  ) {
    const campoNome = this.page.getByPlaceholder("Nome completo");
    const campoEmail = this.page.getByPlaceholder("E-mail");
    const campoSenha = this.page.getByPlaceholder("Senha", { exact: true });
    const campoConfirmar = this.page.getByPlaceholder("Confirmar senha");

    await campoNome.click();
    await campoNome.pressSequentially(nome);

    await campoEmail.click();
    await campoEmail.pressSequentially(email);

    await campoSenha.click();
    await campoSenha.pressSequentially(senha);

    await campoConfirmar.click();
    await campoConfirmar.pressSequentially(confirmarSenha);

    await this.page.getByText("Cadastrar", { exact: true }).click();
  }

  mensagem(texto: string) {
    return this.page.getByText(texto);
  }
}
