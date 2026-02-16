import AppCard from "@/components/app-card";
import EmptyState from "@/components/empty-state";
import SectionHeader from "@/components/section-header";
import useSearch from "@/hooks/use-search";
import {
  AppResult,
  searchAppStore,
  useASOStore,
} from "@/store/aso-store";
import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function SearchScreen() {
  const search = useSearch({ placeholder: "Search App Store..." });
  const [results, setResults] = useState<AppResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { trackKeyword, isKeywordTracked } = useASOStore();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!search.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setSearched(true);
      try {
        const data = await searchAppStore(search.trim());
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  const handleAppPress = useCallback((app: AppResult) => {
    router.push({
      pathname: "/(search)/app-detail",
      params: {
        trackId: app.trackId.toString(),
        data: JSON.stringify(app),
      },
    });
  }, []);

  const handleTrackKeyword = useCallback(() => {
    if (search.trim() && results.length > 0) {
      trackKeyword(search.trim(), results);
    }
  }, [search, results, trackKeyword]);

  const tracked = search.trim() ? isKeywordTracked(search.trim()) : false;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, gap: 8 }}
    >
      {!searched && !loading && (
        <EmptyState
          sfSymbol="magnifyingglass"
          title="Search the App Store"
          subtitle="Search for any app to discover the keywords it ranks for and track your competitors."
        />
      )}

      {loading && (
        <View style={{ paddingVertical: 60, alignItems: "center" }}>
          <ActivityIndicator size="large" />
          <Text
            style={{
              marginTop: 12,
              fontSize: 15,
              color: AC.secondaryLabel as any,
            }}
          >
            Searching App Store...
          </Text>
        </View>
      )}

      {searched && !loading && results.length === 0 && (
        <EmptyState
          sfSymbol="xmark.circle"
          title="No Results"
          subtitle={`No apps found for "${search}". Try a different search term.`}
        />
      )}

      {!loading && results.length > 0 && (
        <>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <SectionHeader
              title={`Results for "${search}"`}
            />
            <Pressable
              onPress={handleTrackKeyword}
              disabled={tracked}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 20,
                borderCurve: "continuous",
                backgroundColor: tracked
                  ? (AC.systemGray5 as any)
                  : pressed
                  ? (AC.systemBlue as any)
                  : (AC.systemBlue as any),
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Image
                source={tracked ? "sf:checkmark" : "sf:plus"}
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: tracked
                    ? (AC.secondaryLabel as any)
                    : "white",
                }}
              />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: tracked
                    ? (AC.secondaryLabel as any)
                    : "white",
                }}
              >
                {tracked ? "Tracked" : "Track Keyword"}
              </Text>
            </Pressable>
          </View>

          <View style={{ gap: 6 }}>
            {results.map((app, i) => (
              <AppCard
                key={app.trackId}
                app={app}
                rank={i + 1}
                onPress={() => handleAppPress(app)}
                trailing={
                  <Image
                    source="sf:chevron.right"
                    style={{
                      fontSize: 14,
                      color: AC.tertiaryLabel as any,
                    }}
                  />
                }
              />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}
