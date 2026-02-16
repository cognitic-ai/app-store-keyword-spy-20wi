import * as AC from "@bacons/apple-colors";
import { Text, View } from "react-native";

interface SectionHeaderProps {
  title: string;
  trailing?: React.ReactNode;
}

export default function SectionHeader({ title, trailing }: SectionHeaderProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 4,
        paddingVertical: 8,
      }}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: "600",
          color: AC.secondaryLabel as any,
          textTransform: "uppercase",
          letterSpacing: 0.5,
        }}
      >
        {title}
      </Text>
      {trailing}
    </View>
  );
}
