import Guest from '#models/Guest.js'
import Host from '#models/Host.js'
import createHost from '#spec/factories/HostFactory.js'
import createUser from '#spec/factories/UserFactory.js'

describe('User', () => {
  context('upon creation', () => {
    it('creates a guest for this user and brings it into scope on the newly created user', async () => {
      const user = await createUser()

      expect(user.guest instanceof Guest).toBe(true)
      const guest = await user.associationQuery('guest').first()
      expect(guest instanceof Guest).toBe(true)
    })
  })

  context('upon destruction', () => {
    it('soft-deletes the associated Guest and Host', async () => {
      const user = await createUser()
      const guest = await user.associationQuery('guest').firstOrFail()
      const host = await createHost({ user })

      await user.destroy()

      const guestQuery = Guest.where({ id: guest.id })
      expect(await guestQuery.exists()).toBe(false)
      expect(await guestQuery.removeDefaultScope('dream:SoftDelete').exists()).toBe(true)

      const hostQuery = Host.where({ id: host.id })
      expect(await hostQuery.exists()).toBe(false)
      expect(await hostQuery.removeDefaultScope('dream:SoftDelete').exists()).toBe(true)
    })

    it('frees the email address for a new User', async () => {
      const user = await createUser({ email: 'baloo@example.com' })
      await user.destroy()

      const newUser = await createUser({ email: 'baloo@example.com' })

      expect(newUser.email).toEqual('baloo@example.com')
    })
  })
})
