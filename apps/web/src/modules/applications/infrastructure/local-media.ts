const audioExtensions = ['mp3', 'wav', 'flac', 'ogg', 'oga', 'opus', 'm4a', 'aac', 'aif', 'aiff', 'weba']
const videoExtensions = ['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv', 'avi', 'mpg', 'mpeg']

export const audioFileAccept = ['audio/*', ...audioExtensions.map((ext) => `.${ext}`)].join(',')
export const mediaFileAccept = [audioFileAccept, 'video/*', ...videoExtensions.map((ext) => `.${ext}`)].join(',')

export function localMediaKind(file: File): 'audio' | 'video' | null {
  if (file.type.startsWith('audio/')) return 'audio'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type && file.type !== 'application/octet-stream' && file.type !== 'application/ogg') return null
  const extension = file.name.split('.').at(-1)?.toLowerCase()
  if (!extension) return null
  if (audioExtensions.includes(extension)) return 'audio'
  if (videoExtensions.includes(extension)) return 'video'
  return null
}

export function releaseLocalMedia(media: HTMLMediaElement | null, url: string | null) {
  if (media?.hasAttribute('src')) {
    media.pause()
    media.removeAttribute('src')
    media.load()
  }
  if (url) URL.revokeObjectURL(url)
}
