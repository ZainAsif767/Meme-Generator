export type Template = { name: string; url: string }

export const templates: Template[] = [
  ['Cat in mirrored sunglasses', '1533738363-b7f9aef128ce'],
  ['Skeptical pug', '1517849845537-4d257902454a'],
  ['Cat waiting at the counter', '1514888286974-6c03e2ca1dba'],
  ['Hungry Labrador', '1518717758536-85ae29035b6d'],
  ['Orange tabby looking up', '1573865526739-10659fec78a5'],
  ['Smiling collie', '1587300003388-59208cc962cb'],
].map(([name, id]) => ({ name, url: '/templates/' + id + '.jpg' }))

export const colors = [
  ['White', '#ffffff'],
  ['Black', '#141118'],
  ['Yellow', '#ffdb42'],
  ['Pink', '#ff669a'],
  ['Sky blue', '#71ccff'],
  ['Mint', '#6de3b3'],
]
export const fonts = {
  Anton: '400 SIZEpx Anton, sans-serif',
  'DM Sans': '950 SIZEpx "DM Sans Variable", sans-serif',
  Serif: 'bold SIZEpx Georgia, serif',
  Mono: 'bold SIZEpx monospace',
}
export const initialStyle = {
  font: 'Anton' as keyof typeof fonts,
  size: 64,
  color: '#ffffff',
  outline: true,
}
export const initialCaptions = ['I FIXED THE BUG', 'BY DELETING THE FEATURE']
export const captionFields = [
  { label: 'Top text', placeholder: 'Set up the joke' },
  { label: 'Bottom text', placeholder: 'Add the punchline' },
]
