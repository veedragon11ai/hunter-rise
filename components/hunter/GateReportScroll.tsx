import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Fonts, Type } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

const PAGE_W = Dimensions.get('window').width - 32;

export function GateReportScroll({ pages }: { pages: { label: string; body: string }[] }) {
  return (
    <View>
      <Text style={Type.section}>Weekly gate report</Text>
      <Text style={Type.caption}>Swipe → for combat, patrol, verdict</Text>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator
        decelerationRate="fast"
        style={styles.scroller}
        contentContainerStyle={{ paddingRight: 8 }}>
        {pages.map((p) => (
          <View key={p.label} style={[styles.page, { width: PAGE_W }]}>
            <Text style={styles.pageLabel}>{p.label}</Text>
            <Text style={styles.pageBody}>{p.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroller: { marginTop: 8 },
  page: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 10,
    backgroundColor: '#0c101a',
    padding: 14,
    marginRight: 10,
    minHeight: 168,
  },
  pageLabel: {
    ...Type.systemLabel,
    marginBottom: 10,
    color: HunterTheme.success,
  },
  pageBody: {
    fontFamily: Fonts.mono,
    fontSize: 11,
    lineHeight: 17,
    color: HunterTheme.text,
  },
});