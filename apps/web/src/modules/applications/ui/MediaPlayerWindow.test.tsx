import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MediaPlayerWindow } from './MediaPlayerWindow'

const createUrl = vi.fn((file: File) => `blob:${file.name}`)
const revokeUrl = vi.fn()
const localFile = (name: string, type = '') => new File(['sample'], name, { type })

function open() {
  const view = render(<MediaPlayerWindow minimized={false} />)
  const video = view.container.querySelector('video')!
  const select = (file: File) => fireEvent.change(screen.getByLabelText('Archivo de vídeo o audio'), { target: { files: [file] } })
  return { ...view, video, select }
}

beforeEach(() => {
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createUrl
    static revokeObjectURL = revokeUrl
  })
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

describe('NandOS Media Player', () => {
  it('replaces video with local audio without keeping the old URL and frees the audio on close', () => {
    const { video, select, unmount } = open()
    select(localFile('clip.webm', 'video/webm'))
    expect(video).toHaveAttribute('src', 'blob:clip.webm')
    expect(screen.getByRole('button', { name: 'Reproducir' })).toHaveFocus()
    select(localFile('tema.WAV'))
    expect(video).toHaveAttribute('src', 'blob:tema.WAV')
    expect(screen.getByText('Audio')).toBeInTheDocument()
    expect(revokeUrl).toHaveBeenCalledWith('blob:clip.webm')
    unmount()
    expect(video).not.toHaveAttribute('src')
    expect(revokeUrl).toHaveBeenCalledWith('blob:tema.WAV')
  })

  it('pauses on minimize and keeps the selected source and position when restored', () => {
    const { video, select, rerender } = open()
    select(localFile('clip.mp4', 'video/mp4'))
    video.currentTime = 3
    rerender(<MediaPlayerWindow minimized />)
    expect(video.pause).toHaveBeenCalledTimes(1)
    rerender(<MediaPlayerWindow minimized={false} />)
    expect(video).toHaveAttribute('src', 'blob:clip.mp4')
    expect(video.currentTime).toBe(3)
    expect(revokeUrl).not.toHaveBeenCalled()
  })

  it('rejects a non-media file without losing the source and lets the user remove the active file', () => {
    const { video, select } = open()
    select(localFile('clip.webm', 'video/webm'))
    select(localFile('página.html', 'text/html'))
    expect(screen.getByRole('status')).toHaveTextContent('Selecciona un archivo de vídeo o audio.')
    expect(video).toHaveAttribute('src', 'blob:clip.webm')
    fireEvent.click(screen.getByRole('button', { name: 'Archivo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Quitar archivo' }))
    expect(video).not.toHaveAttribute('src')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(revokeUrl).toHaveBeenCalledWith('blob:clip.webm')
  })
})
