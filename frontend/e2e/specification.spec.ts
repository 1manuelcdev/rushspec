import { expect, test } from '@playwright/test'

const project = {
  slug: 'catalogo',
  name: 'Catálogo de produtos',
  type: 'commercial',
  description: '',
  client_name: '',
  objective: '',
  scope: '',
  out_of_scope: '',
  start_date: null,
  estimated_due_date: null,
  repository_url: null,
  status: 'specification',
  idea_id: null,
  created_at: '2026-12-01T12:00:00Z',
  updated_at: '2026-12-01T12:00:00Z',
}

test('creates and orders modules, then creates and edits a requirement with criteria', async ({
  page,
}) => {
  let modules = [
    {
      id: 7,
      name: 'Acesso',
      description: 'Login do administrador',
      position: 1,
      created_at: project.created_at,
      updated_at: project.updated_at,
    },
    {
      id: 8,
      name: 'Catálogo',
      description: '',
      position: 2,
      created_at: project.created_at,
      updated_at: project.updated_at,
    },
  ]
  let nextModuleId = 9
  let requirement: Record<string, unknown> | undefined
  let postedFields: Record<string, unknown> | undefined
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({ json: { email: 'admin@example.com' } }),
  )
  await page.route('**/api/projects/catalogo', (route) => route.fulfill({ json: project }))
  await page.route('**/api/projects/catalogo/modules**', async (route) => {
    const { pathname } = new URL(route.request().url())
    if (route.request().method() === 'POST') {
      const fields = route.request().postDataJSON() as { name: string; description: string }
      const created = {
        id: nextModuleId++,
        ...fields,
        position: modules.length + 1,
        created_at: project.created_at,
        updated_at: project.updated_at,
      }
      modules = [...modules, created]
      await route.fulfill({ status: 201, json: created })
      return
    }
    if (pathname.endsWith('/order')) {
      const { module_ids } = route.request().postDataJSON() as { module_ids: number[] }
      modules = module_ids.map((id, index) => ({
        ...modules.find((module) => module.id === id)!,
        position: index + 1,
      }))
      await route.fulfill({ json: modules })
      return
    }
    await route.fulfill({ json: modules })
  })
  await page.route('**/api/projects/catalogo/requirements**', async (route) => {
    const { pathname } = new URL(route.request().url())
    if (route.request().method() === 'POST') {
      const fields = route.request().postDataJSON() as Record<string, unknown>
      postedFields = fields
      requirement = {
        id: 21,
        project_slug: project.slug,
        module_id: fields.module_id,
        module_name: modules.find((module) => module.id === fields.module_id)?.name ?? null,
        identifier: 'RF-001',
        type: fields.type,
        title: fields.title,
        description: fields.description,
        priority: fields.priority,
        status: fields.status,
        acceptance_criteria: fields.acceptance_criteria,
        created_at: project.created_at,
        updated_at: project.updated_at,
      }
      await route.fulfill({ status: 201, json: requirement })
      return
    }
    if (route.request().method() === 'PATCH') {
      const fields = route.request().postDataJSON() as Record<string, unknown>
      requirement = {
        ...requirement,
        ...fields,
        module_name: modules.find((module) => module.id === fields.module_id)?.name ?? null,
        updated_at: '2026-12-02T12:00:00Z',
      }
      postedFields = fields
      await route.fulfill({ json: requirement })
      return
    }
    if (pathname.endsWith('/21')) {
      await route.fulfill({ json: requirement })
      return
    }
    await route.fulfill({ json: requirement ? [requirement] : [] })
  })

  await page.goto('/projects/catalogo/modules')
  await expect(page.getByRole('heading', { name: 'Módulos' })).toBeVisible()
  await page.getByRole('button', { name: 'Mover Catálogo para cima' }).click()
  await expect(page.getByRole('list').getByRole('listitem').first()).toContainText('Catálogo')
  await page.getByRole('link', { name: 'Novo módulo' }).click()
  await page.getByLabel('Nome').fill('Relatórios')
  await page.getByLabel('Descrição').fill('Consultas e indicadores')
  await page.getByRole('button', { name: 'Criar módulo' }).click()
  await expect(page.getByRole('heading', { name: 'Módulos' })).toBeVisible()
  await expect(page.locator('main ol.app-card')).toContainText('Relatórios')

  await page.getByRole('link', { name: 'Requisitos', exact: true }).click()
  await page.getByRole('link', { name: 'Novo requisito' }).click()
  await page.getByLabel('Título').fill('Cadastrar um produto')
  await page
    .getByLabel('Descrição')
    .fill('O administrador registra os dados principais do produto.')
  await page.getByLabel('Módulo').selectOption('8')
  await page.getByRole('button', { name: 'Adicionar critério' }).click()
  await page.getByLabel('Critério 1', { exact: true }).fill('Exibir o formulário do catálogo')
  await page.getByRole('button', { name: 'Adicionar critério' }).click()
  await page.getByLabel('Critério 2', { exact: true }).fill('Salvar os dados informados')
  await page.getByRole('button', { name: 'Criar requisito' }).click()

  await expect(page.getByRole('heading', { name: 'Requisitos' })).toBeVisible()
  await expect(page.getByRole('link', { name: /RF-001/ })).toContainText('Cadastrar um produto')
  expect(postedFields?.acceptance_criteria).toEqual([
    'Exibir o formulário do catálogo',
    'Salvar os dados informados',
  ])
  await page.getByRole('link', { name: /RF-001/ }).click()
  await expect(page.getByRole('heading', { name: 'Cadastrar um produto' })).toBeVisible()
  await expect(page.locator('main ol')).toContainText('Salvar os dados informados')
  await page.getByRole('link', { name: 'Editar requisito' }).click()
  await page.getByLabel('Prioridade').selectOption('critical')
  await page.getByLabel('Status').selectOption('in_progress')
  await page.getByRole('button', { name: 'Mover critério 2 para cima' }).click()
  await page.getByRole('button', { name: 'Salvar requisito' }).click()
  await expect(page.getByRole('heading', { name: 'Cadastrar um produto' })).toBeVisible()
  expect(postedFields?.acceptance_criteria).toEqual([
    'Salvar os dados informados',
    'Exibir o formulário do catálogo',
  ])
  await expect(page.getByText('Crítica', { exact: true })).toBeVisible()
  await expect(page.getByText('Em implementação', { exact: true })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole('navigation', { name: 'Navegação do projeto' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
