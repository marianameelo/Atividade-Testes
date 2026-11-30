import { Page, expect } from "@playwright/test";

export class LoginPages {
  constructor(private page: Page) {}

  async abrir() {
    await this.page.goto("/login");
  }

  async login(email: string, senha: string) {
    const campoEmail = this.page.getByPlaceholder("Email");
    const campoSenha = this.page.getByPlaceholder("Senha");

    await campoEmail.click();
    await campoEmail.pressSequentially(email);

    await campoSenha.click();
    await campoSenha.pressSequentially(senha);

    await expect(campoEmail).toHaveValue(email);
    await expect(campoSenha).toHaveValue(senha);

    await this.page.getByText("Entrar", { exact: true }).click();
  }

  mensagem(texto: string) {
    return this.page.getByText(texto);
  }
}
