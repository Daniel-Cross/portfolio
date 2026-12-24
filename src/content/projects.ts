export type ProjectCard = {
  slug: string
  name: string
  status?: string
  text: string
  links: { label: string; href: string }[]
  banner?: { src: string; alt: string; fit?: 'top' | 'center' }
}

export const projects: ProjectCard[] = [
  {
    slug: 'polymarket',
    name: 'Polymarket Trading Bot',
    status: 'Live experiment',
    text: 'A bot that places bids on both sides of sports prediction markets. I track its daily returns and overall performance in public.',
    links: [{ label: 'View tracker', href: '/trading' }],
    banner: { src: '/work/market-depth.svg', alt: '', fit: 'center' },
  },
  {
    slug: 'magical-freekicks',
    name: 'Magical Freekicks',
    status: 'iPhone and iPad',
    text: 'A football game where you time the height, aim and curl of each free kick. Practise a single shot or play through a career.',
    links: [{ label: 'View game', href: '/magical-freekicks.html' }],
    banner: { src: '/magical-freekicks/shot.webp', alt: 'A free kick with the curl meter active', fit: 'center' },
  },
  {
    slug: 'ifast',
    name: 'iFast',
    status: 'On the App Store',
    text: 'An intermittent fasting timer for iPhone and Apple Watch. Start a fast with one tap and follow your progress from a Home Screen widget.',
    links: [{ label: 'App Store', href: 'https://apps.apple.com/app/id6761576988' }],
    banner: { src: '/work/ifast.webp', alt: '', fit: 'center' },
  },
  {
    slug: 'football-alpha',
    name: 'Football Alpha',
    status: 'Early access',
    text: 'A football player exchange. Buy positions in real footballers, earn dividends when they play well, sell when the price has risen.',
    links: [{ label: 'Open the app', href: 'https://www.footballalpha.io' }],
    banner: { src: '/work/football-alpha.jpg', alt: 'Football Alpha website: holdings in three players' },
  },
  {
    slug: 'haven',
    name: 'Haven',
    status: 'On the App Store',
    text: 'Behaviour management for schools. Teachers log incidents and praise in an app; staff and guardians see it in a dashboard.',
    links: [
      { label: 'App Store', href: 'https://apps.apple.com/us/app/haven-software/id6449934429' },
      { label: 'Website', href: 'https://www.safehaven.dev' },
    ],
    banner: { src: '/work/haven.jpg', alt: 'Haven App Store screenshots' },
  },
  {
    slug: 'bandwagon',
    name: 'Bandwagon',
    status: 'Coming soon',
    text: 'A place for bands to be seen while they are still getting good, and for fans to get there early. Stockholm first.',
    links: [],
  },
]
