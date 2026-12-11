import React from 'react';
import {Image,type ImageStyle,type StyleProp} from 'react-native';

const imagery={
 sketch:require('../assets/editorial/sketch.webp'),
 chapter:require('../assets/editorial/chapter.webp'),
 walk:require('../assets/editorial/walk.webp'),
 journal:require('../assets/editorial/journal.webp'),
 atlas:require('../assets/editorial/atlas.webp'),
 atlasNight:require('../assets/editorial/atlas-night.webp'),
} as const;
const byActivity:Record<string,keyof typeof imagery>={
 notice:'journal',chapter:'chapter',sketch:'sketch',walk:'walk',letter:'chapter',call:'journal',
 skill:'sketch',care:'journal',explore:'walk',playlist:'journal',recipe:'chapter',question:'chapter',
};

export function EditorialImage({id,label,style}:{id:string;label?:string;style:StyleProp<ImageStyle>}){
 const source=imagery[byActivity[id]??(id==='atlasNight'?'atlasNight':id==='atlas'?'atlas':'journal')];
 return <Image source={source} style={style} resizeMode="cover" accessibilityLabel={label} accessible={Boolean(label)}/>;
}
