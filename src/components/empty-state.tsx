import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import { Text, View } from "react-native";

interface EmptyStateProps {
  sfSymbol: string;
  title: string;
  subtitle: string;
}

export default function EmptyState({ sfSymbol, title, subtitle }: EmptyStateProps) {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 40,
        paddingVertical: 80,
        gap: 12,
      }}
    >
      <Image
        source={`sf:${sfSymbol}`}
        style={{
          fontSize: 44,
          color: AC.tertiaryLabel as any,
          marginBottom: 4,
        }}
      />
      <Text
        selectable
        style={{
          fontSize: 20,
          fontWeight: "600",
          color: AC.label as any,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      <Text
        selectable
        style={{
          fontSize: 15,
          color: AC.secondaryLabel as any,
          textAlign: "center",
          lineHeight: 21,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
}
