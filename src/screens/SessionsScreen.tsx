import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import {
  hasActiveFilters,
  selectCategory,
  selectClearFilters,
  selectQuery,
  useFilterStore,
} from '@/data/filters';
import { useSessionsQuery } from '@/hooks/useSessions';
import type { MainTabsParamList, RootStackParamList } from '@/navigation/types';
import { SESSION_CATEGORIES, type CategoryFilter, type TutoringSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { colors, radius, spacing, typography } from '@/utils/theme';

type SessionsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const CATEGORY_FILTERS: readonly CategoryFilter[] = ['All', ...SESSION_CATEGORIES];

export function SessionsScreen({ navigation }: SessionsScreenProps) {
  const query = useFilterStore(selectQuery);
  const category = useFilterStore(selectCategory);
  const setQuery = useFilterStore((state) => state.setQuery);
  const setCategory = useFilterStore((state) => state.setCategory);
  const clearFilters = useFilterStore(selectClearFilters);

  const sessionsQuery = useSessionsQuery();
  const sessions = sessionsQuery.data ?? [];

  const visibleSessions = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category],
  );

  const isFiltering = hasActiveFilters(query, category);

  const openSession = useCallback(
    (session: TutoringSession) => {
      navigation.navigate('SessionDetails', { sessionId: session.id });
    },
    [navigation],
  );

  const retry = useCallback(() => {
    void sessionsQuery.refetch();
  }, [sessionsQuery]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.brand}>TutorHub</Text>
        <Text style={styles.campus}>USTP Villanueva Campus · Peer Tutoring</Text>
      </View>

      <View style={styles.body}>
        <FlatList
          data={visibleSessions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <SessionCard session={item} onPress={() => openSession(item)} />
          )}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          refreshing={sessionsQuery.isRefetching}
          onRefresh={retry}
          ListHeaderComponent={
            <View>
              <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color={colors.textMuted} />
                <TextInput
                  testID="session-search"
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search subject or tutor"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                  style={styles.searchInput}
                  accessibilityLabel="Search sessions"
                />
                {query.length > 0 ? (
                  <Text
                    onPress={() => setQuery('')}
                    style={styles.clear}
                    accessibilityRole="button"
                  >
                    Clear
                  </Text>
                ) : null}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {CATEGORY_FILTERS.map((filter) => (
                  <FilterChip
                    key={filter}
                    label={filter}
                    selected={category === filter}
                    onPress={() => setCategory(filter)}
                  />
                ))}
              </ScrollView>

              <View style={styles.countRow}>
                <Text style={styles.count}>
                  {visibleSessions.length}{' '}
                  {visibleSessions.length === 1 ? 'session' : 'sessions'}
                  {isFiltering ? ` of ${sessions.length}` : ' available'}
                </Text>
                {isFiltering ? (
                  <Text
                    onPress={clearFilters}
                    style={styles.reset}
                    accessibilityRole="button"
                    testID="clear-filters"
                  >
                    Clear filters
                  </Text>
                ) : null}
              </View>
            </View>
          }
          ListEmptyComponent={
            sessionsQuery.isLoading ? (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.navy} />
                <Text style={styles.loadingText}>Loading sessions…</Text>
              </View>
            ) : sessionsQuery.isError ? (
              <StatusView
                tone="error"
                icon="⚠️"
                title="Could not load sessions"
                message={
                  sessionsQuery.error instanceof Error
                    ? sessionsQuery.error.message
                    : 'Check your connection and try again.'
                }
                actionLabel="Retry"
                onAction={retry}
              />
            ) : (
              <StatusView
                icon="🔍"
                title="No sessions found"
                message="Try a different subject or tutor name, or choose another category."
                actionLabel={isFiltering ? 'Clear filters' : undefined}
                onAction={isFiltering ? clearFilters : undefined}
              />
            )
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  brand: {
    fontSize: typography.title + 4,
    fontWeight: '800',
    color: colors.textOnNavy,
    letterSpacing: 0.4,
  },
  campus: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textOnNavyMuted,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: 'hidden',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    paddingVertical: spacing.md,
    fontSize: typography.body,
    color: colors.text,
  },
  clear: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.navySoft,
    paddingLeft: spacing.sm,
  },
  chipRow: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  count: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.textMuted,
  },
  reset: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.navySoft,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.small,
    color: colors.textMuted,
  },
});
