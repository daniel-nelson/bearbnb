import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { postV1Host } from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { localizedTextsFrom } from '../../lib/localizedTexts'
import { Button } from '../Button'
import { CheckboxField, TextField } from '../Field'
import { Notice } from '../Notice'
import { LocalizedTextFields } from './LocalizedTextFields'

export function HostOnboarding() {
  const queryClient = useQueryClient()
  const createHost = useMutation({
    mutationFn: (form: FormData) =>
      postV1Host({
        body: {
          legalName: String(form.get('legalName')),
          localizedTexts: localizedTextsFrom(form),
        },
        throwOnError: true,
      }),
    // once the Host exists, the layout shows the host pages instead
    onSuccess: () => queryClient.invalidateQueries({ queryKey: hostQueries.all }),
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    createHost.mutate(new FormData(event.currentTarget))
  }

  return (
    <section className="border-line max-w-2xl border bg-white p-6">
      <h2 className="text-2xl font-semibold">Become a host</h2>
      <p className="text-muted mt-2 text-sm">Set up your hosting profile before adding your first place.</p>

      <form className="mt-6 space-y-5" onSubmit={submit}>
        <TextField id="legal-name" label="Legal name" name="legalName" required />
        <LocalizedTextFields />
        {/* the API records when the Host is created, which is when the agreement is signed */}
        <CheckboxField id="host-agreement" label="I accept the BearBnB host agreement." required />
        <Button className="w-full" disabled={createHost.isPending} type="submit">
          {createHost.isPending ? 'Setting up...' : 'Create hosting profile'}
        </Button>
        {createHost.isError && (
          <Notice tone="error">We could not create your hosting profile. Please try again.</Notice>
        )}
      </form>
    </section>
  )
}
