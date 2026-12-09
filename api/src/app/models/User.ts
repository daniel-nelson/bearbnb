import { Decorators, Dream, DreamTransaction, SoftDelete } from '@rvoh/dream'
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
  public createdAt: DreamColumn<User, 'createdAt'>
  public updatedAt: DreamColumn<User, 'updatedAt'>
  public deletedAt: DreamColumn<User, 'deletedAt'>

  @deco.Encrypted()
  public phone: DreamColumn<User, 'phone'>

  @deco.AfterCreate()
  public async createGuest(this: User, txn: DreamTransaction<Dream> | null) {
    this.guest = await this.txn(txn).createAssociation('guest')
  }

  @deco.HasOne('Guest', { dependent: 'destroy' })
  public guest: Guest

  @deco.HasOne('Host', { dependent: 'destroy' })
  public host: Host
}
