import { OpenAPI } from '@rvoh/psychic'
import { CurrentUserSerializer } from '#serializers/CurrentUserSerializer.js'
import VisitorV1BaseController from './BaseController.js'

const openApiTags = ['v1-sign-up']

export default class VisitorV1SignUpController extends VisitorV1BaseController {
  @OpenAPI(CurrentUserSerializer, {
    status: 201,
    tags: openApiTags,
    description: 'Provision the current Firebase-authenticated user and record terms-of-service consent',
    fastJsonStringify: true,
  })
  public async create() {
    if (!this.currentUser) return this.unauthorized()

    await this.currentUser.acceptCurrentTermsOfService()
    this.created(CurrentUserSerializer(this.currentUser))
  }
}
