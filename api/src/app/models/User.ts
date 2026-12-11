import { CURRENT_TOS_VERSION } from '#conf/termsOfService.js'
import { DateTime, Decorators, Dream, DreamTransaction, SoftDelete } from '@rvoh/dream'
import { DreamColumn } from '@rvoh/dream/types'
import ApplicationModel from '#models/ApplicationModel.js'
import Guest from '#models/Guest.js'
import Host from '#models/Host.js'

const deco = new Decorators<typeof User>()

@SoftDelete()
export default class User extends ApplicationModel {
  public override get table() {
    return 'users' as const
  }

  public id: DreamColumn<User, 'id'>
  public email: DreamColumn<User, 'email'>
  public firebaseUid: DreamColumn<User, 'firebaseUid'>
  public tosAcceptedAt: DreamColumn<User, 'tosAcceptedAt'>
  public tosVersion: DreamColumn<User, 'tosVersion'>
  public createdAt: DreamColumn<User, 'createdAt'>
  public updatedAt: DreamColumn<User, 'updatedAt'>
  public deletedAt: DreamColumn<User, 'deletedAt'>

  @deco.Encrypted()
  public phone: DreamColumn<User, 'phone'>

  /**
   * Whether this User has accepted the terms of service version currently in
   * force. Provisioning a User (from a bearer token on any request) does not
   * record consent, so this is false until they accept through sign-up.
   */
  public get hasCurrentTermsOfServiceConsent(): boolean {
    return this.tosAcceptedAt !== null && this.tosVersion === CURRENT_TOS_VERSION
  }

  // keeps the original acceptance time when the current terms were already accepted
  public async acceptCurrentTermsOfService(this: User) {
    if (this.hasCurrentTermsOfServiceConsent) return

    await this.update({ tosAcceptedAt: DateTime.now(), tosVersion: CURRENT_TOS_VERSION })
  }

  @deco.AfterCreate()
  public async createGuest(this: User, txn: DreamTransaction<Dream> | null) {
    this.guest = await this.txn(txn).createAssociation('guest')
  }

  @deco.HasOne('Guest', { dependent: 'destroy' })
  public guest: Guest

  @deco.HasOne('Host', { dependent: 'destroy' })
  public host: Host
}
