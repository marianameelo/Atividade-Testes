import { test, expect, Page } from "@playwright/test";

const EMAIL = "mari@gmail.com";
const SENHA = "123456";
const CATEGORIA = "alimentação";

async function fazerLogin(page: Page) {
  await page.goto("/login");

  const email = page.getByPlaceholder("Email");
  const senha = page.getByPlaceholder("Senha");

  await expect(async () => {
    await email.fill(EMAIL);
    await senha.fill(SENHA);
    await expect(email).toHaveValue(EMAIL, { timeout: 1_000 });
    await expect(senha).toHaveValue(SENHA, { timeout: 1_000 });
  }).toPass({ timeout: 30_000 });

  await page.getByText("Entrar", { exact: true }).click();
  await expect(page).not.toHaveURL(/login/, { timeout: 30_000 });
}

// RF03 → Registrar despesa
test.describe("Fluxo: Registrar despesa (RF03)", () => {
  test.beforeEach(async ({ page }) => {
    await fazerLogin(page);

    // Navega pelo app como o usuário (sem recarregar a página)
    await page.getByTestId("botao-adicionar").click();
    await page.getByText("Adicionar Despesa").first().click(); // ajustar ao texto real do modal

    await expect(
      page.getByText("Adicionar Despesa", { exact: true }),
    ).toBeVisible();
  });

  // RF03 → CT-05 → assertion: POST /expense OK + redirecionamento
  test("CT-05 - registrar despesa válida", async ({ page }) => {
    await page.getByPlaceholder("Adicionar Nome").fill("Almoço");
    await page.getByPlaceholder("0,00").fill("50,00");

    await page.getByText("Selecione a Categoria").click();
    await page.getByTestId(CATEGORIA).getByText(CATEGORIA).click();

    await page.getByText("Selecione um método").click();
    await page.getByText("PIX", { exact: true }).click();

    const respostaPromise = page.waitForResponse(
      (r) => r.url().includes("/expense") && r.request().method() === "POST",
    );
    await page.getByText("Adicionar Despesa", { exact: true }).click();
    const resposta = await respostaPromise;

    expect(resposta.ok()).toBeTruthy();
    await expect(page).toHaveURL(/details/);
  });

  // RF03 → CT-06 → assertion: mensagem de erro e nenhum POST
  test("CT-06 - registrar despesa sem valor", async ({ page }) => {
    let postEnviado = false;
    page.on("request", (req) => {
      if (req.url().includes("/expense") && req.method() === "POST")
        postEnviado = true;
    });

    await page.getByPlaceholder("Adicionar Nome").fill("Sem valor");
    await page.getByText("Adicionar Despesa", { exact: true }).click();

    await expect(page.getByText("Digite um valor válido")).toBeVisible();
    await expect(page).toHaveURL(/expense/);
    expect(postEnviado).toBe(false);
  });
});
