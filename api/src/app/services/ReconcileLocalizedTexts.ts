import Host from '#models/Host.js'
import LocalizedText from '#models/LocalizedText.js'
import Place from '#models/Place.js'
import Room from '#models/Room.js'
import { type LocalesEnum } from '#src/types/db.js'
import { DEFAULT_LOCALE } from '#src/utils/i18n.js'
import { Dream, DreamTransaction } from '@rvoh/dream'

export type LocalizedTextParams = Partial<{
  locale: LocalesEnum
  title: string | null
  markdown: string | null
}>

export default class ReconcileLocalizedTexts {
  public static readonly MISSING_DEFAULT_TEXT_ERRORS = {
    localizedTexts: [`must include a ${DEFAULT_LOCALE} title and description`],
  }

  // The default locale's title and description must always be provided, since Visitor reads fall
  // back to it when a requested locale has no text
  public static hasDefaultText(localizedTexts: LocalizedTextParams[]) {
    const defaultText = localizedTexts.find(text => text.locale === DEFAULT_LOCALE)
    return !!defaultText?.title && !!defaultText.markdown
  }

  // Upserts each provided locale's text through the owning Host, Place or Room, and (with
  // removeMissing) removes non-default locales the localizable no longer provides. The default
  // locale is always retained. Ownership is already proven by loading the localizable through the
  // current Host, so this performs no separate reverse-lookup authorization.
  public static async call(
    localizable: Host | Place | Room,
    localizedTexts: LocalizedTextParams[],
    txn: DreamTransaction<Dream>,
    { removeMissing = false }: { removeMissing?: boolean } = {},
  ) {
    for (const { locale, title, markdown } of localizedTexts) {
      if (!locale) continue

      await LocalizedText.txn(txn).updateOrCreateBy({ localizable, locale }, { with: { title, markdown } })
    }

    if (!removeMissing) return

    const providedLocales = localizedTexts.flatMap(({ locale }) => (locale ? [locale] : []))
    await localizable
      .txn(txn)
      .destroyAssociation('localizedTexts', { andNot: { locale: [DEFAULT_LOCALE, ...providedLocales] } })
  }
}
