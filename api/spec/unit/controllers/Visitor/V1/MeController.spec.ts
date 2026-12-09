import User from '#models/User.js'
import { PsychicServer } from '@rvoh/psychic'
import { OpenapiSpecRequest } from '@rvoh/psychic-spec-helpers'
import createUser from '#spec/factories/UserFactory.js'
import { session, SpecRequestType } from '#spec/unit/helpers/authentication.js'
import { paths as OpenapiPaths } from '#src/types/openapi/tests.openapi.js'

describe('Visitor/V1/MeController', () => {
  let request: SpecRequestType
  let user: User

  beforeEach(async () => {
    user = await createUser()
    request = await session(user)
  })

  describe('GET show', () => {
    it('returns the current Firebase-authenticated User', async () => {
      const { body } = await request.get('/v1/me', 200)

      expect(body).toEqual({
        id: user.id,
        email: user.email,
      })
    })

    it('rejects a missing bearer token', async () => {
      const unauthenticatedRequest = new OpenapiSpecRequest<OpenapiPaths>()
      await unauthenticatedRequest.init(PsychicServer)

      await unauthenticatedRequest.get('/v1/me', 401)
    })

    it('rejects a bearer token Firebase does not recognize', async () => {
      await request.setDefaultHeaders({ Authorization: 'Bearer nope' }).get('/v1/me', 401)
    })
  })
})
