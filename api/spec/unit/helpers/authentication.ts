import AppEnv from '#conf/AppEnv.js'
import User from '#models/User.js'
import FirebaseAuth from '#services/FirebaseAuth.js'
import { Dream } from '@rvoh/dream'
import { Encrypt } from '@rvoh/dream/utils'
import { PsychicServer } from '@rvoh/psychic'
import { AuthErrorCode, DecodedIdToken, FirebaseAuthError } from 'firebase-admin/auth'
import { OpenapiRequestBody, OpenapiRequestQuery, OpenapiSpecRequest } from '@rvoh/psychic-spec-helpers'
import { paths as OpenapiPaths } from '#src/types/openapi/tests.openapi.js'

export type SpecRequestType = Awaited<ReturnType<typeof session>>

export type RequestBody<HttpMethod extends 'get' | 'post' | 'patch' | 'delete', Uri> = OpenapiRequestBody<
  OpenapiPaths,
  HttpMethod,
  Uri
>

export type RequestQuery<HttpMethod extends 'get' | 'post' | 'patch' | 'delete', Uri> = OpenapiRequestQuery<
  OpenapiPaths,
  HttpMethod,
  Uri
>

async function userBearerToken(user: User): Promise<string> {
  const firebaseUid = user.firebaseUid ?? user.id
  if (!user.firebaseUid) await user.update({ firebaseUid })

  return firebaseBearerToken({ uid: firebaseUid, email: user.email })
}

const SPEC_FIREBASE_TOKEN_PREFIX = 'spec-firebase.'

/**
 * Returns a token for the given Firebase identity, and replaces Firebase's own
 * token verification (the boundary to the outside world) for the current example.
 * Any other token is refused the way Firebase refuses one.
 */
export function firebaseBearerToken({
  uid,
  email,
  emailVerified = true,
}: {
  uid: string
  email: string
  emailVerified?: boolean
}) {
  // eslint-disable-next-line @typescript-eslint/require-await
  vi.spyOn(FirebaseAuth, 'verifyIdToken').mockImplementation(async token => {
    if (!token.startsWith(SPEC_FIREBASE_TOKEN_PREFIX))
      throw new FirebaseAuthError({ code: AuthErrorCode.INVALID_ID_TOKEN, message: 'Invalid ID token.' })

    const encodedClaims = token.slice(SPEC_FIREBASE_TOKEN_PREFIX.length)
    return JSON.parse(Buffer.from(encodedClaims, 'base64url').toString()) as DecodedIdToken
  })

  const claims = JSON.stringify({ uid, email, email_verified: emailVerified })
  return `${SPEC_FIREBASE_TOKEN_PREFIX}${Buffer.from(claims).toString('base64url')}`
}

// eslint-disable-next-line @typescript-eslint/require-await
async function adminUserBearerToken(adminUser: Dream): Promise<string> {
  /**
   * The current authentication scheme is only for early development.
   * Replace with a production grade authentication scheme.
   */
  return Encrypt.encrypt(
    { adminUserId: adminUser.primaryKeyValue() as string },
    {
      algorithm: 'aes-256-gcm',
      key: AppEnv.string('APP_ENCRYPTION_KEY'),
    },
  )
}

// eslint-disable-next-line @typescript-eslint/require-await
async function internalUserBearerToken(internalUser: Dream): Promise<string> {
  /**
   * The current authentication scheme is only for early development.
   * Replace with a production grade authentication scheme.
   */
  return Encrypt.encrypt(
    { internalUserId: internalUser.primaryKeyValue() as string },
    {
      algorithm: 'aes-256-gcm',
      key: AppEnv.string('APP_ENCRYPTION_KEY'),
    },
  )
}

export async function session(user: Dream) {
  const request = new OpenapiSpecRequest<OpenapiPaths>()
  await request.init(PsychicServer)

  /** if using bearer-token authentication*/
  let bearerToken: string
  if (user instanceof User) {
    bearerToken = await userBearerToken(user)
  } else if (user.sanitizedConstructorName === 'InternalUser') {
    bearerToken = await internalUserBearerToken(user)
  } else {
    bearerToken = await adminUserBearerToken(user)
  }
  return request.setDefaultHeaders({ Authorization: `Bearer ${bearerToken}` })

  /** if using password authentication*/
  // const sessionPath = user instanceof User ? '/session' : '/admin/session'
  // return await request.session('post', sessionPath, 204, {
  //   data: {
  //     email: user.email,
  //     password: 'spec-user-password',
  //   },
  // })
}
