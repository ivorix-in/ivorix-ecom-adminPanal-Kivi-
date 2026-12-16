/** Named colour families used by pills, bars and charts, so JSON data never carries CSS. */
export type Tone = 'violet' | 'green' | 'orange' | 'pink' | 'grey' | 'red' | 'amber';

export const toneFill: Record<Tone, string> = {
  violet: 'linear-gradient(180deg, #5856da, var(--bar-violet-end))',
  green: 'linear-gradient(180deg, #3a927a, var(--bar-green-end))',
  orange: 'linear-gradient(180deg, #d9703a, var(--bar-orange-end))',
  pink: 'linear-gradient(180deg, #bd5598, var(--bar-pink-end))',
  grey: 'linear-gradient(180deg, var(--bar-grey), var(--bar-grey-end))',
  red: 'linear-gradient(180deg, #cf5353, var(--bar-red-end))',
  amber: 'linear-gradient(180deg, #d39a2c, var(--bar-amber-end))',
};

export const toneSolid: Record<Tone, string> = {
  violet: '#5856da',
  green: '#3a927a',
  orange: '#d9703a',
  pink: '#bd5598',
  grey: 'var(--bar-grey)',
  red: '#cf5353',
  amber: '#d39a2c',
};
