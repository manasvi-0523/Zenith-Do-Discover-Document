// Living Ink defaults. Keep the existing Studio import format and stored preferences.
export const paper = {
 background:'#F7F5F0', surface:'#FFFEFB', container:'#E9E5DC',
 text:'#171714', muted:'#625E56', outline:'#C8C3B8',
 aura:'#594D72', auraText:'#594D72', auraContainer:'#E9E3EF', auraOnContainer:'#594D72',
 urgency:'#76531D', urgencyContainer:'#F2EADB', rest:'#3F594A', rail:'#3F594A',
 error:'#9F3D35', button:'#171714', buttonText:'#FFFEFB',
};
export const night = {
 background:'#191917', surface:'#252521', container:'#33332E',
 text:'#F2EFE8', muted:'#B7B2A8', outline:'#4A4840',
 aura:'#C1B1D9', auraText:'#C1B1D9', auraContainer:'#352F40', auraOnContainer:'#C1B1D9',
 urgency:'#D7B97C', urgencyContainer:'#382F21', rest:'#A2B49F', rail:'#A2B49F',
 error:'#E6A098', button:'#F2EFE8', buttonText:'#191917',
};
export const typeScale = {
 heading: {fontSize:36,lineHeight:42},
 subheading: {fontSize:28,lineHeight:34},
 body: {fontSize:16,lineHeight:24},
 control: {fontSize:15,lineHeight:20},
} as const;
export const controls = {height:52,radius:16,padding:12} as const;
export const dimensions = {Creative:['#C97B5A','#F8E7DD'],Physical:['#7FA98B','#E6F0E8'],Adventure:['#F2A15A','#FDEBD4'],Intellectual:['#5B8DEF','#E4EDFB'],Social:['#E9707C','#FBE6E8'],Professional:['#5A5FCF','#E7E7F8'],Contribution:['#5E9E6F','#E4F1E7'],Personal:['#6D5EF0','#EAE6FC'],Neutral:['#6B6F78','#EFF1F4']} as const;
export const spacing={page:20,section:28,card:16,radius:22,tap:48};
export type Palette=typeof paper;
export type Appearance='light'|'dark'|'system';
export function resolveAppearance(mode:Appearance, system:string|null|undefined){return mode==='dark'||(mode==='system'&&system==='dark')?'dark':'light';}
export function isAppearance(value:unknown):value is Appearance{return value==='light'||value==='dark'||value==='system';}

/** Shared geometry comes directly from the Home Design Studio; themes never alter it. */
export const visual = {
 page:18, schedulePage:14, tap:48, headerGap:4, greeting:33, greetingLine:38,
 quote:15, date:13, eyebrow:10, caption:11, body:12, title:16, heroTitle:24,
 cardPadding:15, heroPadding:12, heroPhoto:155, section:19, nav:58, navLabel:10,
 icon:21, fab:50, fabOffset:15, railWidth:46, blockRadius:12, blockInset:5,
 pixelsPerMinute:0.88, stripeStep:8, stripeWidth:2,
} as const;
export const scheduleAccents={forest:'#52745D',olive:'#88934D',teal:'#4E8782',neutral:'#777B79',lilac:'#8A7CA8'} as const;
export function mix(accent:string,base:string,amount:number){
 return '#'+[1,3,5].map(i=>Math.round(parseInt(accent.slice(i,i+2),16)*amount+parseInt(base.slice(i,i+2),16)*(1-amount)).toString(16).padStart(2,'0')).join('');
}
/** Keep accent hue; strengthen small text only when the reference accent lacks contrast. */
export function readableAccent(accent:string,background:string,ink:string){
 for(let step=0;step<=50;step++){const candidate=mix(ink,accent,step/50);if(contrast(candidate,background)>=4.5)return candidate;}
 return ink;
}
export type StudioTheme={bg:string;surface:string;container:string;ink:string;muted:string;outline:string;aura:string;amber:string;sage:string;rail:string;radius:number;tint:number};
export type StudioTokens={light:StudioTheme;dark:StudioTheme};
const toStudio=(p:Palette,tint:number):StudioTheme=>({bg:p.background,surface:p.surface,container:p.container,ink:p.text,muted:p.muted,outline:p.outline,aura:p.aura,amber:p.urgency,sage:p.rest,rail:p.rail,radius:22,tint});
export const studioDefaults:StudioTokens={light:toStudio(paper,17),dark:toStudio(night,18)};
function luminance(hex:string){const c=[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;}
export function contrast(a:string,b:string){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
/** Accept the exact JSON export from Zenith Design Studio, with bounded, readable values. */
export function validateStudioTokens(value:unknown):StudioTokens{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Paste the Design Studio JSON containing light and dark themes.');
 const result={} as StudioTokens;
 for(const mode of ['light','dark'] as const){
  const candidate=(value as Record<string,unknown>)[mode];
  if(!candidate||typeof candidate!=='object'||Array.isArray(candidate))throw new Error('Both light and dark themes are required.');
  const raw=candidate as Record<string,unknown>,t={} as StudioTheme;
  for(const key of ['bg','surface','container','ink','muted','outline','aura','amber','sage','rail'] as const){
   const c=raw[key];if(typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c))throw new Error(mode+'.'+key+' must be a six-digit hex colour.');t[key]=c.toUpperCase();
  }
  for(const key of ['radius','tint'] as const){const n=raw[key];if(typeof n!=='number'||!Number.isFinite(n)||n<(key==='radius'?12:8)||n>(key==='radius'?28:40))throw new Error(key+' is outside the Design Studio range.');t[key]=n;}
  for(const bg of [t.bg,t.surface,t.container])for(const fg of [t.ink,t.muted])if(contrast(fg,bg)<4.5)throw new Error(mode+' text must have at least 4.5:1 contrast on every surface.');
  if(contrast(mode==='dark'?t.bg:t.surface,t.aura)<4.5)throw new Error(mode+' AURA buttons must have at least 4.5:1 label contrast.');
  if(contrast(t.muted,mix(t.sage,t.surface,.13))<4.5)throw new Error(mode+' weekly intention text needs 4.5:1 contrast.');
  if(contrast(t.rail,t.bg)<3)throw new Error(mode+' time rail needs 3:1 contrast against the background.');
  for(const bg of [mix(t.amber,t.surface,.23),mix(t.aura,t.surface,.14),mix(t.sage,t.surface,.24),...Object.values(scheduleAccents).map(c=>mix(c,t.surface,t.tint/100))])if(contrast(t.ink,bg)<4.5)throw new Error(mode+' text needs 4.5:1 contrast on tinted surfaces.');
  result[mode]=t;
 }
 if(result.light.radius!==result.dark.radius)throw new Error('Use the same card radius in both themes to preserve geometry.');
 return result;
}
export function studioPalette(t:StudioTheme,base:Palette):Palette{
 return {...base,background:t.bg,surface:t.surface,container:t.container,text:t.ink,muted:t.muted,outline:t.outline,aura:t.aura,auraText:readableAccent(t.aura,t.bg,t.ink),auraContainer:mix(t.aura,t.surface,.14),auraOnContainer:readableAccent(t.aura,mix(t.aura,t.surface,.14),t.ink),urgency:t.amber,urgencyContainer:mix(t.amber,t.surface,.23),rest:t.sage,rail:t.rail,button:t.ink,buttonText:t.bg};
}

export const archiveGeometry={page:20,gap:12,tileRadius:18,photoRatio:1.04,wideRatio:1.5,textSize:18,captionSize:12,monthGap:24} as const;
