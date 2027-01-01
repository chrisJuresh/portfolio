import listed from '../../api/_photos/list.json';

const photographs: Record<string, { w: number; h: number; alpha?: boolean }> = listed;

/** What the page has to know of a photograph: its shape, and how large the largest copy is. The
 *  third number is there for one with transparency, which takes twice the room. */
export function photoSize(name: string): string {
  const photo = photographs[name];
  if (!photo) throw new Error(`there is no photograph called ${name} in api/_photos/list.json`);
  return `${photo.w} ${photo.h}${photo.alpha ? ' 2' : ''}`;
}
