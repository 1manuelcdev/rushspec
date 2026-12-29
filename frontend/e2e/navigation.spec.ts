import { expect, test } from '@playwright/test'

test('shows the public landing page to an anonymous session', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/')
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: /Da ideia à especificação/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Acessar o RushSpec/ })).toHaveAttribute(
    'href',
    '/login',
  )
})

test('signs in and opens the private workspace', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({ json: { email: 'admin@example.com' } }),
  )
  await page.route(/\/api\/(projects|ideas)(\?|$)/, (route) => route.fulfill({ json: [] }))
  await page.goto('/login')
  await page.getByLabel('E-mail').fill('admin@example.com')
  await page.getByLabel('Senha').fill('test-password-long')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible()
  await page.getByRole('button', { name: 'Abrir menu da conta' }).click()
  await expect(page.getByText('admin@example.com')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Menu da conta' })).toContainText('Sair')
})

test('shows a missing page', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/missing-page')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
})

test('allows deleting a converted idea after its project was deleted', async ({ page }) => {
  const idea = {
    id: 4,
    title: 'Ideia sem projeto ativo',
    description: '',
    problem: '',
    solution: '',
    audience: '',
    tags: [],
    status: 'converted',
    project_slug: null,
    project_deleted: true,
    created_at: '2026-12-01T12:00:00Z',
    updated_at: '2026-12-01T12:00:00Z',
  }
  const activeIdea = {
    ...idea,
    id: 5,
    title: 'Ideia com projeto ativo',
    project_slug: 'catalog',
    project_deleted: false,
  }
  let removed = false
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({ json: { email: 'admin@example.com' } }),
  )
  await page.route('**/api/ideas', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/ideas/4', async (route) => {
    if (route.request().method() === 'DELETE') {
      removed = true
      await route.fulfill({ status: 204 })
      return
    }
    await route.fulfill({ json: idea })
  })
  await page.route('**/api/ideas/5', (route) => route.fulfill({ json: activeIdea }))

  await page.goto('/ideas/4')
  await expect(page.getByText('O projeto vinculado foi excluído.')).toBeVisible()
  const deleteButton = page.getByRole('button', { name: 'Excluir ideia' })
  await expect(deleteButton).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await deleteButton.click()
  await expect(page).toHaveURL('/ideas')
  expect(removed).toBe(true)

  await page.goto('/ideas/5')
  await expect(page.getByRole('heading', { name: 'Ideia com projeto ativo' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Excluir ideia' })).toHaveCount(0)
})

test('keeps dark mode and navigates through the mobile bottom bar', async ({ page }) => {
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

  const mobileNavigation = page
    .getByRole('navigation', { name: 'Navegação principal' })
    .filter({ has: page.getByRole('button', { name: 'Abrir mais opções' }) })
  await expect(mobileNavigation).toHaveCSS('position', 'fixed')
  await expect(mobileNavigation).toHaveCSS('bottom', '0px')
  await expect(mobileNavigation.getByRole('link')).toHaveText(['Início', 'Ideias', 'Projetos'])
  await expect(mobileNavigation.getByRole('link', { name: 'Projetos' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(page.getByRole('main')).toHaveCSS('padding-bottom', '80px')

  const more = mobileNavigation.getByRole('button', { name: 'Abrir mais opções' })
  const popover = page.getByRole('dialog', { name: 'Mais opções' })
  await more.click()
  await expect(popover.getByText('admin@example.com')).toBeVisible()
  await expect(popover.getByRole('button', { name: 'Sair', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popover).toBeHidden()
  await expect(more).toBeFocused()

  await mobileNavigation.getByRole('link', { name: 'Ideias', exact: true }).click()
  await expect(page).toHaveURL('/ideas')
  await expect(page.getByRole('heading', { name: 'Ideias' })).toBeVisible()
  await expect(mobileNavigation.getByRole('link', { name: 'Ideias' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await more.click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(popover).toBeHidden()
  await expect(mobileNavigation).toBeHidden()
  const navigation = page.getByRole('navigation', { name: 'Navegação principal' })
  await expect(navigation.getByRole('link', { name: 'Ideias', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await page.getByRole('button', { name: 'Abrir menu da conta' }).click()
  const accountMenu = page.getByRole('dialog', { name: 'Menu da conta' })
  await expect(accountMenu.getByText('admin@example.com')).toBeVisible()
  await expect(accountMenu.getByRole('button', { name: 'Sair' })).toBeVisible()
})

test('shows ideas before projects and returns from an idea form to its record', async ({
  page,
}) => {
  const idea = {
    id: 1,
    title: 'Catálogo de ideias',
    description: '',
    problem: '',
    solution: '',
    audience: '',
    tags: [],
    status: 'draft',
    project_slug: null,
    project_deleted: false,
    created_at: '2026-12-01T12:00:00Z',
    updated_at: '2026-12-01T12:00:00Z',
  }
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({ json: { email: 'admin@example.com' } }),
  )
  await page.route('**/api/ideas', (route) => route.fulfill({ json: [idea] }))
  await page.route('**/api/ideas/1', (route) => route.fulfill({ json: idea }))
  await page.route('**/api/projects', (route) =>
    route.fulfill({
      json: [{ slug: 'catalog', name: 'Projeto catálogo', status: 'planning' }],
    }),
  )

  await page.goto('/')
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
    'Ideias',
    'Projetos',
    'Atualizados recentemente',
  ])
  await expect(page.getByRole('region', { name: 'Ideias', exact: true })).toContainText('1')
  await expect(page.getByRole('region', { name: 'Projetos', exact: true })).toContainText('1')

  await page.getByRole('link', { name: /Catálogo de ideias/ }).click()
  await expect(page).toHaveURL('/ideas/1')
  await page.getByRole('link', { name: 'Editar ideia' }).click()
  await expect(page).toHaveURL('/ideas/1/edit')
  await page.getByRole('link', { name: 'Voltar para a ideia' }).click()
  await expect(page).toHaveURL('/ideas/1')
})
