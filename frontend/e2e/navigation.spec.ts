import { expect, test } from '@playwright/test'

test('abre a página inicial', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'RushSpec' })).toBeVisible()
})

test('abre uma rota desconhecida e volta para o início', async ({ page }) => {
  await page.goto('/pagina-inexistente')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()

  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'RushSpec' })).toBeVisible()
})
