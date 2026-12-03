import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

const audioExtensions = ['mp3', 'wav', 'flac', 'ogg', 'oga', 'opus', 'm4a', 'aac', 'aif', 'aiff', 'weba']
export const audioFileAccept = ['audio/*', ...audioExtensions.map((ext) => `.${ext}`)].join(',')

function isAudioFile(file: File) {
  if (file.type.startsWith('audio/')) return true
  const extension = file.name.split('.').at(-1)?.toLowerCase()
  const genericType = !file.type || file.type === 'application/octet-stream' || file.type === 'application/ogg'
  return Boolean(genericType && extension && audioExtensions.includes(extension))
}

function unload(audio: HTMLAudioElement | null, url: string | null) {
  if (audio?.hasAttribute('src')) {
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
  if (url) URL.revokeObjectURL(url)
}

export function useAudioPlaylist(audioRef: RefObject<HTMLAudioElement | null>) {
  const mediaSession = useRef({ url: null as string | null, attempt: 0 })
  const nextId = useRef(0)
  const [tracks, setTracks] = useState<{ id: number; file: File }[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [adjustableVolume, setAdjustableVolume] = useState(true)
  const [muted, setMuted] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const audio = audioRef.current
    const session = mediaSession.current
    return () => {
      session.attempt++
      const url = session.url
      session.url = null
      unload(audio, url)
    }
  }, [audioRef])

  const reportFailure = () => {
    setPlaying(false)
    setMessage('No se puede reproducir esta pista. Comprueba el formato o selecciona otra.')
  }

  const play = (audio: HTMLAudioElement) => {
    setMessage('')
    const attempt = ++mediaSession.current.attempt
    void audio.play().catch((error: unknown) => {
      if (attempt !== mediaSession.current.attempt) return
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setPlaying(false)
        setMessage('El navegador ha bloqueado la reproducción. Pulsa Reproducir para reintentar.')
      } else {
        reportFailure()
      }
    })
  }

  const loadTrack = (file: File, index: number, start: boolean) => {
    const audio = audioRef.current
    if (!audio) return
    const session = mediaSession.current
    session.attempt++
    const previous = session.url
    const url = URL.createObjectURL(file)
    session.url = url
    if (!previous) {
      // Some mobile browsers leave volume control to the device.
      const originalVolume = audio.volume
      const probe = originalVolume === .5 ? .25 : .5
      audio.volume = probe
      setAdjustableVolume(audio.volume === probe)
      audio.volume = originalVolume
    }
    setSelected(index)
    setElapsed(0)
    setDuration(0)
    setPlaying(false)
    setMessage('')
    audio.src = url
    audio.load()
    if (previous) URL.revokeObjectURL(previous)
    if (start) play(audio)
  }

  const addFiles = (files: File[]) => {
    const accepted = files.filter(isAudioFile)
    const additions = accepted.map((file) => ({ id: nextId.current++, file }))
    if (additions.length) setTracks((current) => [...current, ...additions])
    if (accepted.length && selected === null) loadTrack(accepted[0], tracks.length, false)
    if (accepted.length !== files.length) setMessage('Se han omitido archivos que no son de audio.')
  }

  const selectTrack = (index: number, start = true) => {
    const track = tracks[index]
    if (track) loadTrack(track.file, index, start)
  }

  const stop = () => {
    mediaSession.current.attempt++
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    if (audio.readyState > 0) audio.currentTime = 0
    setPlaying(false)
    setElapsed(0)
  }

  const togglePlayback = () => {
    const audio = audioRef.current
    if (!audio || selected === null) return
    if (audio.paused || audio.ended) {
      if (audio.ended) audio.currentTime = 0
      play(audio)
    } else {
      mediaSession.current.attempt++
      audio.pause()
    }
  }

  const advance = (offset: -1 | 1, start: boolean) => {
    if (selected === null) return
    const index = selected + offset
    if (index >= 0 && index < tracks.length) selectTrack(index, start)
    else if (repeat) selectTrack(offset > 0 ? 0 : tracks.length - 1, start)
  }

  const clear = () => {
    const session = mediaSession.current
    session.attempt++
    const url = session.url
    session.url = null
    unload(audioRef.current, url)
    setTracks([])
    setSelected(null)
    setPlaying(false)
    setElapsed(0)
    setDuration(0)
    setMessage('')
  }

  const seek = (seconds: number) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    audio.currentTime = seconds
    setElapsed(audio.currentTime)
  }

  const changeVolume = (level: number) => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = level
    setVolume(audio.volume)
  }

  const toggleMuted = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !audio.muted
    setMuted(audio.muted)
  }

  const mediaEvents = {
    onDurationChange: () => {
      const seconds = audioRef.current?.duration ?? 0
      setDuration(Number.isFinite(seconds) ? seconds : 0)
    },
    onTimeUpdate: () => setElapsed(audioRef.current?.currentTime ?? 0),
    onPlay: () => setPlaying(audioRef.current?.paused === false),
    onPause: () => setPlaying(audioRef.current?.paused === false),
    onEnded: () => {
      if (!audioRef.current?.ended) return
      setPlaying(false)
      advance(1, true)
    },
    onError: () => {
      if (mediaSession.current.url && audioRef.current?.error) reportFailure()
    },
  }

  return {
    mediaEvents, tracks, selected, playing, elapsed, duration, volume, adjustableVolume, muted, repeat, message,
    addFiles, selectTrack, togglePlayback, stop, advance, clear, seek, changeVolume, toggleMuted,
    toggleRepeat: () => setRepeat((current) => !current),
  }
}
