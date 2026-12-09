import { DateTime } from '@rvoh/dream'
import { OpenAPI } from '@rvoh/psychic'
import { DreamParamSafeColumnNames } from '@rvoh/dream/types'
import { pgErrorType } from '@rvoh/dream/errors'
import ApplicationModel from '#models/ApplicationModel.js'
import Host from '#models/Host.js'
import LocalizedText from '#models/LocalizedText.js'
import V1BaseController from './BaseController.js'
import { localizedTextParams, localizedTextsRequestBody } from '#controllers/helpers/localizedTextsRequest.js'
import ReconcileLocalizedTexts from '#services/ReconcileLocalizedTexts.js'

const openApiTags = ['host']

const paramSafeColumns: DreamParamSafeColumnNames<Host>[] = ['legalName']

export default class V1HostController extends V1BaseController {
  @OpenAPI(Host, {
    status: 200,
    tags: openApiTags,
    description: "Fetch the current User's Host",
    fastJsonStringify: true,
  })
  public async show() {
    this.ok(await this.host())
  }

  @OpenAPI(Host, {
    status: 201,
    tags: openApiTags,
    description: 'Create the Host for the current User, with multi-locale profile text',
    fastJsonStringify: true,
    requestBody: {
      params: paramSafeColumns,
      combining: localizedTextsRequestBody,
      required: paramSafeColumns,
    },
  })
  public async create() {
    const hostParams = this.extractParams(Host, paramSafeColumns)
    const localizedTexts = this.extractLocalizedTexts()

    if (!ReconcileLocalizedTexts.hasDefaultText(localizedTexts))
      return this.badRequest({ errors: ReconcileLocalizedTexts.MISSING_DEFAULT_TEXT_ERRORS })

    let host: Host

    try {
      host = await ApplicationModel.transaction(async txn => {
        const host = await this.currentUser.txn(txn).createAssociation('host', {
          ...hostParams,
          // recorded by the server when the Host is created; a client-supplied
          // timestamp would not be a trustworthy record of the agreement
          signedHostAgreementAt: DateTime.now(),
        })
        await ReconcileLocalizedTexts.call(host, localizedTexts, txn)
        return host
      })
    } catch (error) {
      // a User has at most one live Host
      if (pgErrorType(error) !== 'UNIQUE_VIOLATION') throw error
      return this.conflict('You are already a host')
    }

    host = await host.loadFor('default').execute()
    this.created(host)
  }

  @OpenAPI(Host, {
    status: 204,
    tags: openApiTags,
    description: 'Update the current Host, adding or removing non-default profile locales',
    fastJsonStringify: true,
    requestBody: {
      params: paramSafeColumns,
      combining: localizedTextsRequestBody,
    },
  })
  public async update() {
    const host = await this.host()
    const hostParams = this.extractParams(Host, paramSafeColumns)
    const localizedTexts = this.extractLocalizedTexts()

    await ApplicationModel.transaction(async txn => {
      await host.txn(txn).update(hostParams)
      await ReconcileLocalizedTexts.call(host, localizedTexts, txn, { removeMissing: true })
    })

    this.noContent()
  }

  private extractLocalizedTexts() {
    return this.extractParams(LocalizedText, localizedTextParams, {
      key: 'localizedTexts',
      array: true,
    })
  }

  private async host() {
    return await this.currentUser.associationQuery('host').preloadFor('default').firstOrFail()
  }
}
