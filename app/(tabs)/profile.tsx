
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  Modal,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import { LogOut, X, ShieldCheck } from "lucide-react-native";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const performLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await logout();
      setShowLogoutModal(false);
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);

      Alert.alert(
        "Logout Failed",
        "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>
          <Text style={styles.title}>Your Profile</Text>
          <Text style={styles.subtitle}>
            Your account, your places, your memories.
          </Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          </View>

          <Text style={styles.userName}>
            {user?.name || "PlaceSaver User"}
          </Text>

          <Text style={styles.userEmail}>
            {user?.email || "No email available"}
          </Text>

          <View style={styles.accountBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.accountBadgeText}>
              PlaceSaver Member
            </Text>
          </View>

          <View style={styles.profileDivider} />

          <Text style={styles.profileMessage}>
            Every place you save becomes a memory worth keeping.
          </Text>
        </View>

        {/* Account Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>PERSONAL DETAILS</Text>
              <Text style={styles.sectionTitle}>
                Account Information
              </Text>
            </View>

            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>♙</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Text style={styles.infoIconText}>♙</Text>
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>FULL NAME</Text>
                <Text style={styles.infoValue}>
                  {user?.name || "Not available"}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Text style={styles.infoIconText}>✉</Text>
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
                <Text style={styles.infoValue}>
                  {user?.email || "Not available"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* About PlaceSaver */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>GET TO KNOW US</Text>
              <Text style={styles.sectionTitle}>About PlaceSaver</Text>
            </View>

            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>✦</Text>
            </View>
          </View>

          <View style={styles.aboutCard}>
            <View style={styles.aboutAccent} />

            <Text style={styles.aboutTitle}>
              Your places, all in one place.
            </Text>

            <Text style={styles.aboutText}>
              PlaceSaver helps you save, organize, and manage your favorite
              destinations so you can easily find the places that matter to you.
            </Text>

            <View style={styles.aboutFooter}>
              <View style={styles.aboutLogo}>
                <Text style={styles.aboutLogoText}>P</Text>
              </View>

              <View>
                <Text style={styles.versionName}>PlaceSaver</Text>
                <Text style={styles.versionText}>
                  Mobile Application
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <Pressable
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.pressed,
              isLoggingOut && styles.disabledButton,
            ]}
            onPress={() => setShowLogoutModal(true)}
            disabled={isLoggingOut}
          >
            <LogOut size={19} color="#DC2626" />
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Made for the places worth remembering.
        </Text>
      </ScrollView>

      {/* Custom Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!isLoggingOut) {
            setShowLogoutModal(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Close Button */}
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowLogoutModal(false)}
              disabled={isLoggingOut}
            >
              <X size={20} color="#64748B" />
            </Pressable>

            {/* Logout Icon */}
            <View style={styles.modalIconContainer}>
              <LogOut size={32} color="#DC2626" />
            </View>

            {/* Modal Content */}
            <Text style={styles.modalTitle}>Log Out?</Text>

            <Text style={styles.modalMessage}>
              Are you sure you want to log out of your PlaceSaver account?
            </Text>

            <View style={styles.modalInfo}>
              <ShieldCheck size={16} color="#0D9488" />
              <Text style={styles.modalInfoText}>
                Your saved places will remain in your account.
              </Text>
            </View>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => setShowLogoutModal(false)}
                disabled={isLoggingOut}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.confirmLogoutButton,
                  pressed && styles.pressed,
                  isLoggingOut && styles.disabledButton,
                ]}
                onPress={performLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <LogOut size={17} color="#FFFFFF" />
                    <Text style={styles.confirmLogoutText}>Log Out</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8F7",
  },
  container: {
    padding: 22,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 2.2,
    color: "#0D9488",
    marginBottom: 11,
  },
  title: {
    fontSize: 31,
    fontWeight: "900",
    color: "#153D35",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: "#82918C",
  },
  profileCard: {
    backgroundColor: "#DDF2EC",
    borderRadius: 25,
    alignItems: "center",
    padding: 25,
  },
  avatarOuter: {
    padding: 6,
    borderRadius: 35,
    backgroundColor: "#C5E9DF",
    marginBottom: 14,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 29,
    backgroundColor: "#0D9488",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  userName: {
    fontSize: 22,
    fontWeight: "900",
    color: "#153D35",
    textAlign: "center",
  },
  userEmail: {
    fontSize: 13,
    color: "#66877E",
    marginTop: 6,
    textAlign: "center",
  },
  accountBadge: {
    backgroundColor: "#C8EADF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#0D9488",
    marginRight: 7,
  },
  accountBadgeText: {
    color: "#28796D",
    fontSize: 12,
    fontWeight: "800",
  },
  profileDivider: {
    width: "100%",
    height: 1,
    backgroundColor: "#C5E5DB",
    marginVertical: 20,
  },
  profileMessage: {
    fontSize: 13,
    lineHeight: 20,
    color: "#64877E",
    textAlign: "center",
  },
  section: {
    marginTop: 30,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.8,
    color: "#0D9488",
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#153D35",
  },
  sectionIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#DDF2EC",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionIconText: {
    fontSize: 22,
    color: "#0D9488",
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E3ECE8",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E5F4EF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  infoIconText: {
    fontSize: 19,
    color: "#0D9488",
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
    color: "#94A69F",
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#24483F",
  },
  divider: {
    height: 1,
    backgroundColor: "#EDF2EF",
    marginVertical: 10,
  },
  aboutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E3ECE8",
    overflow: "hidden",
  },
  aboutAccent: {
    width: 42,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#0D9488",
    marginBottom: 16,
  },
  aboutTitle: {
    color: "#153D35",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 9,
  },
  aboutText: {
    color: "#82918C",
    fontSize: 13,
    lineHeight: 21,
  },
  aboutFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: "#EDF2EF",
  },
  aboutLogo: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "#0D9488",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  aboutLogoText: {
    fontSize: 20,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  versionName: {
    fontSize: 13,
    fontWeight: "900",
    color: "#28796D",
  },
  versionText: {
    fontSize: 11,
    color: "#94A69F",
    marginTop: 3,
  },
  logoutSection: {
    marginTop: 30,
  },
  logoutButton: {
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 17,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "900",
  },
  pressed: {
    opacity: 0.75,
  },
  disabledButton: {
    opacity: 0.5,
  },
  footer: {
    textAlign: "center",
    color: "#94A69F",
    fontSize: 11,
    marginTop: 22,
  },

  // Custom Logout Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  modalCard: {
    width: "100%",
    maxWidth: 390,
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E3ECE8",
  },
  modalCloseButton: {
    position: "absolute",
    top: 15,
    right: 15,
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: "#F1F5F4",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  modalIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: "#FFF1F0",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: "#153D35",
    marginBottom: 9,
  },
  modalMessage: {
    fontSize: 14,
    lineHeight: 22,
    color: "#82918C",
    textAlign: "center",
    marginBottom: 19,
    paddingHorizontal: 5,
  },
  modalInfo: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF7F4",
    borderRadius: 12,
    padding: 12,
    marginBottom: 23,
    gap: 8,
  },
  modalInfoText: {
    color: "#28796D",
    fontSize: 11,
    fontWeight: "700",
    flexShrink: 1,
  },
  modalActions: {
    width: "100%",
    flexDirection: "row",
    gap: 11,
  },
  cancelButton: {
    flex: 1,
    minHeight: 49,
    borderRadius: 13,
    backgroundColor: "#F1F5F4",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    color: "#45645B",
    fontSize: 14,
    fontWeight: "800",
  },
  confirmLogoutButton: {
    flex: 1,
    minHeight: 49,
    borderRadius: 13,
    backgroundColor: "#DC2626",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  confirmLogoutText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
