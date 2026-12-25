import {Image, Modal, Pressable, ScrollView, Text, View, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {goals,level,stars,type State} from './tasks';
import type {Language} from './language';

export const village = {
 pt:{title:'Vila das Estrelas',level:'Nível',hint:'Cada tarefa nova concluída rende uma estrela para a vila. Reabrir ou excluir mantém as conquistas.',rewards:['Casa da Tapi','Jardim de lanternas','Chapéu de exploradora','Duas novas casas','Coroa e capa real']},
 en:{title:'Star Village',level:'Level',hint:'Each new chore completed earns one village star. Reopening or deleting keeps your rewards.',rewards:['Tapi’s cottage','Lantern garden','Explorer hat','Two new cottages','Crown and royal cape']},
 es:{title:'Aldea Estelar',level:'Nivel',hint:'Cada nueva tarea completada suma una estrella. Reabrir o eliminar conserva los premios.',rewards:['Casa de Tapi','Jardín de faroles','Sombrero de exploradora','Dos casas nuevas','Corona y capa real']}
};

function Tile({index,size}:{index:number;size:number}) {
  const width=size*2.02;
  return <View style={{width:size,height:size*.92,overflow:'hidden'}}>
    <Image source={require('../assets/images/dq-quest.png')} style={{position:'absolute',width,height:width,left:index%2?-size*1.01:0,top:index>=2?-size*.93:0}}/>
  </View>;
}

export function Tapi({stage,size}:{stage:number;size:number}) {
  return stage<3 ? <Image source={require('../assets/images/dq-tapi.png')} style={{width:size,height:size,resizeMode:'contain'}}/> :
    <View style={{height:size*1.09,width:size,overflow:'hidden'}}>
      <Image source={require('../assets/images/dq-quest.png')} style={{position:'absolute',width:size*2,height:size*2,left:stage===5?-size:0,top:-size*.922}}/>
    </View>;
}

export function Village({state,language,close,visible,onClose}:{state:State;language:Language;close:string;visible:boolean;onClose:()=>void}) {
  const v=village[language];
  const stage=level(state);
  const count=stars(state);
  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={{flex:1,backgroundColor:'#101525'}}>
      <ScrollView contentContainerStyle={{padding:20,gap:12}}>
        <Pressable accessibilityRole="button" onPress={onClose}><Text style={[s.mint,{textAlign:'right',paddingVertical:10}]}>{close} ×</Text></Pressable>
        <Text style={[s.text,{fontSize:26,fontWeight:'800'}]}>{v.title}</Text>
        <View style={{backgroundColor:'#252043',borderRadius:24,paddingVertical:14,alignItems:'center'}}>
          {stage>=4?<Image source={require('../assets/images/dq-vila.png')} style={{width:'100%',height:195,resizeMode:'contain'}}/>:<Tile index={stage===1?0:1} size={195}/>}
          <View style={{position:'absolute',bottom:37,right:4}}><Tapi stage={stage} size={91}/></View>
          <Text style={s.gold}>{v.level} {stage}  ·  ★ {count}{stage<5?' / '+goals[stage]:''}</Text>
        </View>
        <Text style={{color:'#CBD2E4',lineHeight:21}}>{v.hint}</Text>
        {v.rewards.map((name,i)=><View key={name} style={{flexDirection:'row',alignItems:'center',gap:10,padding:14,borderRadius:15,backgroundColor:stage===i?'#352960':'#222940'}}>
          <Text style={i<stage?s.mint:s.gold}>{i<stage?'✓':'★ '+goals[i]}</Text>
          <Text style={[s.text,{flex:1}]}>{name}</Text>
        </View>)}
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}
const s=StyleSheet.create({text:{color:'white',fontSize:17},mint:{color:'#55E6BF',fontWeight:'700',fontSize:16},gold:{color:'#FFDB82',fontSize:18,fontWeight:'700'}});
