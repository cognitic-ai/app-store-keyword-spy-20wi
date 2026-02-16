import { AppResult } from "@/store/aso-store";
import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

interface AppCardProps {
  app: AppResult;
  rank?: number;
  onPress?: () => void;
  trailing?: React.ReactNode;
}

export default function AppCard({ app, rank, onPress, trailing }: AppCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        gap: 12,
        backgroundColor: pressed
          ? (AC.systemGray5 as any)
          : (AC.secondarySystemGroupedBackground as any),
        borderRadius: 12,
        borderCurve: "continuous",
      })}
    >
      {rank != null && (
        <Text
          style={{
            fontSize: 15,
            fontWeight: "700",
            fontVariant: ["tabular-nums"],
            color: AC.secondaryLabel as any,
            width: 28,
            textAlign: "center",
          }}
        >
          {rank}
        </Text>
      )}
      <Image
        source={{ uri: app.artworkUrl100 }}
        style={{
          width: 52,
          height: 52,
          borderRadius: 12,
          borderCurve: "continuous",
        }}
      />
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: AC.label as any,
          }}
        >
          {app.trackName}
        </Text>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 13,
            color: AC.secondaryLabel as any,
          }}
        >
          {app.sellerName}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text
            style={{
              fontSize: 12,
              color: AC.tertiaryLabel as any,
            }}
          >
            {app.primaryGenreName}
          </Text>
          {app.averageUserRating > 0 && (
            <Text
              style={{
                fontSize: 12,
                color: AC.tertiaryLabel as any,
                fontVariant: ["tabular-nums"],
              }}
            >
              {"★".repeat(Math.round(app.averageUserRating))}{" "}
              {app.averageUserRating.toFixed(1)}
            </Text>
          )}
        </View>
      </View>
      {trailing}
    </Pressable>
  );
}
