export const paper = {background:'#F7F3EC',surface:'#FFFFFF',container:'#FDF9F2',text:'#191C22',muted:'#6B6F78',outline:'#E3DED4',aura:'#6D5EF0',auraContainer:'#EAE6FC',urgency:'#F2A15A',urgencyContainer:'#FDEBD4',rest:'#7FA98B',error:'#B42318',button:'#191C22',buttonText:'#FFFFFF'};
export const night = {background:'#0E0F12',surface:'#181A1F',container:'#20232A',text:'#F2F1EC',muted:'#9A9EA8',outline:'#2C2F37',aura:'#9B8FFF',auraContainer:'#2C2A43',urgency:'#F5B574',urgencyContainer:'#382D25',rest:'#7FA98B',error:'#FF9B91',button:'#F2F1EC',buttonText:'#191C22'};
export const dimensions = {Creative:['#C97B5A','#F8E7DD'],Physical:['#7FA98B','#E6F0E8'],Adventure:['#F2A15A','#FDEBD4'],Intellectual:['#5B8DEF','#E4EDFB'],Social:['#E9707C','#FBE6E8'],Professional:['#5A5FCF','#E7E7F8'],Contribution:['#5E9E6F','#E4F1E7'],Personal:['#8A7CA8','#EFEAF5'],Neutral:['#6B6F78','#EFF1F4']} as const;
export const spacing={page:20,section:28,card:16,radius:22,tap:48};
export type Palette=typeof paper;
export type Appearance='light'|'dark'|'system';
export function resolveAppearance(mode:Appearance, system:string|null|undefined){return mode==='dark'||(mode==='system'&&system==='dark')?'dark':'light';}
export function isAppearance(value:unknown):value is Appearance{return value==='light'||value==='dark'||value==='system';}
