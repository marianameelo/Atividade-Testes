import { test, expect } from "@playwright/test";
import { LoginPages } from "../pages/LoginPages";
import { RegisterPages } from "../pages/RegisterPages";

test("1. [Funcional positivo] login válido entra no sistema", async ({
  page,
}) => {
  const login = new LoginPages(page);
  await login.abrir();
  await login.login(process.env.USER_EMAIL!, process.env.USER_PASS!);
  await expect(page).not.toHaveURL(/login/);
});

test("2. [Funcional negativo] login com senha errada é recusado", async ({
  page,
}) => {
  const login = new LoginPages(page);
  await login.abrir();
  await login.login(process.env.USER_EMAIL!, "senha-errada");
  await expect(login.mensagem("Email ou Senha inválidos")).toBeVisible();
});

test("3. [Funcional negativo] cadastro com senhas diferentes é recusado", async ({
  page,
}) => {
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

test("4. [Funcional positivo] cadastro válido volta para o login", async ({
  page,
}) => {
  const register = new RegisterPages(page);
  // e-mail diferente a cada execução, para não repetir um cadastro anterior
  const email = `aluno${Date.now()}@teste.com`;
  await register.abrir();
  await register.cadastrar("Aluno Teste", email, "123456", "123456");
  await expect(page).toHaveURL(/login/);
});

test("5. [Não funcional] tela de login aparece em menos de 3 s", async ({
  page,
}) => {
  const inicio = Date.now();
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await expect(page.getByPlaceholder("Email")).toBeVisible();
  const tempo = Date.now() - inicio;

  console.log(`Tempo até o campo de e-mail aparecer: ${tempo} ms`);
  test.info().annotations.push({ type: "tempo", description: `${tempo} ms` });

  expect(tempo).toBeLessThan(3000);
});
