import KeywordChip from "@/components/keyword-chip";
import SectionHeader from "@/components/section-header";
import {
  AppResult,
  extractKeywords,
  searchAppStore,
  useASOStore,
} from "@/store/aso-store";
import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function AppDetailScreen() {
  const params = useLocalSearchParams<{ trackId: string; data: string }>();
  const app: AppResult = useMemo(
    () => JSON.parse(params.data || "{}"),
    [params.data]
  );
  const keywords = useMemo(() => extractKeywords(app), [app]);
  const { trackApp, isAppTracked, trackKeyword, isKeywordTracked } =
    useASOStore();
  const tracked = isAppTracked(app.trackId);

  const [relatedApps, setRelatedApps] = useState<
    Record<string, AppResult[]>
  >({});
  const [loadingKeyword, setLoadingKeyword] = useState<string | null>(null);
  const [expandedKeyword, setExpandedKeyword] = useState<string | null>(null);

  const handleTrackApp = useCallback(() => {
    if (!tracked) {
      trackApp(app, keywords.slice(0, 10));
    }
  }, [tracked, trackApp, app, keywords]);

  const handleKeywordTap = useCallback(
    async (keyword: string) => {
      if (expandedKeyword === keyword) {
        setExpandedKeyword(null);
        return;
      }
      setExpandedKeyword(keyword);

      if (!relatedApps[keyword]) {
        setLoadingKeyword(keyword);
        try {
          const results = await searchAppStore(keyword, 10);
          setRelatedApps((prev) => ({ ...prev, [keyword]: results }));
        } catch {
          setRelatedApps((prev) => ({ ...prev, [keyword]: [] }));
        } finally {
          setLoadingKeyword(null);
        }
      }
    },
    [expandedKeyword, relatedApps]
  );

  const handleTrackKeywordFromDetail = useCallback(
    (keyword: string) => {
      if (!isKeywordTracked(keyword) && relatedApps[keyword]) {
        trackKeyword(keyword, relatedApps[keyword]);
      }
    },
    [isKeywordTracked, relatedApps, trackKeyword]
  );

  return (
    <>
      <Stack.Screen options={{ title: app.trackName }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 16 }}
      >
        {/* App Header */}
        <View
          style={{
            flexDirection: "row",
            gap: 14,
            alignItems: "center",
            padding: 16,
            backgroundColor: AC.secondarySystemGroupedBackground as any,
            borderRadius: 16,
            borderCurve: "continuous",
          }}
        >
          <Image
            source={{ uri: app.artworkUrl100 }}
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              borderCurve: "continuous",
            }}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              selectable
              style={{
                fontSize: 20,
                fontWeight: "700",
                color: AC.label as any,
              }}
            >
              {app.trackName}
            </Text>
            <Text
              selectable
              style={{
                fontSize: 14,
                color: AC.secondaryLabel as any,
              }}
            >
              {app.sellerName}
            </Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Text
                style={{
                  fontSize: 13,
                  color: AC.tertiaryLabel as any,
                }}
              >
                {app.primaryGenreName}
              </Text>
              {app.averageUserRating > 0 && (
                <Text
                  style={{
                    fontSize: 13,
                    color: AC.systemYellow as any,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  ★ {app.averageUserRating.toFixed(1)} (
                  {formatNumber(app.userRatingCount)})
                </Text>
              )}
            </View>
          </View>
          <Pressable
            onPress={handleTrackApp}
            disabled={tracked}
            style={({ pressed }) => ({
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
              borderCurve: "continuous",
              backgroundColor: tracked
                ? (AC.systemGray5 as any)
                : (AC.systemBlue as any),
              opacity: pressed && !tracked ? 0.8 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: tracked
                  ? (AC.secondaryLabel as any)
                  : "white",
              }}
            >
              {tracked ? "Tracked" : "Track"}
            </Text>
          </Pressable>
        </View>

        {/* Keywords Section */}
        <View>
          <SectionHeader
            title={`Extracted Keywords (${keywords.length})`}
          />
          <Text
            style={{
              fontSize: 13,
              color: AC.secondaryLabel as any,
              marginBottom: 10,
              paddingHorizontal: 4,
            }}
          >
            Tap a keyword to see competing apps for that term
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {keywords.map((kw) => (
              <KeywordChip
                key={kw}
                keyword={kw}
                isTracked={isKeywordTracked(kw)}
                onPress={() => handleKeywordTap(kw)}
              />
            ))}
          </View>
        </View>

        {/* Expanded keyword results */}
        {expandedKeyword && (
          <View
            style={{
              backgroundColor: AC.secondarySystemGroupedBackground as any,
              borderRadius: 14,
              borderCurve: "continuous",
              padding: 14,
              gap: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: AC.label as any,
                }}
              >
                Apps ranking for "{expandedKeyword}"
              </Text>
              {!isKeywordTracked(expandedKeyword) &&
                relatedApps[expandedKeyword]?.length > 0 && (
                  <Pressable
                    onPress={() =>
                      handleTrackKeywordFromDetail(expandedKeyword)
                    }
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 14,
                      borderCurve: "continuous",
                      backgroundColor: AC.systemBlue as any,
                      opacity: pressed ? 0.8 : 1,
                    })}
                  >
                    <Image
                      source="sf:plus"
                      style={{ fontSize: 11, color: "white" }}
                    />
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        color: "white",
                      }}
                    >
                      Track
                    </Text>
                  </Pressable>
                )}
            </View>

            {loadingKeyword === expandedKeyword && (
              <ActivityIndicator style={{ paddingVertical: 20 }} />
            )}

            {relatedApps[expandedKeyword]?.map((relApp, i) => (
              <View
                key={relApp.trackId}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingVertical: 6,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    fontVariant: ["tabular-nums"],
                    color: AC.secondaryLabel as any,
                    width: 24,
                    textAlign: "center",
                  }}
                >
                  {i + 1}
                </Text>
                <Image
                  source={{ uri: relApp.artworkUrl100 }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    borderCurve: "continuous",
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: AC.label as any,
                    }}
                  >
                    {relApp.trackName}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      color: AC.secondaryLabel as any,
                    }}
                  >
                    {relApp.sellerName}
                  </Text>
                </View>
                {relApp.trackId === app.trackId && (
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 8,
                      borderCurve: "continuous",
                      backgroundColor: AC.systemGreen as any,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: "white",
                      }}
                    >
                      YOU
                    </Text>
                  </View>
                )}
              </View>
            ))}

            {relatedApps[expandedKeyword]?.length === 0 &&
              loadingKeyword !== expandedKeyword && (
                <Text
                  style={{
                    fontSize: 14,
                    color: AC.secondaryLabel as any,
                    textAlign: "center",
                    paddingVertical: 20,
                  }}
                >
                  No results found
                </Text>
              )}
          </View>
        )}

        {/* Description */}
        <View>
          <SectionHeader title="App Description" />
          <View
            style={{
              backgroundColor: AC.secondarySystemGroupedBackground as any,
              borderRadius: 14,
              borderCurve: "continuous",
              padding: 14,
            }}
          >
            <Text
              selectable
              style={{
                fontSize: 14,
                lineHeight: 20,
                color: AC.label as any,
              }}
              numberOfLines={15}
            >
              {app.description}
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}
