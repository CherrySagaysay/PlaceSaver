import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out of your account?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              await logout();
              router.replace("/login");
            } catch (error) {
              Alert.alert(
                "Logout Failed",
                "Unable to log out. Please try again."
              );
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerLabel}>ACCOUNT</Text>
          <Text style={styles.title}>Your Profile</Text>
          <Text style={styles.subtitle}>
            Manage your account and preferences.
          </Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>

          <Text style={styles.userName}>
            {user?.name || "PlaceSaver User"}
          </Text>

          <Text style={styles.userEmail}>
            {user?.email || "No email available"}
          </Text>

          <View style={styles.accountBadge}>
            <Text style={styles.accountBadgeText}>
              PlaceSaver Member
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>FULL NAME</Text>
              <Text style={styles.infoValue}>
                {user?.name || "Not available"}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
              <Text style={styles.infoValue}>
                {user?.email || "Not available"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About PlaceSaver</Text>

          <View style={styles.infoCard}>
            <Text style={styles.aboutTitle}>Your places, all in one place.</Text>
            <Text style={styles.aboutText}>
              PlaceSaver helps you save, organize, and manage your favorite
              destinations so you can easily find the places that matter to you.
            </Text>
            <Text style={styles.versionText}>PlaceSaver Mobile App</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.pressed,
            isLoggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          <Text style={styles.logoutIcon}>↪</Text>
          <Text style={styles.logoutText}>
            {isLoggingOut ? "Logging out..." : "Log Out"}
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          Thank you for using PlaceSaver.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },
  container: {
    padding: 20,
    paddingBottom: 35,
  },
  header: {
    marginBottom: 22,
  },
  headerLabel: {
    color: "#0D9488",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#172B4D",
  },
  subtitle: {
    color: "#718096",
    fontSize: 14,
    marginTop: 6,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9EFF3",
    alignItems: "center",
    padding: 25,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 28,
    backgroundColor: "#DDF3EF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0D9488",
  },
  userName: {
    fontSize: 21,
    fontWeight: "800",
    color: "#172B4D",
  },
  userEmail: {
    fontSize: 13,
    color: "#718096",
    marginTop: 5,
  },
  accountBadge: {
    backgroundColor: "#E2F4F1",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 13,
  },
  accountBadgeText: {
    color: "#0D9488",
    fontSize: 12,
    fontWeight: "700",
  },
  section: {
    marginTop: 25,
  },
  sectionTitle: {
    color: "#172B4D",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E9EFF3",
  },
  infoItem: {
    paddingVertical: 7,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#94A3B8",
    marginBottom: 7,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
  },
  divider: {
    height: 1,
    backgroundColor: "#EDF1F5",
    marginVertical: 10,
  },
  aboutTitle: {
    color: "#172B4D",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 8,
  },
  aboutText: {
    color: "#718096",
    fontSize: 13,
    lineHeight: 21,
  },
  versionText: {
    color: "#0D9488",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 15,
  },
  logoutButton: {
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
  },
  logoutIcon: {
    color: "#DC2626",
    fontSize: 21,
    marginRight: 9,
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.75,
  },
  disabledButton: {
    opacity: 0.5,
  },
  footer: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 20,
  },
});
