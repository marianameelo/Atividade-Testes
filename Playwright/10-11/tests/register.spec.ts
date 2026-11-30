import { test, expect } from "@playwright/test";
import { RegisterPages } from "../pages/RegisterPages";

test("campos vazios mostram aviso", async ({ page }) => {
  const register = new RegisterPages(page);
  await register.abrir();
  await register.cadastrar("", "", "", "");
  await expect(register.mensagem("Preencha todos os campos")).toBeVisible();
});

test("e-mail inválido é recusado", async ({ page }) => {
  const register = new RegisterPages(page);
  await register.abrir();
  await register.cadastrar("Aluno Teste", "email-invalido", "123456", "123456");
  await expect(register.mensagem("Insira um e-mail válido")).toBeVisible();
});

test("senhas diferentes são recusadas", async ({ page }) => {
  const register = new RegisterPages(page);
  await register.abrir();
  await register.cadastrar(
    "Aluno Teste",
    "aluno@teste.com",
    "123456",
    "654321",
  );
  await expect(register.mensagem("As senhas não coincidem")).toBeVisible();
});

test("cadastro completo volta para o login", async ({ page }) => {
  const register = new RegisterPages(page);
  const email = `aluno${Date.now()}@teste.com`;
  await register.abrir();
  await register.cadastrar("Aluno Teste", email, "123456", "123456");
  await expect(page).toHaveURL(/login/);
});
