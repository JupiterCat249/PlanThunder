import type { ReactNode, SVGProps } from 'react'

export type IconName =
  | 'home'
  | 'chart'
  | 'list'
  | 'settings'
  | 'play'
  | 'plus'
  | 'x'
  | 'download'
  | 'upload'
  | 'shield'
  | 'trash'
  | 'clock'

const glyphs: Record<IconName, ReactNode> = {
  home: <path d="M4 10.5 12 3l8 7.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  chart: (
    <>
      <path d="M3 20h18" />
      <path d="M6.5 20v-6" />
      <path d="M11.5 20V8" />
      <path d="M16.5 20v-9" />
    </>
  ),
  list: (
    <>
      <path d="M8.5 6h12M8.5 12h12M8.5 18h12" />
      <circle cx="3.8" cy="6" r="1" />
      <circle cx="3.8" cy="12" r="1" />
      <circle cx="3.8" cy="18" r="1" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h9M19 7h1M4 17h4M14 17h6" />
      <circle cx="16" cy="7" r="2.2" />
      <circle cx="11" cy="17" r="2.2" />
    </>
  ),
  play: <path d="M8 5.5 18.5 12 8 18.5z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  download: <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />,
  upload: <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19h14" />,
  shield: <path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z" />,
  trash: <path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
}

export function Icon({
  name,
  className,
  ...rest
}: { name: IconName; className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {glyphs[name]}
    </svg>
  )
}
