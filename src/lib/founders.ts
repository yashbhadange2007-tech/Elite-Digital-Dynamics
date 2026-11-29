/**
 * The two founders. `photo` is a path under /public (for example `/founders/yash.webp`) and the
 * links are full URLs. Empty values are simply not shown, so nothing here can be a dead link.
 * OWNER: confirm who is the builder and who handles sales, then add photos and links.
 */
export const FOUNDERS = [
  {
    name: 'Yash',
    role: 'Builder',
    line: 'Designs and builds your website or app, and is the one who fixes it.',
    photo: '',
    linkedin: '',
    instagram: '',
  },
  {
    name: 'Gururaj',
    role: 'Sales',
    line: 'Takes your first call, works out what you need and gives you the quote.',
    photo: '',
    linkedin: '',
    instagram: '',
  },
] as const;
