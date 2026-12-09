import AppEnv from '#conf/AppEnv.js'
import User from '#models/User.js'
import { getApps, initializeApp } from 'firebase-admin/app'
import { DecodedIdToken, FirebaseAuthError, getAuth } from 'firebase-admin/auth'

type FirebaseIdentity = { uid: string; email: string }

// The Firebase failures that mean "this token does not sign anyone in". Any other
// failure (misconfiguration, outage) propagates instead of reading as signed out.
const REFUSED_TOKEN_ERROR_CODES = [
  'auth/argument-error',
  'auth/id-token-expired',
  'auth/id-token-revoked',
  'auth/invalid-id-token',
  'auth/user-disabled',
  'auth/user-not-found',
]

export default class FirebaseAuth {
  public static async userFromBearerToken(authorizationHeader: string | undefined): Promise<User | null> {
    const identity = await this.identityFromBearerToken(authorizationHeader)
    if (!identity) return null

    // a destroyed User must not be able to sign back in, so look past SoftDelete
    const usersIncludingDestroyed = User.removeDefaultScope('dream:SoftDelete')

    const existingUser = await usersIncludingDestroyed.findBy({ firebaseUid: identity.uid })
    if (existingUser?.deletedAt) return null
    if (existingUser) return await this.reconcileEmail(existingUser, identity.email)

    // Never link a Firebase account to an existing User on the strength of its email.
    // A User that already carries this UID is a concurrent request's creation.
    const userByEmail = await usersIncludingDestroyed.findBy({ email: identity.email })
    if (userByEmail) return userByEmail.firebaseUid === identity.uid ? userByEmail : null

    return await User.createOrFindBy({ firebaseUid: identity.uid }, { createWith: { email: identity.email } })
  }

  public static async verifyIdToken(token: string): Promise<DecodedIdToken> {
    this.initialize()

    const checkRevoked = true
    return await getAuth().verifyIdToken(token, checkRevoked)
  }

  private static async identityFromBearerToken(
    authorizationHeader: string | undefined,
  ): Promise<FirebaseIdentity | null> {
    const [scheme, token] = authorizationHeader?.split(' ') ?? []
    if (scheme !== 'Bearer' || !token) return null

    try {
      const decodedToken = await this.verifyIdToken(token)
      if (!decodedToken.email || !decodedToken.email_verified) return null

      return { uid: decodedToken.uid, email: decodedToken.email }
    } catch (error) {
      if (!(error instanceof FirebaseAuthError && REFUSED_TOKEN_ERROR_CODES.includes(error.code))) throw error
      return null
    }
  }

  private static async reconcileEmail(user: User, email: string): Promise<User | null> {
    if (user.email === email) return user
    if (await User.removeDefaultScope('dream:SoftDelete').where({ email }).exists()) return null

    await user.update({ email })
    return user
  }

  private static initialize() {
    // firebase-admin accepts unsigned tokens when this is set
    if (
      AppEnv.string('FIREBASE_AUTH_EMULATOR_HOST', { optional: true }) &&
      !(AppEnv.isTest || AppEnv.isDevelopment)
    )
      throw new Error('FIREBASE_AUTH_EMULATOR_HOST may only be set in test or development')

    if (getApps().length === 0) initializeApp({ projectId: AppEnv.string('FIREBASE_PROJECT_ID') })
  }
}
