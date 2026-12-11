import AppEnv from '#conf/AppEnv.js'
import User from '#models/User.js'
import FirebaseAuth from '#services/FirebaseAuth.js'
import createUser from '#spec/factories/UserFactory.js'
import { AuthErrorCode, DecodedIdToken, FirebaseAuthError } from 'firebase-admin/auth'

describe('FirebaseAuth', () => {
  describe('.userFromBearerToken', () => {
    function stubVerification(decodedToken: { uid: string; email: string; email_verified: boolean }) {
      return vi.spyOn(FirebaseAuth, 'verifyIdToken').mockResolvedValue(decodedToken as DecodedIdToken)
    }

    function stubVerificationFailure(code: string) {
      return vi
        .spyOn(FirebaseAuth, 'verifyIdToken')
        .mockRejectedValue(new FirebaseAuthError({ code, message: 'Firebase authentication failed.' }))
    }

    it('creates a User from a verified Firebase token', async () => {
      const verifyIdToken = stubVerification({
        uid: 'verified-firebase-user',
        email: 'verified@example.com',
        email_verified: true,
      })

      const user = await FirebaseAuth.userFromBearerToken('Bearer verified-token')

      expect(verifyIdToken).toHaveBeenCalledWith('verified-token')
      expect(user).toMatchDreamModel(await User.findOrFailBy({ firebaseUid: 'verified-firebase-user' }))
      expect(user?.email).toEqual('verified@example.com')
      expect(user?.phone).toBeNull()
    })

    it.each([AuthErrorCode.ID_TOKEN_REVOKED, AuthErrorCode.USER_DISABLED])(
      'rejects a token Firebase refuses with %s',
      async code => {
        stubVerificationFailure(code)

        expect(await FirebaseAuth.userFromBearerToken('Bearer refused-token')).toBeNull()
      },
    )

    it('propagates a Firebase failure that is not about the token', async () => {
      stubVerificationFailure('auth/internal-error')

      await expect(FirebaseAuth.userFromBearerToken('Bearer token')).rejects.toThrow(FirebaseAuthError)
    })

    it('creates a User from a token whose email is not yet verified', async () => {
      stubVerification({ uid: 'unverified-user', email: 'unverified@example.com', email_verified: false })

      const user = await FirebaseAuth.userFromBearerToken('Bearer unverified-token')

      expect(user).toMatchDreamModel(await User.findOrFailBy({ firebaseUid: 'unverified-user' }))
    })

    it('rejects the Firebase UID of a destroyed User', async () => {
      const user = await createUser({ email: 'gone@example.com', firebaseUid: 'destroyed-firebase-user' })
      await user.destroy()
      stubVerification({ uid: 'destroyed-firebase-user', email: 'gone@example.com', email_verified: true })

      expect(await FirebaseAuth.userFromBearerToken('Bearer destroyed-token')).toBeNull()
      expect(await User.where({ email: 'gone@example.com' }).exists()).toBe(false)
    })

    it('follows a changed Firebase email', async () => {
      const user = await createUser({ email: 'old@example.com', firebaseUid: 'linked-user' })
      stubVerification({ uid: 'linked-user', email: 'new@example.com', email_verified: true })

      expect(await FirebaseAuth.userFromBearerToken('Bearer token')).toMatchDreamModel(user)

      await user.reload()
      expect(user.email).toEqual('new@example.com')
    })

    it('rejects a changed Firebase email that another User holds', async () => {
      const user = await createUser({ email: 'old@example.com', firebaseUid: 'linked-user' })
      await createUser({ email: 'taken@example.com' })
      stubVerification({ uid: 'linked-user', email: 'taken@example.com', email_verified: true })

      expect(await FirebaseAuth.userFromBearerToken('Bearer token')).toBeNull()

      await user.reload()
      expect(user.email).toEqual('old@example.com')
    })

    it('does not claim an existing unlinked User by email', async () => {
      const existingUser = await createUser({ email: 'claimed@example.com' })
      stubVerification({ uid: 'someone-else', email: 'claimed@example.com', email_verified: true })

      expect(await FirebaseAuth.userFromBearerToken('Bearer token')).toBeNull()

      await existingUser.reload()
      expect(existingUser.firebaseUid).toBeNull()
    })
  })

  describe('.verifyIdToken', () => {
    it('refuses an Auth emulator outside test and development', async () => {
      vi.stubEnv('FIREBASE_AUTH_EMULATOR_HOST', '127.0.0.1:9099')
      vi.spyOn(AppEnv, 'isTest', 'get').mockReturnValue(false)
      vi.spyOn(AppEnv, 'isDevelopment', 'get').mockReturnValue(false)

      await expect(FirebaseAuth.verifyIdToken('emulator-token')).rejects.toThrow(
        'FIREBASE_AUTH_EMULATOR_HOST may only be set in test or development',
      )
    })
  })
})
