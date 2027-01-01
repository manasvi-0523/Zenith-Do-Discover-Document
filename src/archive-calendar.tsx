import React from 'react';
import {View,Text,Pressable} from 'react-native';
import {calendarDates,shiftMonth} from './archive';
import {useTheme} from './theme';
import {Row,IconButton,Body,Button} from './ui';
export function ArchiveCalendar({month,setMonth,date,setDate,recorded}:{month:string;setMonth:(v:string)=>void;date:string;setDate:(v:string)=>void;recorded:Set<string>}){
 const {colors}=useTheme();
 return <View style={{gap:8}}><Row><IconButton name="chevron-back" label="Previous month" onPress={()=>setMonth(shiftMonth(month,-1))}/><Body>{month}</Body><IconButton name="chevron-forward" label="Next month" onPress={()=>setMonth(shiftMonth(month,1))}/></Row><View style={{flexDirection:'row',flexWrap:'wrap'}}>{['S','M','T','W','T','F','S'].map((day,i)=><Text key={'day-'+i} style={{width:'14.285%',textAlign:'center',paddingVertical:10,color:colors.muted}}>{day}</Text>)}{calendarDates(month).map((day,i)=>day?<Pressable key={day} accessibilityRole="button" accessibilityLabel={day+(recorded.has(day)?', memories recorded':'')} accessibilityState={{selected:date===day}} onPress={()=>setDate(day)} style={{width:'14.285%',minHeight:48,alignItems:'center',justifyContent:'center',gap:3,borderRadius:12,backgroundColor:date===day?colors.button:colors.container}}><Text style={{color:date===day?colors.buttonText:colors.text}}>{Number(day.slice(-2))}</Text>{recorded.has(day)&&<View style={{width:4,height:4,borderRadius:2,backgroundColor:date===day?colors.buttonText:colors.rest}}/>}</Pressable>:<View key={'empty-'+i} style={{width:'14.285%'}}/>)}</View>{date&&<Button secondary label="Show all dates" onPress={()=>setDate('')}/>}</View>;
}
