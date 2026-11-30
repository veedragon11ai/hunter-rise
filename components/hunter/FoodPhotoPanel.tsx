import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BouncyPress } from '@/components/hunter/BouncyPress';
import { Panel } from '@/components/hunter/Panel';
import { Type, Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { deleteMeal, listMealsForDate, logMeal, sumMealsForDate, type MealLog } from '@/lib/db';
import { searchFoodCatalog } from '@/lib/foodCatalog';
import { analyzeFoodPhoto, persistFoodPhoto } from '@/lib/foodVision';
import { todayKey } from '@/lib/gameEngine';

export function FoodPhotoPanel({ onLogged }: { onLogged?: () => void }) {
  const date = todayKey();
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [totals, setTotals] = useState({ kcal: 0, proteinG: 0 });
  const [preview, setPreview] = useState<string | null>(null);
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [label, setLabel] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);

  async function reload() {
    setMeals(await listMealsForDate(date));
    setTotals(await sumMealsForDate(date));
  }

  useEffect(() => {
    reload();
  }, [date]);

  async function capture(from: 'camera' | 'library') {
    setBusy(true);
    try {
      const perm =
        from === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission', 'Allow camera or photos to log meals.');
        return;
      }
      const pick =
        from === 'camera'
          ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
          : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
      if (pick.canceled || !pick.assets[0]) return;
      const uri = await persistFoodPhoto(pick.assets[0].uri);
      setPreview(uri);
      const { text, estimate } = await analyzeFoodPhoto(uri);
      setLabel(estimate.label);
      setKcal(String(estimate.kcal));
      setProtein(String(estimate.proteinG));
      setCarbs(String(estimate.carbsG));
      setFat(String(estimate.fatG));
      if (text) {
        Alert.alert('Scan', estimate.source === 'ocr' ? 'Read values from label text.' : 'Matched from catalog — adjust if needed.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveMeal() {
    if (!preview) {
      Alert.alert('Photo required', 'Capture food first.');
      return;
    }
    const e = {
      kcal: Math.max(0, Number(kcal) || 0),
      proteinG: Math.max(0, Number(protein) || 0),
      carbsG: Math.max(0, Number(carbs) || 0),
      fatG: Math.max(0, Number(fat) || 0),
    };
    await logMeal({
      date,
      photoUri: preview,
      kcal: e.kcal,
      proteinG: e.proteinG,
      carbsG: e.carbsG,
      fatG: e.fatG,
      label: label.trim() || 'Meal',
    });
    setPreview(null);
    setKcal('');
    setProtein('');
    setCarbs('');
    setFat('');
    setLabel('');
    await reload();
    onLogged?.();
  }

  return (
    <Panel glow="B">
      <Text style={Type.section}>Fuel · photo log</Text>
      <Text style={Type.caption}>
        Snap food — label OCR on-device when available, else catalog guess. Editable before save. No cloud upload.
      </Text>
      <View style={styles.row}>
        <BouncyPress style={styles.btn} onPress={() => capture('camera')} disabled={busy}>
          <Text style={styles.btnText}>Camera</Text>
        </BouncyPress>
        <BouncyPress style={styles.btnSec} onPress={() => capture('library')} disabled={busy}>
          <Text style={styles.btnSecText}>Gallery</Text>
        </BouncyPress>
      </View>
      {preview ? (
        <Image source={{ uri: preview }} style={styles.thumb} />
      ) : null}
      <TextInput
        style={styles.input}
        placeholder="Meal name"
        placeholderTextColor={HunterTheme.textMuted}
        value={label}
        onChangeText={setLabel}
      />
      <View style={styles.grid}>
        <Field label="kcal" value={kcal} onChange={setKcal} />
        <Field label="protein g" value={protein} onChange={setProtein} />
        <Field label="carbs g" value={carbs} onChange={setCarbs} />
        <Field label="fat g" value={fat} onChange={setFat} />
      </View>
      <TextInput
        style={styles.input}
        placeholder="Search catalog fix…"
        placeholderTextColor={HunterTheme.textMuted}
        value={search}
        onChangeText={(t) => {
          setSearch(t);
          const hit = searchFoodCatalog(t, 1)[0];
          if (hit && t.length > 2) {
            setLabel(hit.name);
            setKcal(String(hit.kcal));
            setProtein(String(hit.proteinG));
            setCarbs(String(hit.carbsG));
            setFat(String(hit.fatG));
          }
        }}
      />
      <BouncyPress style={styles.btn} onPress={saveMeal}>
        <Text style={styles.btnText}>Log meal</Text>
      </BouncyPress>
      <Text style={Type.caption}>
        Today eaten: {totals.kcal} kcal · {Math.round(totals.proteinG)}g protein ({meals.length} entries)
      </Text>
      <ScrollView style={{ maxHeight: 120, marginTop: 8 }}>
        {meals.map((m) => (
          <View key={m.id} style={styles.mealRow}>
            <Text style={styles.mealText}>
              {m.label} — {m.kcal} kcal
            </Text>
            <BouncyPress onPress={async () => { await deleteMeal(m.id); await reload(); }}>
              <Text style={styles.del}>undo</Text>
            </BouncyPress>
          </View>
        ))}
      </ScrollView>
    </Panel>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={Type.caption}>{label}</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        value={value}
        onChangeText={onChange}
        placeholderTextColor={HunterTheme.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  btn: {
    flex: 1,
    backgroundColor: HunterTheme.accentGlow,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontFamily: Fonts.bodyBold },
  btnSec: {
    flex: 1,
    borderWidth: 1,
    borderColor: HunterTheme.accent,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnSecText: { color: HunterTheme.accent, fontFamily: Fonts.bodyBold },
  thumb: { width: '100%', height: 140, borderRadius: 8, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    marginTop: 6,
    fontFamily: Fonts.body,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mealRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  mealText: { color: HunterTheme.text, fontSize: 12, fontFamily: Fonts.body },
  del: { color: HunterTheme.danger, fontFamily: Fonts.bodyBold, fontSize: 11 },
});