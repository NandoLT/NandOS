import { useEffect, useRef, useState } from 'react'
import styled from '@emotion/styled'
import { AppMenuBar } from '../../../shared/ui/AppMenuBar'
import { localMediaKind, mediaFileAccept, releaseLocalMedia } from '../infrastructure/local-media'

const Player = styled.div`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto auto;
  height: 100%;
  min-width: 0;
  background: #d3dae4;
  color: #141d2a;
  font: 12px/1.35 Arial, sans-serif;

  button:focus-visible { outline: 2px solid #ffd56c; outline-offset: -3px; }
`

const Screen = styled.div`
  position: relative;
  min-height: 0;
  margin: 6px 6px 0;
  overflow: hidden;
  border: 2px inset #b8c5d5;
  background: #0c1220;
  color: #e7f2ff;

  video { display: block; width: 100%; height: 100%; object-fit: contain; background: #0a101b; }
  video:not([src]) { visibility: hidden; }
`

const Empty = styled.div`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 8px;
  overflow: auto;
  text-align: center;
  background: radial-gradient(ellipse at 50% 25%, #2a5c92, #14253e 60%, #0c1220);

  h2 { margin: 6px 0; font-size: clamp(16px, 3vw, 23px); }
  p { margin: 4px 0 10px; }
`

const AudioCover = styled.div`
  position: absolute;
  inset: 0 0 44px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 5px;
  overflow: hidden;
  pointer-events: none;
  background: radial-gradient(ellipse, #234a74, transparent 70%);
  color: #d6e8ff;
  font-size: 11px;
  letter-spacing: .12em;
  text-transform: uppercase;
`

const Button = styled.button`
  flex: none;
  min-height: 26px;
  padding: 3px 8px;
  border: 2px outset #b3c9e2;
  background: linear-gradient(#365c8c, #1a365a);
  color: #f3f8ff;
  font: inherit;
  cursor: pointer;
  &:active { border-style: inset; }
`

const FileBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 5px 6px;
  background: linear-gradient(#e9f0f7, #c0ccdc);
  strong { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`

const Notice = styled.p`
  margin: 0;
  padding: 5px 7px;
  border-top: 1px solid #aeb9ca;
  color: #72252a;
  overflow-wrap: anywhere;
  &:empty { position: absolute; width: 1px; height: 1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); }
`

function MediaMark({ audio = false }: { audio?: boolean }) {
  return <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#192d48" stroke="#92c8ef" strokeWidth="2" />
    <circle cx="24" cy="24" r="16" fill="#3269a3" stroke="#5fa3d4" />
    <path d={audio ? 'M22 30V16l11-2v5l-8 2v10c0 3-3 5-6 5-3 0-5-2-4-4 1-3 4-4 7-2Z' : 'm19 13 16 11-16 11Z'} fill="#f3f8ff" />
  </svg>
}

export function MediaPlayerWindow({ minimized }: { minimized: boolean }) {
  const picker = useRef<HTMLInputElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const playbackButton = useRef<HTMLButtonElement>(null)
  const focusPlayback = useRef(false)
  const active = useRef({ url: null as string | null })
  const [file, setFile] = useState<{ name: string; kind: 'audio' | 'video' } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const element = video.current
    const source = active.current
    return () => {
      releaseLocalMedia(element, source.url)
      source.url = null
    }
  }, [])

  useEffect(() => {
    if (minimized && video.current?.hasAttribute('src')) video.current.pause()
  }, [minimized])
  useEffect(() => {
    if (!focusPlayback.current || !file) return
    focusPlayback.current = false
    playbackButton.current?.focus({ preventScroll: true })
  }, [file])

  const openFiles = () => picker.current?.click()
  const reportFailure = () => setMessage('No se puede reproducir este archivo. Prueba otro formato compatible con tu navegador.')
  const clearFile = () => {
    releaseLocalMedia(video.current, active.current.url)
    active.current.url = null
    setFile(null)
    setPlaying(false)
    setMessage('')
  }
  const selectFile = (selected: File) => {
    const kind = localMediaKind(selected)
    if (!kind) {
      setMessage('Selecciona un archivo de vídeo o audio.')
      return
    }
    const element = video.current
    if (!element) return
    const url = URL.createObjectURL(selected)
    releaseLocalMedia(element, active.current.url)
    active.current.url = url
    focusPlayback.current = file === null
    setFile({ name: selected.name, kind })
    setPlaying(false)
    setMessage('')
    element.src = url
  }
  const togglePlayback = () => {
    const element = video.current
    const url = active.current.url
    if (!element || !url) return
    if (!element.paused) {
      element.pause()
      return
    }
    setMessage('')
    void element.play().catch((error: unknown) => {
      if (url !== active.current.url || (error instanceof DOMException && error.name === 'AbortError')) return
      reportFailure()
    })
  }

  return <Player>
    <input ref={picker} type="file" hidden accept={mediaFileAccept} aria-label="Archivo de vídeo o audio"
      onChange={(event) => {
        const selected = event.currentTarget.files?.[0]
        event.currentTarget.value = ''
        if (selected) selectFile(selected)
      }} />
    <AppMenuBar label="Menús de NandOS Media Player" menus={[{ name: 'Archivo', commands: [
      { label: 'Abrir archivo…', run: openFiles },
      { label: 'Quitar archivo', run: clearFile, disabled: !file },
    ] }]} />
    <Screen>
      <video ref={video} controls playsInline preload="metadata"
        aria-label={file ? `Reproducción: ${file.name}` : 'Reproducción multimedia'}
        onLoadedMetadata={(event) => {
          const kind = event.currentTarget.videoWidth > 0 ? 'video' : 'audio'
          setFile((current) => current && current.kind !== kind ? { ...current, kind } : current)
        }}
        onPlay={() => setPlaying(video.current?.paused === false)}
        onPause={() => setPlaying(video.current?.paused === false)}
        onEnded={() => setPlaying(false)}
        onError={(event) => {
          if (active.current.url && event.currentTarget.error) reportFailure()
        }} />
      {file?.kind === 'audio' && <AudioCover aria-hidden="true"><MediaMark audio />Audio</AudioCover>}
      {!file && <Empty><div>
        <MediaMark />
        <h2>NandOS Media Player</h2>
        <p>Reproduce un vídeo o un audio de tu dispositivo.</p>
        <Button type="button" onClick={openFiles}>Abrir archivo</Button>
      </div></Empty>}
    </Screen>
    {file && <FileBar>
      <Button ref={playbackButton} type="button" onClick={togglePlayback}>{playing ? 'Pausar' : 'Reproducir'}</Button>
      <Button type="button" onClick={openFiles}>Abrir otro…</Button>
      <strong title={file.name}>{file.name}</strong>
    </FileBar>}
    <Notice role="status">{message}</Notice>
  </Player>
}
