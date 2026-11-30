import { test } from "@playwright/test";

test("DEBUG - o que acontece ao clicar em Entrar", async ({ page }) => {
  // Alert.alert / window.alert
  page.on("dialog", async (dialog) => {
    console.log("DIALOG:", dialog.message());
    await dialog.dismiss();
  });

  // Erros e logs do app
  page.on("console", (msg) => console.log("CONSOLE:", msg.type(), msg.text()));

  // Chamadas ao back-end
  page.on("response", (res) => {
    if (
      res.request().resourceType() === "fetch" ||
      res.request().resourceType() === "xhr"
    ) {
      console.log("API:", res.status(), res.request().method(), res.url());
    }
  });
  page.on("requestfailed", (req) =>
    console.log("REQ FALHOU:", req.url(), req.failure()?.errorText),
  );

  await page.goto("http://localhost:8081/login");
  await page.getByRole("textbox", { name: "Email" }).fill("jv@gmail.com");
  await page.getByRole("textbox", { name: "Senha" }).fill("testando123");
  await page.getByText("Entrar", { exact: true }).last().click();

  await page.waitForTimeout(3000);

  console.log("URL:", page.url());
  console.log("TEXTO DA TELA:", await page.locator("body").innerText());
  await page.screenshot({ path: "debug.png", fullPage: true });
});
