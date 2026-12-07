import { useRef } from 'react'
import styled from '@emotion/styled'
import { AppMenuBar } from '../../../shared/ui/AppMenuBar'
import { useAudioPlaylist } from '../application/useAudioPlaylist'
import { audioFileAccept } from '../infrastructure/local-media'

const Player = styled.div`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  height: 100%;
  min-width: 0;
  background: #222738;
  color: #e9ebf5;
  font: 12px/1.35 Arial, sans-serif;

  button:focus-visible, input:focus-visible {
    outline: 2px solid #e7aa56;
    outline-offset: -2px;
  }
`

const Main = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
  overflow: auto;
  padding: 8px;
`

const Display = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 4px 10px;
  min-width: 0;
  padding: 7px 8px;
  border: 2px inset #646d84;
  background: #10150e;
  color: #b7ee86;
  font-family: var(--os-mono, monospace);

  .brand { grid-column: 1 / -1; color: #f3ac52; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; }
  .clock { font-size: 25px; line-height: 1; font-variant-numeric: tabular-nums; }
  .details { min-width: 0; }
  .track { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .state { color: #c1ccbc; font-size: 10px; text-transform: uppercase; }
`

const Button = styled.button`
  min-width: 0;
  min-height: 27px;
  padding: 2px 6px;
  border: 2px outset #777e91;
  background: linear-gradient(#535b73, #333b51);
  color: #f1f3fc;
  font: inherit;
  cursor: pointer;
  &:active:not(:disabled), &[aria-pressed='true'] { border-style: inset; background: #252d40; color: #f6bf66; }
  &:disabled { color: #a7aec0; cursor: default; }
`

const Controls = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  svg { display: block; width: 15px; height: 15px; margin: auto; }
`

const Slider = styled.input`
  min-width: 0;
  min-height: 24px;
  width: 100%;
  height: 24px;
  margin: 0;
  accent-color: #efb25c;
`

const Volume = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) 36px;
  align-items: center;
  gap: 7px;
  span { text-align: right; font-variant-numeric: tabular-nums; }
  small { grid-column: 2 / -1; color: #d7ddf1; }
`

const Playlist = styled.section`
  display: flex;
  flex-direction: column;
  flex: 1 0 100px;
  min-height: 100px;
  border: 2px inset #616b86;
  background: #111724;
  header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px; padding: 5px 6px; background: #30384e; }
  h2 { margin: 0; font-size: 11px; letter-spacing: .07em; text-transform: uppercase; }
  ul { flex: 1; overflow: auto; margin: 0; padding: 0; list-style: none; }
  li button {
    display: grid; grid-template-columns: 2.5ch minmax(0, 1fr); gap: 6px;
    width: 100%; min-height: 28px; padding: 5px 6px; border: 0; background: transparent;
    color: #d7ddf1; font: inherit; text-align: left; cursor: pointer;
  }
  li button:hover { background: #28334d; }
  li button[aria-current='true'] { background: #354769; color: #f6d79e; }
  li button span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  p { margin: 7px; color: #cbd2e5; }
`

const Notice = styled.p`
  margin: 0;
  color: #ffd297;
  overflow-wrap: anywhere;
  &:empty { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
`

const icons = {
  previous: 'M2 3h2v10H2zm12 0v10L5 8z',
  play: 'M4 2l10 6-10 6z',
  pause: 'M4 3h3v10H4zm5 0h3v10H9z',
  stop: 'M3 3h10v10H3z',
  next: 'M12 3h2v10h-2zM2 3l9 5-9 5z',
  open: 'M2 11h12v2H2zm6-9 6 7H2z',
}

function clock(seconds: number) {
  const time = Math.floor(seconds)
  return `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`
}

function TransportButton({ icon, label, onClick, disabled }: {
  icon: keyof typeof icons
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return <Button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d={icons[icon]} /></svg>
  </Button>
}

export function NandwinampWindow() {
  const audio = useRef<HTMLAudioElement>(null)
  const player = useAudioPlaylist(audio)
  const picker = useRef<HTMLInputElement>(null)
  const selected = player.selected ?? -1
  const hasTrack = selected >= 0
  const track = player.tracks[selected]?.file.name
  const openFiles = () => picker.current?.click()

  return <Player aria-label="Reproductor de audio">
    <audio ref={audio} preload="metadata" {...player.mediaEvents} />
    <input ref={picker} type="file" hidden multiple accept={audioFileAccept} aria-label="Archivos de audio"
      onChange={(event) => {
        player.addFiles(Array.from(event.currentTarget.files ?? []))
        event.currentTarget.value = ''
      }} />
    <AppMenuBar label="Menús de Nandwinamp" menus={[{ name: 'Archivo', commands: [
      { label: 'Añadir archivos…', run: openFiles },
      { label: 'Vaciar lista', run: player.clear, disabled: !hasTrack },
    ] }]} />
    <Main>
      <Display>
        <strong className="brand">Nandwinamp</strong>
        <strong className="clock" aria-label="Tiempo transcurrido">{clock(player.elapsed)}</strong>
        <div className="details">
          <strong className="track" title={track}>{track ?? 'Sin pista seleccionada'}</strong>
          <span className="state">{player.playing ? 'Reproduciendo' : hasTrack ? 'En espera' : 'Audio digital'}
            {player.duration > 0 && ` · ${clock(player.duration)}`}</span>
        </div>
      </Display>
      <Slider type="range" min={0} max={player.duration || 1} step="any"
        value={Math.min(player.elapsed, player.duration)} disabled={!player.duration}
        aria-label="Posición de reproducción" aria-valuetext={clock(player.elapsed)}
        onChange={(event) => player.seek(event.currentTarget.valueAsNumber)} />
      <Controls role="group" aria-label="Controles de reproducción">
        <TransportButton icon="previous" label="Pista anterior" onClick={() => player.advance(-1, player.playing)}
          disabled={!hasTrack || (!player.repeat && selected === 0)} />
        <TransportButton icon={player.playing ? 'pause' : 'play'} label={player.playing ? 'Pausar' : 'Reproducir'}
          onClick={player.togglePlayback} disabled={!hasTrack} />
        <TransportButton icon="stop" label="Detener" onClick={player.stop} disabled={!hasTrack} />
        <TransportButton icon="next" label="Pista siguiente" onClick={() => player.advance(1, player.playing)}
          disabled={!hasTrack || (!player.repeat && selected === player.tracks.length - 1)} />
        <TransportButton icon="open" label="Añadir archivos de audio" onClick={openFiles} />
      </Controls>
      <Volume>
        <Button type="button" aria-pressed={player.muted} onClick={player.toggleMuted}>Silencio</Button>
        {player.adjustableVolume ? <>
          <Slider type="range" min={0} max={100} value={Math.round(player.volume * 100)} aria-label="Volumen"
            disabled={!hasTrack} onChange={(event) => player.changeVolume(event.currentTarget.valueAsNumber / 100)} />
          <span aria-hidden="true">{Math.round(player.volume * 100)}%</span>
        </> : <small>Ajusta el volumen en tu dispositivo.</small>}
      </Volume>
      <Notice role="status">{player.message}</Notice>
      <Playlist aria-label="Lista de reproducción">
        <header><h2>Lista · {player.tracks.length}</h2>
          <Button type="button" aria-pressed={player.repeat} onClick={player.toggleRepeat}>Repetir lista</Button></header>
        {hasTrack ? <ul>
          {player.tracks.map(({ id, file }, index) => <li key={id}>
            <button type="button" aria-current={index === selected ? 'true' : undefined}
              title={file.name} onClick={() => player.selectTrack(index)}>
              <span aria-hidden="true">{index + 1}.</span><span>{file.name}</span>
            </button>
          </li>)}
        </ul> : <p>Añade archivos de audio de tu dispositivo para empezar.</p>}
      </Playlist>
    </Main>
  </Player>
}
