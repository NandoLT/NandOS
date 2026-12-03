import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NandwinampWindow } from './NandwinampWindow'

const createUrl = vi.fn((file: File) => `blob:${file.name}`)
const revokeUrl = vi.fn()
const track = (name: string, type = 'audio/wav') => new File(['sample'], name, { type })
const button = (name: string) => screen.getByRole('button', { name })

function open() {
  const view = render(<NandwinampWindow />)
  const audio = view.container.querySelector('audio')!
  const add = (...files: File[]) => fireEvent.change(screen.getByLabelText('Archivos de audio'), { target: { files } })
  return { ...view, audio, add }
}

beforeEach(() => {
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createUrl
    static revokeObjectURL = revokeUrl
  })
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

describe('Nandwinamp', () => {
  it('queues local audio without autoplay and revokes each source when replaced or closed', () => {
    const { audio, add, unmount } = open()
    add(track('Primera.wav'), track('Segunda.MP3', ''), track('Vídeo.mp4', 'video/mp4'))
    expect(audio).toHaveAttribute('src', 'blob:Primera.wav')
    expect(audio.play).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('Se han omitido archivos')
    expect(within(screen.getByRole('region', { name: 'Lista de reproducción' })).getAllByRole('listitem')).toHaveLength(2)
    fireEvent.click(button('Pista siguiente'))
    expect(audio).toHaveAttribute('src', 'blob:Segunda.MP3')
    expect(revokeUrl).toHaveBeenCalledWith('blob:Primera.wav')
    unmount()
    expect(audio.pause).toHaveBeenCalled()
    expect(audio).not.toHaveAttribute('src')
    expect(revokeUrl).toHaveBeenCalledWith('blob:Segunda.MP3')
  })

  it('advances at the end and only wraps the list if repetition is enabled', () => {
    const { audio, add } = open()
    add(track('Primera.wav'), track('Segunda.wav'))
    vi.spyOn(audio, 'ended', 'get').mockReturnValue(true)
    fireEvent.ended(audio)
    expect(button('Segunda.wav')).toHaveAttribute('aria-current', 'true')
    expect(audio.play).toHaveBeenCalledTimes(1)
    fireEvent.ended(audio)
    expect(audio.play).toHaveBeenCalledTimes(1)
    fireEvent.click(button('Repetir lista'))
    fireEvent.ended(audio)
    expect(button('Primera.wav')).toHaveAttribute('aria-current', 'true')
    expect(audio.play).toHaveBeenCalledTimes(2)
  })

  it('ignores a stale rejected playback after selecting another track and can clear the queue', async () => {
    const { audio, add } = open()
    add(track('Primera.wav'), track('Segunda.wav'))
    let reject!: (reason: unknown) => void
    vi.mocked(audio.play).mockReturnValueOnce(new Promise((_, fail) => { reject = fail }))
    fireEvent.click(button('Reproducir'))
    fireEvent.click(button('Segunda.wav'))
    await act(async () => reject(new DOMException('Aborted', 'AbortError')))
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(audio).toHaveAttribute('src', 'blob:Segunda.wav')
    fireEvent.click(button('Archivo'))
    fireEvent.click(button('Vaciar lista'))
    expect(button('Reproducir')).toBeDisabled()
    expect(audio).not.toHaveAttribute('src')
    expect(revokeUrl).toHaveBeenCalledWith('blob:Segunda.wav')
  })
})
