import { registerRootComponent } from 'expo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Image, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { add, complete, empty, key, points, read, type State } from './tasks';
import { languageFor, languages, messages, type Language } from './language';
import { exportTasks, importTasks, pickFile } from './backup';
import { allowed, groupsKey, insert, labels, parseGroup, type Group } from './groups';
import { change, routine, level, goals, stars } from './tasks';
import { Tapi, Village, village } from './Village';
import { extra } from './extra';
import { preview, usePlus } from './plus';

const languageKey = 'domesticquest:language';
const deviceLanguage = languageFor(getLocales()[0]?.languageCode);

function Home() {
  const [state, setState] = useState<State | null>(null);
  const [name, setName] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState(false);
  const [showVillage,show] = useState(false);
  const [language, setLanguage] = useState(deviceLanguage);
  const writing = useRef(false);
  const t = messages[language];
  const x = extra[language];
  const plus = usePlus();
  const [groups,setGroups] = useState<Group[]>([]);
  const [selected,select] = useState('');
  const [groupName,setGroupName] = useState('');
  const visible = allowed(groups,plus.active);
  const active = visible.find(g=>g.id===selected);
  const l = labels[language];
  const [pending, filter] = useState(false);
  const [editing, edit] = useState<number | null>(null);
  const input = useRef<TextInput>(null);

  async function load() {
    if (writing.current) return;
    writing.current = true;
    setFailed(false);
    try {
      const saved = await AsyncStorage.getItem(languageKey).catch(() => null);
      setLanguage(saved ? languageFor(saved) : deviceLanguage);
      const rows:unknown[] = JSON.parse(await AsyncStorage.getItem(groupsKey) ?? '[]');
      setGroups(rows.map(row=>parseGroup(row,read)));
      setState(read(await AsyncStorage.getItem(key)));
    } catch {
      setFailed(true);
    } finally {
      writing.current = false;
    }
  }

  useEffect(() => { void load(); }, []);

  async function save(next: State, clearInput = false) {
    if (writing.current || !state || (active?.list ?? state) === next) return;
    writing.current = true;
    setBusy(true);
    try {
      if (active) {
        const rows = groups.map(g=>g.id===active.id ? {...g,list:next} : g);
        await AsyncStorage.setItem(groupsKey,JSON.stringify(rows));
        setGroups(rows);
      } else {
        await AsyncStorage.setItem(key, JSON.stringify(next));
        setState(next);
      }
      if (clearInput) { setName(''); edit(null); filter(false); }
      if (!settings && level(next)>level(active?.list ?? state)) show(true);
    } catch {
      setSettings(false);
      setState(null);
      setFailed(true);
      Alert.alert(t.error);
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  async function chooseLanguage(code: Language) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    try {
      await AsyncStorage.setItem(languageKey, code);
      setLanguage(code);
    } catch {
      Alert.alert(t.error);
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  if (!state) return (
    <View style={styles.loading}>
      <Image source={require('../assets/images/dq-symbol.png')} style={styles.hero} />
      <Text style={styles.text}>{failed ? t.invalid : t.loading}</Text>
      {failed && <Pressable accessibilityRole="button" onPress={load}><Text style={styles.action}>{t.retry}</Text></Pressable>}
    </View>
  );

  const current = active?.list ?? state;
  const stage=level(current);
  const v=village[language];
  function openList(id:string) {
    select(id); setName(''); edit(null); filter(false); setSettings(false);
  }
  async function manage(action:'create'|'join'|'leave'|'invite') {
    if (writing.current) return;
    writing.current=true;
    setBusy(true);
    try {
      if (action==='invite') {
        if (active?.owner && await exportTasks({kind:'dq-invite',id:active.id,name:active.name,list:active.list})) Alert.alert(t.saved);
        return;
      }
      let rows=groups.filter(g=>g.id!==active?.id);
      let id='';
      if (action!=='leave') {
        let group:Group;
        if (action==='join') {
          const raw=await pickFile();
          if (raw===null) return;
          const data=JSON.parse(raw);
          if (data?.kind!=='dq-invite') throw Error();
          group=parseGroup({...data,owner:false},read);
        } else {
          group=parseGroup({name:groupName,id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),owner:true,list:empty},read);
        }
        rows=insert(groups,group,plus.active);
        if (rows===groups) return Alert.alert(l.limit);
        id=group.id;
      }
      await AsyncStorage.setItem(groupsKey,JSON.stringify(rows));
      setGroups(rows); setGroupName(''); openList(id);
    } catch { Alert.alert(t.backupError); }
    finally { writing.current=false; setBusy(false); }
  }
  function submit() {
    if (!name.trim() || busy) return;
    void save(editing ? change(current, editing, 'rename', name) : add(current, name), true);
  }
  const completed = current.tasks.filter(task => task.done).length;
  const progress = current.tasks.length ? completed / current.tasks.length : 0;

  async function backup(restore: boolean) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    try {
      if (restore) {
        const data = await importTasks();
        if (data) Alert.alert(t.replace, t.count + ' · ' + data.tasks.length, [
          { text: t.cancel, style: 'cancel' },
          { text: t.confirm, onPress: () => void save(data, true) },
        ]);
      } else if (await exportTasks(current)) {
        Alert.alert(t.saved);
      }
    } catch {
      Alert.alert(t.backupError);
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  function reset() {
    Alert.alert(t.eraseTitle, t.eraseBody, [
      { text: t.cancel, style: 'cancel' },
      { text: t.erase, style: 'destructive', onPress: () => void save(empty, true) },
    ]);
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="height">
      <View style={styles.header}>
        <Text style={styles.brand}>DomesticQuest</Text>
        <Pressable accessibilityRole="button" onPress={() => setSettings(true)} disabled={busy}>
          <Text style={styles.link}>{t.settings}</Text>
        </Pressable>
      </View>
      <Village state={current} language={language} close={t.close} visible={showVillage} onClose={()=>show(false)}/>
      <Pressable accessibilityRole="button" disabled={busy} onPress={()=>show(true)} style={styles.dashboard}>
        <View style={styles.summary}>
          <Text style={styles.title} numberOfLines={2}>{active?.name ?? t.title}</Text>
          <Text style={styles.score}>★ {points(current)} {t.points}</Text>
          <Text style={styles.note}>{completed}/{current.tasks.length} {t.finished}</Text>
          <Text style={{color:'#55E6BF',fontWeight:'700'}}>{v.title} · {stage} ›</Text>
          <Text style={styles.note}>{stage<5 ? stars(current)+'/'+goals[stage]+' · '+v.rewards[stage] : '★ '+stars(current)+' · '+v.rewards[4]}</Text>
        </View>
        <Tapi stage={stage} size={96}/>
      </Pressable>
      <View style={styles.track}><View style={[styles.fill, { width: `${progress * 100}%` }]} /></View>
      <TextInput ref={input} onSubmitEditing={submit} style={styles.input} accessibilityLabel={t.task} placeholder={t.hint}
        placeholderTextColor="#B1BAD0" maxLength={80} value={name} editable={!busy} onChangeText={setName} />
      <Pressable accessibilityRole="button" disabled={busy || !name.trim()}
        onPress={submit}>
        <Text style={[styles.action, !name.trim() && styles.muted]}>{editing ? t.confirm : '＋ ' + t.add}</Text>
      </Pressable>
      <View style={styles.header}>
        <Pressable disabled={busy} onPress={() => filter(!pending)}><Text style={styles.link}>{pending ? x.all : x.filter}</Text></Pressable>
        {editing ? <Pressable disabled={busy} onPress={() => { edit(null); setName(''); }}><Text style={styles.link}>{t.cancel}</Text></Pressable>
          : <Pressable disabled={busy} onPress={() => setSettings(true)}><Text style={styles.score}>{l.title} · Pro</Text></Pressable>}
      </View>
      <FlatList data={pending ? current.tasks.filter(row => !row.done) : current.tasks} keyExtractor={task => String(task.id)} keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>{current.tasks.length ? x.clear : t.empty}</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.text}>{item.name}</Text>
            <View style={styles.header}>
            {item.done ? <Pressable disabled={busy} onPress={() => void save(change(current,item.id,'undo'))}><Text style={styles.done}>✓ {t.done} · {x.undo}</Text></Pressable> :
              <Pressable accessibilityRole="button" accessibilityLabel={t.complete + ' ' + item.name}
                disabled={busy} onPress={() => void save(complete(current, item.id))}>
                <Text style={styles.link}>{t.complete} · +10 ★</Text>
              </Pressable>}
            <Pressable disabled={busy || !!editing || !!name} onPress={() => { edit(item.id); setName(item.name); input.current?.focus(); }}>
              <Text style={[styles.link, (!!editing || !!name) && styles.muted]}>{x.edit}</Text>
            </Pressable>
            <Pressable disabled={busy} onPress={() => Alert.alert(x.remove + ' · ' + item.name, item.done ? x.loss : '', [
              {text:t.cancel, style:'cancel'}, {text:x.remove, style:'destructive', onPress:() => void save(change(current,item.id,'delete'), editing === item.id)}
            ])}><Text style={styles.erase}>{x.remove}</Text></Pressable>
            </View>
          </View>
        )} />
      <Text style={styles.note}>{t.note}</Text>
      <Modal visible={settings} animationType="slide" onRequestClose={() => setSettings(false)}>
        <SafeAreaView style={styles.screen}>
          <ScrollView contentContainerStyle={styles.settings}>
            <View style={styles.header}>
              <Text style={styles.title}>{t.settings}</Text>
              <Pressable accessibilityRole="button" onPress={() => setSettings(false)}><Text style={styles.link}>{t.close}</Text></Pressable>
            </View>
            <Image source={require('../assets/images/dq-vila.png')} style={{width:'100%',height:155,resizeMode:'contain'}} />
            <Text style={styles.title}>{l.title}</Text>
            <Text style={styles.note}>{l.info}</Text>
            <Pressable disabled={busy} onPress={()=>openList('')}><Text style={styles.option}>{!active?'✓ ':''}{l.personal}</Text></Pressable>
            {visible.map(g=><Pressable key={g.id} disabled={busy} onPress={()=>openList(g.id)}><Text style={styles.option}>{active===g?'✓ ':''}{g.name} · {g.list.tasks.length}</Text></Pressable>)}
            {groups.length>visible.length && <Text style={styles.note}>{l.locked} · {groups.length-visible.length}</Text>}
            {active?.owner && <Pressable disabled={busy} onPress={()=>manage('invite')}><Text style={styles.link}>{l.invite} · {active.name}</Text></Pressable>}
            {active && <Pressable disabled={busy} onPress={()=>Alert.alert(l.leave,active.name+' · '+t.eraseBody,[{text:t.cancel},{text:t.confirm,onPress:()=>manage('leave')}])}><Text style={styles.erase}>{l.leave} · {active.name}</Text></Pressable>}
            <Pressable disabled={busy} onPress={()=>manage('join')}><Text style={styles.action}>{l.join}</Text></Pressable>
            <Text style={styles.score}>★ DomesticQuest Pro</Text>
            {plus.active && <>
              <TextInput style={styles.input} placeholderTextColor="#B1BAD0" placeholder={l.name} maxLength={36} value={groupName} onChangeText={setGroupName}/>
              <Pressable disabled={busy||!groupName.trim()} onPress={()=>manage('create')}><Text style={styles.action}>{l.create}</Text></Pressable>
            </>}
            <Text style={styles.note}>{x.intro}</Text>
            {Object.entries(x.rooms).map(([room, chores]) => (
              <Pressable key={room} disabled={!plus.active || busy} style={styles.card} onPress={() => {
                const next = routine(current, chores);
                if (next !== current) void save(next);
                filter(false);
                setSettings(false);
              }}>
                <Text style={styles.text}>{plus.active ? '＋ ' : ''}{room}</Text>
                <Text style={styles.done}>{chores.join(' · ')}</Text>
              </Pressable>
            ))}
            {x[plus.status] ? <Text style={styles.note}>{x[plus.status]}</Text> : null}
            {(preview || (!plus.active && plus.price && plus.status === 'ready')) ?
              <Pressable disabled={busy} onPress={()=>{if (plus.active) {select('');edit(null);setName('');filter(false);} void plus.buy();}}><Text style={styles.action}>{preview ? (plus.active ? x.end : x.trial) : x.buy + ' · ' + plus.price}</Text></Pressable> : null}
            {!preview && <Pressable disabled={plus.status === 'loading'} onPress={plus.refresh}><Text style={styles.link}>{x.restore}</Text></Pressable>}
            <Text style={styles.text}>{t.language}</Text>
            {(Object.keys(languages) as Language[]).map(code => (
              <Pressable key={code} accessibilityRole="radio" accessibilityState={{ checked: language === code }}
                disabled={busy} onPress={() => void chooseLanguage(code)}>
                <Text style={styles.option}>{language === code ? '✓ ' : ''}{languages[code]}</Text>
              </Pressable>
            ))}
            <Text style={styles.note}>{t.local}</Text>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => void backup(false)}>
              <Text style={styles.action}>{t.backup}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => void backup(true)}>
              <Text style={styles.option}>{t.restore}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={busy} onPress={reset}><Text style={styles.erase}>{t.erase}</Text></Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function App() {
  return <SafeAreaProvider><SafeAreaView style={styles.root}><StatusBar style="light" /><Home /></SafeAreaView></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#101525' },
  screen: { flex: 1, backgroundColor: '#101525', padding: 20, gap: 12 },
  settings: { gap: 14, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  brand: { color: '#C7B9FF', fontSize: 18, fontWeight: '800' },
  dashboard: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#252043', borderRadius: 22 },
  summary: { flex: 1, gap: 5 },
  house: { width: 96, height: 106, resizeMode: 'contain' },
  hero: { width: 144, height: 144, resizeMode: 'contain' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  title: { color: '#FFFFFF', fontSize: 23, fontWeight: '800' },
  score: { color: '#FFDB82', fontSize: 19, fontWeight: '700' },
  text: { color: '#FFFFFF', fontSize: 17 },
  track: { height: 7, backgroundColor: '#343653', borderRadius: 7, overflow: 'hidden' },
  fill: { height: 7, backgroundColor: '#55E6BF' },
  input: { color: '#FFFFFF', backgroundColor: '#222940', padding: 14, borderRadius: 14, fontSize: 17 },
  action: { color: '#101525', fontWeight: '700', fontSize: 16, textAlign: 'center', backgroundColor: '#55E6BF', padding: 15, borderRadius: 14 },
  link: { color: '#79EFD1', fontWeight: '600', paddingVertical: 15, fontSize: 16 },
  option: { color: '#FFFFFF', backgroundColor: '#262C45', padding: 15, borderRadius: 14, fontSize: 16 },
  muted: { opacity: 0.55 },
  card: { backgroundColor: '#222940', paddingHorizontal: 16, paddingTop: 15, marginBottom: 12, borderRadius: 14, borderLeftWidth: 4, borderLeftColor: '#7958FF' },
  done: { color: '#55E6BF', fontWeight: '600', paddingVertical: 15 },
  empty: { color: '#CBD2E4', textAlign: 'center', paddingVertical: 26, fontSize: 16 },
  note: { color: '#B1BAD0', fontSize: 14 },
  erase: { color: '#FFBDBD', paddingVertical: 16, textAlign: 'center' },
});

registerRootComponent(App);
