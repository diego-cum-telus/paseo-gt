import { tripTotal } from './logic';
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { G, Rect, Circle, Path } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import seed from './seed.json';

const pine = '#0a4543',
  paper = '#fbfbf2',
  sun = '#ffe176',
  sea = '#117871';
const storage = 'paseo-gt:trips:1';
const skies = ['#8bd9da', '#ffac89', '#bdb6ed'];
function Landscape({ index }) {
  const shift = index % 3;
  return (
    <Svg viewBox="0 0 360 235" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <Rect width="360" height="235" fill={skies[shift]} />
      <G transform={shift === 1 ? 'translate(360 0) scale(-1 1)' : 'translate(0 0)'}>
        <Circle cx={250 - shift * 24} cy={70} r={39} fill={sun} />
        <Path
          d="M10 42H48Q61 24 81 39Q106 38 118 46H10Z M236 82H264Q272 70 287 75Q311 74 322 84H236Z"
          fill={paper}
          opacity=".84"
        />
        <Path
          d="M0 151L72 93L89 94L110 79L151 117L203 81L270 123L305 99L360 133V179H0Z"
          fill="#458e88"
        />
        <Path d="M26 155L97 111L151 49H174L239 116L286 155Z" fill="#0a6263" />
        <Path d="M151 49H174L239 116L264 139L206 113L179 84L187 104L159 66L137 100Z" fill="#63ac92" />
        <Path d="M0 88Q66 103 106 139L165 159H0Z M360 96L301 131L265 134L202 163H360Z" fill="#194f51" />
        <Path d="M0 148H360V235H0Z" fill="#3ab7b4" />
        <Path
          d="M91 158h92m-62 6h70m9-7h92m-136 39h86m-24 6h55m-157-18h47m103-9h63m-301-8h70"
          stroke="#c0ede2"
          strokeWidth={2}
        />
        <Path d="M177 181h39l-6 6h-25Z" fill={pine} />
        <Path d="M193 151v27h-14Z" fill={paper} />
        <Path d="M196 155l15 23h-15Z" fill={sun} />
        <Path d="M0 158L115 201L225 235H0Z M360 167L256 217L182 235H360Z" fill="#093e43" />
        {[0, 18, 47, 306, 335, 355].map((x, i) => (
          <G
            key={x}
            transform={
              'translate(' + x + ' ' + (179 + (i % 3) * 13) + ') scale(' + (1 - (i % 3) * 0.16) + ')'
            }
          >
            <Path d="M0 -80L-17 -39H-10L-25 -11H-14L-31 17H30L14 -11H23L9 -39H16Z" fill={pine} />
            <Path
              d="M0 -80L-17 -39H-10L-25 -11H-14L-31 17H-15L-4 -17L-9 -18L-1 -46H-7Z"
              fill="#207369"
            />
          </G>
        ))}
        <Path
          d="M193 28q5 -4 10 2q3 -7 10 -6m6 19q4 -3 8 1q3 -5 8 -4"
          stroke={pine}
          fill="none"
          strokeWidth={2}
        />
      </G>
    </Svg>
  );
}

function Button({ id, label, icon, onPress, disabled = false, white = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={id}
      onPress={onPress}
      disabled={disabled}
      style={[s.small, { backgroundColor: white ? paper : '#e1ede6', opacity: disabled ? 0.35 : 1 }]}
    >
      <Feather name={icon} size={21} color={pine} />
    </Pressable>
  );
}

export default function App() {
  const [trips, update] = useState(null);
  const [itinerary, view] = useState(false);
  const [people, setPeople] = useState(2);
  const [index, select] = useState(0);
  const [error, warn] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(storage)
      .then((v) => update(JSON.parse(v) || []))
      .catch(() => {
        warn(true);
        update([]);
      });
  }, []);
  const item = seed[index];
  const saved = trips?.find((t) => t.index === index);
  const total = tripTotal(trips);
  function persist(next) {
    update(next);
    AsyncStorage.setItem(storage, JSON.stringify(next)).catch(() => warn(true));
  }
  function go(i) {
    const n = (i + seed.length) % seed.length;
    select(n);
    setPeople(trips?.find((t) => t.index === n)?.people || 2);
    view(false);
  }
  function save() {
    if (!trips) return;
    const entry = { ...item, index, people };
    persist(saved ? trips.map((t) => (t.index === index ? entry : t)) : [...trips, entry]);
  }
  const unchanged = saved?.people === people;
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
        <StatusBar barStyle="dark-content" />
        <View style={s.shell}>
          <View style={[s.between, { paddingVertical: 15 }]}>
            <View style={[s.row, { gap: 8 }]}>
              <Feather name="compass" color={sea} size={29} />
              <Text style={s.brand}>paseo</Text>
            </View>
            <Pressable
              testID="itinerary"
              accessibilityRole="button"
              onPress={() => view(!itinerary)}
              style={[s.row, { gap: 7, minHeight: 42 }]}
            >
              <Feather name={itinerary ? 'map' : 'bookmark'} color={pine} size={18} />
              <Text style={s.strong}>
                {itinerary ? 'Explorar' : 'Mi itinerario (' + (trips?.length || 0) + ')'}
              </Text>
            </Pressable>
          </View>
          {error && <Text style={{ color: '#952940' }}>No se pudo acceder al itinerario local.</Text>}
          <ScrollView
            key={String(itinerary)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 28 }}
          >
            {itinerary ? (
              <>
                <Text style={s.title}>Mi itinerario</Text>
                {trips?.length === 0 && (
                  <Text style={s.copy}>Explorá los paseos y guardá el primero para armar tu viaje.</Text>
                )}
                {trips?.map((t, i) => (
                  <View key={t.index} style={s.stop}>
                    <View style={s.between}>
                      <Text style={s.strong}>
                        Día {i + 1} · {t.zone}
                      </Text>
                      <Button
                        id={'remove-' + i}
                        label="Quitar paseo"
                        icon="trash-2"
                        onPress={() => persist(trips.filter((a) => a.index !== t.index))}
                      />
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => go(t.index)}
                      style={[s.row, { gap: 15 }]}
                    >
                      <View style={{ height: 92, width: 88, borderRadius: 14, overflow: 'hidden' }}>
                        <Landscape index={t.index} />
                      </View>
                      <View style={{ flex: 1, gap: 6 }}>
                        <Text style={[s.strong, { fontSize: 19 }]}>{t.name}</Text>
                        <Text style={s.copy}>
                          {t.people} × Q{t.price} = Q{t.price * t.people}
                        </Text>
                        <Text style={{ fontWeight: '700', color: sea }}>Editar grupo</Text>
                      </View>
                    </Pressable>
                  </View>
                ))}
                <View style={[s.between, { marginVertical: 20 }]}>
                  <Text style={s.strong}>Costo del viaje</Text>
                  <Text style={s.cost}>Q{total}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  testID="explore"
                  onPress={() => go(index + 1)}
                  style={s.cta}
                >
                  <Text style={s.action}>Explorar más paseos</Text>
                </Pressable>
              </>
            ) : (
              <>
                <View style={s.poster}>
                  <Landscape index={index} />
                  <View style={[s.between, { position: 'absolute', left: 14, right: 14, bottom: 14 }]}>
                    <Button
                      id="previous"
                      label="Paseo anterior"
                      icon="arrow-left"
                      white
                      onPress={() => go(index - 1)}
                    />
                    <Text style={{ color: paper, fontWeight: '700', fontSize: 15 }}>
                      {index + 1} de {seed.length}
                    </Text>
                    <Button
                      id="next"
                      label="Siguiente paseo"
                      icon="arrow-right"
                      white
                      onPress={() => go(index + 1)}
                    />
                  </View>
                </View>
                <View style={[s.row, { gap: 6, marginTop: 18 }]}>
                  <Feather name="map-pin" color={sea} size={16} />
                  <Text style={{ color: sea, fontWeight: '700', fontSize: 15, flex: 1 }}>
                    {item.zone}
                  </Text>
                  <Text style={s.strong}>Q{item.price} por persona</Text>
                </View>
                <Text style={s.title}>{item.name}</Text>
                <Text style={s.copy}>{item.detail}</Text>
                <View style={[s.between, s.group]}>
                  <View>
                    <Text style={s.strong}>Grupo de {people}</Text>
                    <Text style={s.cost}>Q{people * item.price}</Text>
                  </View>
                  <View style={[s.row, { gap: 12 }]}>
                    <Button
                      id="minus"
                      label="Quitar persona"
                      icon="minus"
                      disabled={people === 1}
                      onPress={() => setPeople(people - 1)}
                    />
                    <Text style={s.strong}>{people}</Text>
                    <Button
                      id="plus"
                      label="Agregar persona"
                      icon="plus"
                      disabled={people === 20}
                      onPress={() => setPeople(people + 1)}
                    />
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  testID="save"
                  disabled={!trips}
                  onPress={() => (unchanged ? view(true) : save())}
                  style={[s.cta, unchanged && { backgroundColor: sun }]}
                >
                  <Feather
                    name={unchanged ? 'check' : 'bookmark'}
                    size={20}
                    color={unchanged ? pine : paper}
                  />
                  <Text style={[s.action, unchanged && { color: pine }]}>
                    {unchanged
                      ? 'Guardado · Ver itinerario'
                      : saved
                        ? 'Actualizar grupo'
                        : 'Guardar en mi itinerario'}
                  </Text>
                </Pressable>
              </>
            )}
            <Text style={[s.copy, { fontSize: 13, marginTop: 12, textAlign: 'center' }]}>
              Precios de prueba · Sin reservas reales
            </Text>
          </ScrollView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  shell: { flex: 1, width: '100%', maxWidth: 510, alignSelf: 'center', paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: pine, fontSize: 31, fontWeight: '900', fontStyle: 'italic', letterSpacing: -1.5 },
  strong: { color: pine, fontWeight: '700', fontSize: 16 },
  poster: { borderRadius: 22, overflow: 'hidden', width: '100%', aspectRatio: 1.5 },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -1, color: pine, marginVertical: 9 },
  copy: { color: '#485f59', fontSize: 16, lineHeight: 22 },
  small: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  cost: { fontSize: 27, fontWeight: '800', letterSpacing: -0.5, color: pine, marginTop: 4 },
  group: { marginTop: 18, borderTopWidth: 1, borderColor: '#c3d6cb', paddingVertical: 17 },
  cta: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: pine,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderRadius: 17,
  },
  action: { fontWeight: '700', fontSize: 16, color: paper },
  stop: { paddingBottom: 17, borderBottomWidth: 1, borderColor: '#c3d6cb', gap: 8, marginTop: 10 },
});
