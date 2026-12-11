import { OpenAPI } from '@rvoh/psychic'
import V1GuestBaseController from './BaseController.js'

const openApiTags = ['v1-guest-sleuth-plan']

export default class V1GuestSleuthPlanController extends V1GuestBaseController {
  // @OpenAPI(<model, view model, or serializer>, {
  //   status: 200,
  //   tags: openApiTags,
  //   description: '<tbd>',
  //   fastJsonStringify: true,
  // })
  public async show() {}
}
