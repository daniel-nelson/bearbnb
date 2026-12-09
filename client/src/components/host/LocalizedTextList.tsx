import { LOCALE_NAMES, type LocalizedText } from '../../lib/localizedTexts'

export function LocalizedTextList({ localizedTexts }: { localizedTexts: LocalizedText[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {localizedTexts.map(text => (
        <li className="border-line border bg-white p-4" key={text.locale} lang={text.locale}>
          <p className="text-muted text-sm font-medium tracking-[0.12em] uppercase" lang="en">
            {LOCALE_NAMES[text.locale]}
          </p>
          <p className="mt-2 text-lg font-semibold break-words">{text.title}</p>
          <p className="text-ink-soft mt-2 break-words whitespace-pre-line">{text.markdown}</p>
        </li>
      ))}
    </ul>
  )
}
