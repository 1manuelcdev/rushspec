import { expect, test } from '@playwright/test'

test('redirects an anonymous session to login', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('heading', { name: 'RushSpec' })).toBeVisible()
})

test('signs in and opens the private workspace', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({ json: { email: 'admin@example.com' } }),
  )
  await page.route('**/api/projects', (route) => route.fulfill({ json: [] }))
  await page.goto('/login')
  await page.getByLabel('E-mail').fill('admin@example.com')
  await page.getByLabel('Senha').fill('test-password-long')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/projects')
  await expect(page.getByRole('heading', { name: 'Projetos' })).toBeVisible()
  await expect(page.getByText('admin@example.com')).toBeVisible()
})

test('shows a missing page', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/missing-page')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
})

test('keeps dark mode and navigates through the mobile sidebar', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 700 })
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({ json: { email: 'admin@example.com' } }),
  )
  await page.route(/\/api\/(projects|ideas)(\?|$)/, (route) => route.fulfill({ json: [] }))

  await page.goto('/projects')
  await expect(page.getByRole('heading', { name: 'Projetos' })).toBeVisible()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const trigger = page.getByRole('button', { name: 'Abrir navegação' })
  const drawer = page.getByRole('dialog', { name: 'Navegação do workspace' })
  await trigger.click()
  await expect(drawer.getByRole('link', { name: 'Projetos', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await drawer.getByRole('link', { name: 'Ideias', exact: true }).click()
  await expect(drawer).toBeHidden()
  await expect(page).toHaveURL('/ideas')
  await expect(page.getByRole('heading', { name: 'Ideias' })).toBeVisible()

  await trigger.click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(drawer).toBeHidden()
  const navigation = page.getByRole('navigation', { name: 'Workspace' })
  await expect(navigation.getByRole('link', { name: 'Ideias', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
})
