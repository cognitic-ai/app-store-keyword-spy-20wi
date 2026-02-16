import EmptyState from "@/components/empty-state";
import SectionHeader from "@/components/section-header";
import { useASOStore } from "@/store/aso-store";
import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import { useCallback } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

export default function KeywordsScreen() {
  const { trackedKeywords, removeKeyword } = useASOStore();

  const handleRemove = useCallback(
    (keyword: string) => {
      if (process.env.EXPO_OS === "web") {
        removeKeyword(keyword);
        return;
      }
      Alert.alert(
        "Remove Keyword",
        `Stop tracking "${keyword}"?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Remove",
            style: "destructive",
            onPress: () => removeKeyword(keyword),
          },
        ]
      );
    },
    [removeKeyword]
  );

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, gap: 8 }}
    >
      {trackedKeywords.length === 0 && (
        <EmptyState
          sfSymbol="tag"
          title="No Tracked Keywords"
          subtitle="Search for apps and track keywords to monitor your rankings and see which apps compete for the same terms."
        />
      )}

      {trackedKeywords.length > 0 && (
        <SectionHeader
          title={`${trackedKeywords.length} tracked keyword${trackedKeywords.length !== 1 ? "s" : ""}`}
        />
      )}

      {trackedKeywords.map((tk) => (
        <View
          key={tk.keyword}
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
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                selectable
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: AC.label as any,
                }}
              >
                {tk.keyword}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: AC.secondaryLabel as any,
                }}
              >
                {tk.apps.length} apps ranking · Added{" "}
                {new Date(tk.addedAt).toLocaleDateString()}
              </Text>
            </View>
            <Pressable
              onPress={() => handleRemove(tk.keyword)}
              style={({ pressed }) => ({
                padding: 8,
                borderRadius: 20,
                borderCurve: "continuous",
                backgroundColor: pressed
                  ? (AC.systemGray4 as any)
                  : (AC.systemGray5 as any),
              })}
              hitSlop={8}
            >
              <Image
                source="sf:trash"
                style={{
                  fontSize: 15,
                  color: AC.systemRed as any,
                }}
              />
            </Pressable>
          </View>

          {/* Top 5 apps for this keyword */}
          <View style={{ gap: 6 }}>
            {tk.apps.slice(0, 5).map((app, i) => (
              <View
                key={app.trackId}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    fontVariant: ["tabular-nums"],
                    color: AC.secondaryLabel as any,
                    width: 22,
                    textAlign: "center",
                  }}
                >
                  {i + 1}
                </Text>
                <Image
                  source={{ uri: app.artworkUrl100 }}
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
                    {app.trackName}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      color: AC.tertiaryLabel as any,
                    }}
                  >
                    {app.sellerName}
                  </Text>
                </View>
              </View>
            ))}
            {tk.apps.length > 5 && (
              <Text
                style={{
                  fontSize: 13,
                  color: AC.tertiaryLabel as any,
                  textAlign: "center",
                  paddingTop: 4,
                }}
              >
                +{tk.apps.length - 5} more apps
              </Text>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
