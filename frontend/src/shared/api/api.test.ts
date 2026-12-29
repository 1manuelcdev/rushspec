import { expect, test } from 'vitest'

import { api } from './api'

test('mantém a requisição no prefixo encaminhado pelo proxy', () => {
  expect(api.getUri({ url: '/ready' })).toBe('/api/ready')
})
