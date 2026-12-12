import {mix, night, paper, readableAccent, type Palette} from './theme-tokens.ts';

export const editions = [
 {id:'paper', name:'Paper & Ink', colours:['#F7F3EC','#C97B5A','#7FA98B']},
 {id:'mango', name:'Mango Picnic', colours:['#FFDF91','#F08A79','#85A77B']},
 {id:'rain', name:'Monsoon Vinyl', colours:['#8BCAC6','#83A5DF','#D5AEED']},
 {id:'berry', name:'Berry Afterglow', colours:['#F2A8C7','#B68ACB','#F6BC79']},
] as const;

export type Edition = typeof editions[number]['id'];
export function isEdition(value: unknown): value is Edition {
 return editions.some(edition => edition.id === value);
}

export function editionPalette(id: Edition, dark: boolean): Palette {
 const base = dark ? night : paper;
 const edition = editions.find(item => item.id === id);
 if (id === 'paper' || !edition) return base;
 const [backgroundTint, surfaceTint, accent] = edition.colours;
 const background = mix(backgroundTint, base.background, dark ? .065 : .23);
 const surface = mix(surfaceTint, base.surface, dark ? .11 : .1);
 const container = mix(backgroundTint, base.container, dark ? .13 : .3);
 return {
  ...base, background, surface, container,
  outline: mix(accent, base.outline, .31),
  muted: readableAccent(base.muted, dark ? surface : container, base.text),
  urgencyContainer: mix(backgroundTint, surface, .34),
  auraText: readableAccent(base.aura, background, base.text),
 };
}
