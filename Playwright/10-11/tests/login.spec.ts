import { test, expect } from "@playwright/test";
import { LoginPages } from "../pages/LoginPages";

test("campos vazios mostram aviso", async ({ page }) => {
  const login = new LoginPages(page);
  await login.abrir();
  await login.login("", "");
  await expect(login.mensagem("Preencha todos os campos")).toBeVisible();
});

test("senha errada não entra", async ({ page }) => {
  const login = new LoginPages(page);
  await login.abrir();
  await login.login(process.env.USER_EMAIL!, "senha-errada");
  await expect(login.mensagem("Email ou Senha inválidos")).toBeVisible();
});

test("login válido entra no sistema", async ({ page }) => {
  const login = new LoginPages(page);
  await login.abrir();
  await login.login(process.env.USER_EMAIL!, process.env.USER_PASS!);
  await expect(page).not.toHaveURL(/login/);
});
