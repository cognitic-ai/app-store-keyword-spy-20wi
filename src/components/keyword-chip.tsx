import * as AC from "@bacons/apple-colors";
import { Pressable, Text } from "react-native";

interface KeywordChipProps {
  keyword: string;
  isTracked?: boolean;
  onPress?: () => void;
  frequency?: number;
}

export default function KeywordChip({
  keyword,
  isTracked,
  onPress,
  frequency,
}: KeywordChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        borderCurve: "continuous",
        gap: 4,
        backgroundColor: isTracked
          ? (AC.systemBlue as any)
          : pressed
          ? (AC.systemGray4 as any)
          : (AC.systemGray5 as any),
      })}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: "500",
          color: isTracked ? "white" : (AC.label as any),
        }}
      >
        {keyword}
      </Text>
      {frequency != null && (
        <Text
          style={{
            fontSize: 11,
            fontWeight: "600",
            fontVariant: ["tabular-nums"],
            color: isTracked
              ? "rgba(255,255,255,0.7)"
              : (AC.tertiaryLabel as any),
          }}
        >
          {frequency}
        </Text>
      )}
    </Pressable>
  );
}
