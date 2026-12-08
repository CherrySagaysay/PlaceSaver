
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
    const router = useRouter();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        setError("");
        setIsLoading(true);

        try {
            await login(email.trim(), password);
            router.replace("/");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Login failed. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <View style={styles.logo}>
                            <Text style={styles.logoText}>P</Text>
                        </View>

                        <Text style={styles.title}>PlaceSaver</Text>

                        <Text style={styles.subtitle}>
                            Your favorite places, all in one place.
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.formTitle}>
                            Welcome back!
                        </Text>

                        <Text style={styles.formSubtitle}>
                            Sign in to continue to your account.
                        </Text>

                        <Text style={styles.label}>Email Address</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email"
                            placeholderTextColor="#94A3B8"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="email"
                        />

                        <Text style={styles.label}>Password</Text>

                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Enter your password"
                                placeholderTextColor="#94A3B8"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoComplete="current-password"
                            />

                            <Pressable
                                onPress={() =>
                                    setShowPassword(!showPassword)
                                }
                                accessibilityRole="button"
                                accessibilityLabel={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                <Text style={styles.showPassword}>
                                    {showPassword ? "Hide" : "Show"}
                                </Text>
                            </Pressable>
                        </View>

                        {error ? (
                            <View style={styles.errorContainer}>
                                <Text style={styles.errorText}>
                                    {error}
                                </Text>
                            </View>
                        ) : null}

                        <Pressable
                            style={[
                                styles.loginButton,
                                isLoading && styles.disabledButton,
                            ]}
                            onPress={handleLogin}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.loginButtonText}>
                                    Sign In
                                </Text>
                            )}
                        </Pressable>

                        <View style={styles.registerContainer}>
                            <Text style={styles.registerText}>
                                Don't have an account?
                            </Text>

                            <Pressable
                                onPress={() => router.push("/register")}
                            >
                                <Text style={styles.registerLink}>
                                    {" "}Create Account
                                </Text>
                            </Pressable>
                        </View>
                    </View>

                    <Text style={styles.footer}>
                        Save your favorite places, anytime and anywhere.
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F3F6FC",
    },

    container: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 30,
    },

    header: {
        alignItems: "center",
        marginBottom: 30,
    },

    logo: {
        width: 68,
        height: 68,
        borderRadius: 20,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 14,
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.20,
        shadowRadius: 10,
        elevation: 5,
    },

    logoText: {
        fontSize: 36,
        fontWeight: "800",
        color: "#FFFFFF",
    },

    title: {
        fontSize: 29,
        fontWeight: "800",
        color: "#1E293B",
        letterSpacing: -0.7,
    },

    subtitle: {
        fontSize: 14,
        color: "#64748B",
        textAlign: "center",
        marginTop: 7,
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 24,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: "#E8EDF5",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3,
    },

    formTitle: {
        fontSize: 23,
        fontWeight: "800",
        color: "#1E293B",
    },

    formSubtitle: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 6,
        marginBottom: 25,
    },

    label: {
        fontSize: 14,
        fontWeight: "700",
        color: "#334155",
        marginBottom: 9,
    },

    input: {
        height: 54,
        borderWidth: 1,
        borderColor: "#DCE3ED",
        borderRadius: 13,
        paddingHorizontal: 15,
        fontSize: 15,
        color: "#1E293B",
        backgroundColor: "#FAFBFE",
        marginBottom: 20,
    },

    passwordContainer: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#DCE3ED",
        borderRadius: 13,
        paddingHorizontal: 15,
        backgroundColor: "#FAFBFE",
        marginBottom: 20,
    },

    passwordInput: {
        flex: 1,
        height: "100%",
        fontSize: 15,
        color: "#1E293B",
    },

    showPassword: {
        fontSize: 13,
        fontWeight: "700",
        color: "#2563EB",
        paddingLeft: 10,
    },

    errorContainer: {
        backgroundColor: "#FEF2F2",
        borderRadius: 10,
        padding: 12,
        marginBottom: 15,
    },

    errorText: {
        color: "#DC2626",
        fontSize: 13,
        lineHeight: 19,
    },

    loginButton: {
        height: 54,
        borderRadius: 13,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 3,
    },

    disabledButton: {
        opacity: 0.65,
    },

    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "800",
    },

    registerContainer: {
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
        marginTop: 25,
    },

    registerText: {
        fontSize: 13,
        color: "#64748B",
    },

    registerLink: {
        fontSize: 13,
        fontWeight: "800",
        color: "#2563EB",
    },

    footer: {
        textAlign: "center",
        fontSize: 12,
        color: "#94A3B8",
        marginTop: 27,
    },
});
