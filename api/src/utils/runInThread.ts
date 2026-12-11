import { availableParallelism } from 'node:os'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Piscina } from 'piscina'

export class ThreadPoolFullError extends Error {}

// Leave a core for the main thread, which serves every other request
const MAX_THREADS = Math.max(1, availableParallelism() - 1)

// Enough to ride out a burst. Beyond this, refusing work beats making everyone wait
const MAX_QUEUED = MAX_THREADS * 2

let sharedPool: Piscina | undefined

/**
 * Runs the default export of a file in `src/app/threads` in a worker thread, so that CPU-bound work
 * does not stop this process from answering other requests.
 *
 * Use it only when the caller is waiting for the answer. Work that can finish later belongs in a
 * backgrounded service. Neither helps with I/O, which already leaves the main thread free.
 *
 * ```ts
 * import type findSleuthPlan from '#src/app/threads/findSleuthPlan.js'
 *
 * await runInThread<typeof findSleuthPlan>('findSleuthPlan', input, { timeoutMs: 5000 })
 * ```
 *
 * @param threadFile - the file's name, without its extension
 * @param input - copied to the thread, so it must be plain data (no Dream models)
 * @param timeoutMs - how long to wait, including time spent queued, before stopping the thread
 * @throws ThreadPoolFullError when every thread is busy and the queue is full
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function runInThread<ThreadFunction extends (input: any) => unknown>(
  threadFile: string,
  input: Parameters<ThreadFunction>[0],
  { timeoutMs }: { timeoutMs: number },
): Promise<Awaited<ReturnType<ThreadFunction>>> {
  const pool = threadPool()

  // Not left to Piscina's own `maxQueue` option, which ignores tasks that have a signal (as of 5.4.0)
  if (pool.queueSize >= MAX_QUEUED) throw new ThreadPoolFullError('every thread is busy')

  return (await pool.run(input, {
    filename: threadFileUrl(threadFile),
    signal: AbortSignal.timeout(timeoutMs),
  })) as Awaited<ReturnType<ThreadFunction>>
}

// Created on first use, because the console and every `psy` command load the app too, and most never
// need a thread. One pool serves the whole process, since separate pools would compete for its cores.
//
// Nothing closes it: idle threads do not keep the process alive, and Psychic runs `server:shutdown`
// hooks before in-flight requests finish, so closing it there would fail the requests still using it.
function threadPool() {
  return (sharedPool ??= new Piscina({
    // At least 1: with 0, stopping every running thread leaves nothing to work through the queue
    minThreads: 1,
    maxThreads: MAX_THREADS,
    idleTimeout: 60_000,
    // By default, queued tasks that have a signal run out of order (as of 5.4.0)
    stricterFIFO: true,
  }))
}

// Thread files are .ts under tsx and Vitest, and .js in a build, just as this file is
function threadFileUrl(threadFile: string) {
  const extension = extname(fileURLToPath(import.meta.url))
  return new URL(`../app/threads/${threadFile}${extension}`, import.meta.url).href
}
