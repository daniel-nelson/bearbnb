import { UpdateableProperties } from '@rvoh/dream/types'
import Guest from '#models/Guest.js'
import createUser from '#spec/factories/UserFactory.js'

// Creating a User creates its Guest, so return that one rather than a second
export default async function createGuest(attrs: UpdateableProperties<Guest> = {}) {
  const { user, ...otherAttrs } = attrs
  const guest = await Guest.findOrFailBy({ user: user ?? (await createUser()) })
  await guest.update(otherAttrs)
  return guest
}
