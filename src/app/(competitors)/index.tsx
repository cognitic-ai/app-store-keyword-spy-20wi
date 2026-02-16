import EmptyState from "@/components/empty-state";
import KeywordChip from "@/components/keyword-chip";
import SectionHeader from "@/components/section-header";
import { useASOStore } from "@/store/aso-store";
import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCallback } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

export default function CompetitorsScreen() {
  const { trackedApps, removeApp } = useASOStore();

  const handleRemove = useCallback(
    (trackId: number, name: string) => {
      if (process.env.EXPO_OS === "web") {
        removeApp(trackId);
        return;
      }
      Alert.alert(
        "Remove Competitor",
        `Stop tracking "${name}"?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Remove",
            style: "destructive",
            onPress: () => removeApp(trackId),
          },
        ]
      );
    },
    [removeApp]
  );

  const handleAppPress = useCallback(
    (app: any) => {
      router.push({
        pathname: "/(competitors)/app-detail",
        params: {
          trackId: app.trackId.toString(),
          data: JSON.stringify(app),
        },
      });
    },
    []
  );

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, gap: 8 }}
    >
      {trackedApps.length === 0 && (
        <EmptyState
          sfSymbol="person.2"
          title="No Tracked Competitors"
          subtitle="Search for apps and track them as competitors to monitor the keywords they rank for."
        />
      )}

      {trackedApps.length > 0 && (
        <SectionHeader
          title={`${trackedApps.length} tracked competitor${trackedApps.length !== 1 ? "s" : ""}`}
        />
      )}

      {trackedApps.map((ta) => (
        <Pressable
          key={ta.app.trackId}
          onPress={() => handleAppPress(ta.app)}
          style={({ pressed }) => ({
            backgroundColor: pressed
              ? (AC.systemGray5 as any)
              : (AC.secondarySystemGroupedBackground as any),
            borderRadius: 14,
            borderCurve: "continuous",
            padding: 14,
            gap: 12,
          })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <Image
              source={{ uri: ta.app.artworkUrl100 }}
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                borderCurve: "continuous",
              }}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 17,
                  fontWeight: "600",
                  color: AC.label as any,
                }}
              >
                {ta.app.trackName}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 13,
                  color: AC.secondaryLabel as any,
                }}
              >
                {ta.app.sellerName} · {ta.app.primaryGenreName}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: AC.tertiaryLabel as any,
                }}
              >
                {ta.keywords.length} keywords · Added{" "}
                {new Date(ta.addedAt).toLocaleDateString()}
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  handleRemove(ta.app.trackId, ta.app.trackName);
                }}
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
              <Image
                source="sf:chevron.right"
                style={{
                  fontSize: 14,
                  color: AC.tertiaryLabel as any,
                }}
              />
            </View>
          </View>

          {/* Keyword chips */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            {ta.keywords.slice(0, 8).map((kw) => (
              <KeywordChip key={kw} keyword={kw} />
            ))}
            {ta.keywords.length > 8 && (
              <View
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 16,
                  borderCurve: "continuous",
                  backgroundColor: AC.systemGray5 as any,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: AC.tertiaryLabel as any,
                  }}
                >
                  +{ta.keywords.length - 8}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
