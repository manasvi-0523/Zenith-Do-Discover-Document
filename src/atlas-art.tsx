import React from 'react';
import Svg,{Path,Circle,Ellipse,G,Defs,LinearGradient,Stop} from 'react-native-svg';
import {useTheme} from './theme';
export function AtlasArt({height=154,trail=false}:{height?:number;trail?:boolean}){
 const {dark}=useTheme();
 const pine=(x:number,y:number,s:number,key:number)=><G key={key} transform={`translate(${x} ${y}) scale(${s})`}><Path d="M0 0 L-8 15 H-4 L-13 28 H-6 L-17 42 H17 L6 28 H13 L4 15 H8 Z" fill={dark?'#6B805F':'#8CA578'}/><Path d="M0 14V50" stroke={dark?'#B9A282':'#7C795C'} strokeWidth="2"/></G>;
 return <Svg width="100%" height={height} viewBox="0 0 360 175" preserveAspectRatio="xMidYMid slice" accessible={false}>
 <Defs><LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={dark?'#312C40':'#F9ECE3'}/><Stop offset="1" stopColor={dark?'#151515':'#F7F3EC'}/></LinearGradient></Defs>
 <Path d="M0 0H360V175H0Z" fill="url(#sky)"/><Circle cx="277" cy="39" r="18" fill={dark?'#E6C98E':'#F8DB9D'} opacity=".85"/>
 <Path d="M-20 116Q20 95 57 93L108 52Q117 45 128 54L157 72L195 39Q203 33 214 41L255 76Q285 62 310 79L380 107V175H-20Z" fill={dark?'#807088':'#DDBAB9'}/>
 <Path d="M-10 120L57 94L108 53L129 75L157 73L195 40L214 64L255 77L280 100L370 115V175H-10Z" fill={dark?'#615B7A':'#C4B6CF'} opacity=".75"/>
 <Path d="M-10 137Q38 95 83 120T171 122Q211 94 257 112T370 107V175H-10Z" fill={dark?'#455E63':'#A5BCAF'}/>
 <Path d="M-10 160Q38 113 99 144T200 140Q268 103 370 138V175H-10Z" fill={dark?'#65735C':'#CCD19A'}/>
 <Path d="M-10 168Q70 138 131 164T255 155Q307 131 370 146V175H-10Z" fill={dark?'#889164':'#E7C57F'}/>
 <Path d="M-10 180Q67 148 143 176Q227 148 370 165V183Z" fill={dark?'#3E5447':'#A3BA89'}/>
 <Path d="M145 175Q230 147 185 139Q151 130 201 116" stroke={dark?'#C8B394':'#F6EAD4'} strokeWidth="9" fill="none" opacity=".85"/>
 {[pine(20,70,.85,1),pine(34,103,.65,2),pine(320,48,1.25,3),pine(345,76,.92,4),pine(299,96,.58,5),pine(62,122,.52,6)]}
 {trail&&<Path d="M55 160Q92 125 120 147T228 149" stroke="#C89D68" strokeWidth="2" strokeDasharray="3 5" fill="none"/>}
 </Svg>;
}
export function TrailDecoration({height=170,flip=false}:{height?:number;flip?:boolean}){
 const {dark}=useTheme();return <Svg width="100%" height={height} viewBox="0 0 340 170" preserveAspectRatio="none" accessible={false}><Path d={flip?'M265 0C310 65 52 38 95 100S211 137 160 170':'M77 0C25 52 280 46 251 101S110 130 173 170'} fill="none" stroke={dark?'#C7A76C':'#B6A68F'} strokeWidth="1.5" strokeDasharray="4 6"/><G transform={flip?'translate(33 80)':'translate(302 67)'}><Path d="M0 0L-9 20H-5L-14 33H-7L-18 47H18L7 33H14L5 20H9Z" fill={dark?'#79845F':'#A2B681'}/><Path d="M0 20V55" stroke="#8D8066" strokeWidth="2"/></G></Svg>;
}
