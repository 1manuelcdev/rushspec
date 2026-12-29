import { expect, test } from '@playwright/test'

const email = process.env.RUSHSPEC_E2E_EMAIL
const password = process.env.RUSHSPEC_E2E_PASSWORD

test('organizes ideas and projects with the live API and restores the session', async ({
  page,
  context,
}) => {
  test.skip(!email || !password, 'Requires a test API and administrator credentials.')
  const title = `Feiras ${Date.now()}`
  const project = `Catálogo ${Date.now()}`

  await page.goto('/login')
  await page.getByLabel('E-mail').fill(email!)
  await page.getByLabel('Senha').fill(password!)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/')
  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'Projetos', exact: true })
    .click()

  await context.clearCookies({ name: 'rushspec_access' })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Projetos' })).toBeVisible()
  await expect
    .poll(async () => (await context.cookies()).some(({ name }) => name === 'rushspec_access'))
    .toBe(true)

  await page.getByRole('link', { name: 'Novo projeto' }).click()
  await page.getByLabel('Nome', { exact: true }).fill(project)
  await page.getByRole('combobox', { name: 'Tipo', exact: true }).selectOption('personal')
  const previousCsrf = (await context.cookies()).find(({ name }) => name === 'rushspec_csrf')?.value
  await context.clearCookies({ name: 'rushspec_access' })
  await page.getByRole('button', { name: 'Salvar projeto' }).click()
  await expect(page.getByRole('heading', { name: project })).toBeVisible()
  const refreshedCsrf = (await context.cookies()).find(
    ({ name }) => name === 'rushspec_csrf',
  )?.value
  expect(refreshedCsrf).toBeTruthy()
  expect(refreshedCsrf).not.toBe(previousCsrf)

  await page.getByRole('link', { name: 'Ideias', exact: true }).click()
  await page.getByRole('link', { name: 'Nova ideia' }).click()
  await page.getByLabel('Título').fill(title)
  await page.getByLabel('Descrição').fill('Consultar as feiras da cidade.')
  await page.getByRole('button', { name: 'Salvar ideia' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await page.getByRole('link', { name: 'Converter em projeto' }).click()
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue(title)
  await expect(page.getByLabel('Descrição')).toHaveValue('Consultar as feiras da cidade.')
  await page.getByRole('link', { name: 'Voltar para a ideia' }).click()
  await expect(page.getByText('Rascunho')).toBeVisible()
  await page.getByRole('link', { name: 'Converter em projeto' }).click()
  await page.getByRole('combobox', { name: 'Tipo', exact: true }).selectOption('commercial')
  await page.getByRole('button', { name: 'Converter', exact: true }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await page.getByRole('link', { name: 'Abrir ideia original' }).click()
  await expect(page.getByText('Convertida', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Abrir projeto vinculado' }).click()

  page.once('dialog', (dialog) => dialog.dismiss())
  await page.getByRole('button', { name: 'Excluir projeto' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Excluir projeto' }).click()
  await expect(page).toHaveURL('/projects')
  await page.getByRole('link', { name: 'Ideias', exact: true }).click()
  await page.getByLabel('Buscar ideias').fill(title)
  await page.getByRole('link', { name: title }).click()
  await expect(page.getByText('O projeto vinculado foi excluído.')).toBeVisible()

  await page.getByRole('button', { name: 'Abrir menu da conta' }).click()
  await page
    .getByRole('dialog', { name: 'Menu da conta' })
    .getByRole('button', { name: 'Sair' })
    .click()
  await expect(page).toHaveURL('/login')
})
