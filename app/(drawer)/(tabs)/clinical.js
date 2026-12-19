import Mesh from '../../../components/Mesh';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brand, DOCK_SPACE, glow, display, gradients } from '../../../constants/theme';
import { success, tap } from '../../../hooks/useHaptics';
import { useTheme } from '../../../hooks/useTheme';

const JOINTS = [
  { id: 'knee_flex', label: 'Knee Flexion', min: 0, max: 140, typical: 135, note: '0–135° typical active ROM; ~115° needed for stair/chair mechanics.' },
  { id: 'shoulder_abd', label: 'Shoulder Abd.', min: 0, max: 180, typical: 170, note: '0–170° typical active elevation; watch scapulohumeral rhythm above 90°.' },
  { id: 'ankle_df', label: 'Ankle Dorsiflex.', min: 0, max: 35, typical: 20, note: '0–20° typical non-weight-bearing; weight-bearing lunge aids gait progression.' },
  { id: 'cerv_rot', label: 'Cervical Rot.', min: 0, max: 90, typical: 80, note: '0–80° typical rotation; compare side-to-side symmetry and symptom response.' },
];

export default function ClinicalToolsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, fonts, shadow } = useTheme();

  // 1. Goniometry / ROM calculator
  const [selectedJointId, setSelectedJointId] = useState('knee_flex');
  const [angle, setAngle] = useState(110);

  // 2. NPRS pain scale (0 - 10)
  const [painScore, setPainScore] = useState(3);
  const [painNotes, setPainNotes] = useState([
    { id: 'n1', label: 'Baseline check', pain: 3, rom: 110 },
  ]);

  // 3. Rehab / mobility timer (seconds)
  const [presetSec, setPresetSec] = useState(45);
  const [remainingSec, setRemainingSec] = useState(45);
  const [running, setRunning] = useState(false);

  const joint = JOINTS.find((j) => j.id === selectedJointId) ?? JOINTS[0];

  useEffect(() => {
    if (!running) return undefined;
    const interval = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          success();
          return presetSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, presetSec]);

  const selectJoint = (item) => {
    tap();
    setSelectedJointId(item.id);
    setAngle(Math.min(item.max, Math.max(item.min, Math.round(item.typical * 0.8))));
  };

  const adjustAngle = (delta) => {
    tap();
    setAngle((prev) => Math.min(joint.max, Math.max(joint.min, prev + delta)));
  };

  const adjustPain = (next) => {
    tap();
    setPainScore(Math.min(10, Math.max(0, next)));
  };

  const saveSnapshot = () => {
    success();
    setPainNotes((prev) => [
      {
        id: `snap-${Date.now()}`,
        label: `${joint.label} check`,
        pain: painScore,
        rom: angle,
      },
      ...prev.slice(0, 4),
    ]);
  };

  const selectPreset = (sec) => {
    tap();
    setRunning(false);
    setPresetSec(sec);
    setRemainingSec(sec);
  };

  const romPct = Math.round(((angle - joint.min) / Math.max(1, joint.max - joint.min)) * 100);
  const painLabel =
    painScore === 0
      ? 'No pain'
      : painScore <= 3
      ? 'Mild (low irritability)'
      : painScore <= 6
      ? 'Moderate (monitor load)'
      : 'Severe (high irritability)';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <Mesh />
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 14,
        paddingHorizontal: 24,
        paddingBottom: DOCK_SPACE + insets.bottom,
      }}
    >
      <Text style={[styles.eyebrow, { color: colors.primary, fontFamily: fonts.bold }]}>
        PHYSIOTHERAPY WORKSPACE
      </Text>
      <Text style={[styles.title, { color: colors.text, fontFamily: fonts.extrabold }]}>
        Clinical Tools
      </Text>

      {/* Joint ROM & Goniometry */}
      <Text style={[styles.sectionTitle, { color: colors.muted, fontFamily: fonts.bold }]}>
        JOINT RANGE OF MOTION (ROM)
      </Text>
      <View style={[styles.card, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.jointRow}>
          {JOINTS.map((item) => {
            const active = item.id === joint.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => selectJoint(item)}
                style={[
                  styles.jointChip,
                  {
                    backgroundColor: active ? colors.chip : 'transparent',
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: active ? colors.primary : colors.textSoft }}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.angleBox}>
          <Pressable onPress={() => adjustAngle(-5)} style={[styles.stepBtn, { backgroundColor: colors.chip }]}>
            <Ionicons name="remove" size={22} color={colors.primary} />
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 46, color: colors.primary }}>{angle}°</Text>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 11.5, color: colors.muted }}>
              {romPct}% of {joint.max}° scale · Typical ~{joint.typical}°
            </Text>
          </View>
          <Pressable onPress={() => adjustAngle(5)} style={[styles.stepBtn, { backgroundColor: colors.chip }]}>
            <Ionicons name="add" size={22} color={colors.primary} />
          </Pressable>
        </View>

        <Text style={[styles.noteText, { fontFamily: fonts.regular, color: colors.textSoft }]}>{joint.note}</Text>
      </View>

      {/* NPRS Pain Scale */}
      <Text style={[styles.sectionTitle, { color: colors.muted, fontFamily: fonts.bold }]}>
        PAIN SCALE (NPRS 0–10)
      </Text>
      <View style={[styles.card, shadow, { backgroundColor: colors.surface, borderColor: colors.border, padding: 16 }]}>
        <View style={styles.painHeader}>
          <Text style={{ fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 35, color: colors.text }}>{painScore}/10</Text>
          <View style={[styles.badge, { backgroundColor: colors.chip }]}>
            <Text style={{ fontFamily: fonts.bold, fontSize: 11.5, color: colors.primary }}>{painLabel}</Text>
          </View>
        </View>

        <View style={styles.scaleRow}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
            const selected = painScore === n;
            return (
              <Pressable
                key={n}
                onPress={() => adjustPain(n)}
                style={[
                  styles.numCell,
                  {
                    backgroundColor: selected ? colors.primary : colors.chip,
                  },
                ]}
              >
                <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: selected ? '#fff' : colors.text }}>{n}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={saveSnapshot} style={{ marginTop: 14 }}>
          <LinearGradient
            colors={gradients.aurora}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.saveBtn, glow]}
          >
            <Ionicons name="bookmark-outline" size={17} color="#fff" />
            <Text style={{ fontFamily: fonts.bold, fontSize: 13.5, color: '#fff' }}>Log ROM & Pain Snapshot</Text>
          </LinearGradient>
        </Pressable>

        {painNotes.length > 0 && (
          <View style={{ marginTop: 14, gap: 8 }}>
            {painNotes.map((entry) => (
              <View
                key={entry.id}
                style={[styles.logItem, { backgroundColor: colors.background, borderColor: colors.border }]}
              >
                <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 12.5, color: colors.text }}>
                  {entry.label}
                </Text>
                <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: colors.primary }}>
                  {entry.rom}° · NPRS {entry.pain}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Rehab / Mobility Interval Timer */}
      <Text style={[styles.sectionTitle, { color: colors.muted, fontFamily: fonts.bold }]}>
        REHAB & MOBILITY TIMER
      </Text>
      <View style={[styles.card, shadow, { backgroundColor: colors.surface, borderColor: colors.border, padding: 16 }]}>
        <View style={styles.presetRow}>
          {[30, 45, 60, 90].map((sec) => {
            const on = presetSec === sec;
            return (
              <Pressable
                key={sec}
                onPress={() => selectPreset(sec)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: on ? colors.chip : 'transparent',
                    borderColor: on ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: on ? colors.primary : colors.textSoft }}>
                  {sec}s
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.timerDigits, { fontFamily: fonts.extrabold, color: colors.text }]}>
          00:{String(remainingSec).padStart(2, '0')}
        </Text>

        <View style={styles.timerActions}>
          <Pressable
            onPress={() => {
              tap();
              setRunning((r) => !r);
            }}
            style={[styles.timerBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name={running ? 'pause' : 'play'} size={18} color="#fff" />
            <Text style={{ fontFamily: fonts.bold, fontSize: 13.5, color: '#fff' }}>
              {running ? 'Pause' : 'Start'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              tap();
              setRunning(false);
              setRemainingSec(presetSec);
            }}
            style={[styles.timerBtn, { backgroundColor: colors.chip }]}
          >
            <Ionicons name="refresh" size={18} color={colors.primary} />
            <Text style={{ fontFamily: fonts.bold, fontSize: 13.5, color: colors.primary }}>Reset</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 11, letterSpacing: 1.4, marginBottom: 4 },
  title: { ...display(44), marginBottom: 8 },
  sectionTitle: { fontSize: 11, letterSpacing: 1.6, marginTop: 22, marginBottom: 10, marginLeft: 4 },
  card: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  jointRow: { gap: 8, padding: 14, paddingBottom: 6 },
  jointChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  angleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  stepBtn: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  noteText: { fontSize: 12, lineHeight: 18, paddingHorizontal: 16, paddingBottom: 16 },
  painHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  scaleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  numCell: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  saveBtn: {
    height: 46,
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  presetRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  presetChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  timerDigits: { fontSize: 40, textAlign: 'center', marginVertical: 14, letterSpacing: 1 },
  timerActions: { flexDirection: 'row', gap: 10 },
  timerBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});