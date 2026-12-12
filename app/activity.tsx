import React from 'react';
import {View} from 'react-native';
import {useRouter,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Screen,Button,Loading,ErrorCard} from '../src/ui';
import {Heading,Label,Category,EditorialPhoto,RoundIcon} from '../src/editorial-ui';
import {activities} from '../src/catalog';
import {useData} from '../src/data';
import {useTheme} from '../src/theme';
import {setSaved} from '../src/repository';
import {possibilities} from '../src/living';
import {useClock} from '../src/use-clock';
export default function Activity(){const {id}=useLocalSearchParams<{id:string}>(),r=useRouter(),d=useData(),{colors}=useTheme(),now=useClock(),a=activities.find(x=>x.id===id);
 if(!a)return <Screen><Heading>Idea unavailable</Heading><Button secondary label="Back to Discover" onPress={()=>r.replace('/discover')}/></Screen>;
 const opportunity=possibilities(d.sessions,d.preferences,now,d.saved).find(o=>o.activity.id===a.id);
 return <Screen><View style={{marginHorizontal:-20,marginTop:-20}}><EditorialPhoto uri={a.photo} label={a.title} height={286}/><View style={{position:'absolute',left:14,top:14}}><RoundIcon light name="arrow-back" label="Go back" onPress={()=>r.back()}/></View><View style={{position:'absolute',right:14,top:14}}><RoundIcon light name={d.saved.includes(a.id)?'bookmark':'bookmark-outline'} label="Save to bucket list" onPress={()=>void d.run(()=>setSaved(d.db,a.id,!d.saved.includes(a.id)))}/></View></View>
 <Heading>{a.title}</Heading><Label>{a.description}</Label><Category name={a.dimension}/>{!d.ready?<Loading/>:<>
 {[['time-outline','Duration',a.minutes+' minutes, estimated'],['layers-outline','Estimated cost','No activity fee · use materials you own'],['clipboard-outline','Requirements',a.requirements],['people-outline','Participation',a.social?'Invite someone and confirm their availability.':'Self-guided · solo, or invite someone if you prefer.']].map(([icon,title,value])=><View key={title} style={{flexDirection:'row',gap:13,alignItems:'flex-start',paddingVertical:5}}><Ionicons name={icon as React.ComponentProps<typeof Ionicons>['name']} size={22} color={colors.text}/><View style={{flex:1,gap:3}}><Label style={{fontWeight:'700'}}>{title}</Label><Label muted style={{fontSize:13}}>{value}</Label></View></View>)}
 <View style={{padding:16,borderRadius:15,backgroundColor:colors.auraContainer,gap:7}}><View style={{flexDirection:'row',gap:7}}><Ionicons name="sparkles-outline" size={18} color={colors.auraText}/><Label style={{fontWeight:'700'}}>AURA says</Label></View><Label>{opportunity?opportunity.reason:d.preferences.interests.includes(a.dimension)?'A direction you chose to explore. Review your time, preparation and circumstances before committing.':'A small possibility to explore if it suits your intentions.'}</Label></View>
 {d.error&&<ErrorCard message={d.error}/>}<Button label="Plan it" onPress={()=>r.push({pathname:'/plan',params:{activityId:a.id,...(opportunity?{start:String(opportunity.start)}:{})}})}/><Button secondary label="Do now · review schedule" onPress={()=>r.push({pathname:'/plan',params:{activityId:a.id,start:String(Date.now()+60000)}})}/><Button secondary label="See alternatives" onPress={()=>r.push('/discover')}/>
 <Label muted style={{fontSize:11}}>Original authored activity template. Duration and cost are estimates. Participation has no guaranteed development outcome. Your plan is saved only after your scheduling review.</Label></>}
 </Screen>;
}
