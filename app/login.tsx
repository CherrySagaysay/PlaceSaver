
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
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <View style={styles.logo}>
                            <Text style={styles.logoText}>P</Text>
                        </View>

                        <Text style={styles.title}>PlaceSaver</Text>

                        <Text style={styles.subtitle}>
                            Welcome back! Sign in to manage your favorite places.
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.formTitle}>Login to your account</Text>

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
                        />

                        <Text style={styles.label}>Password</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Enter your password"
                            placeholderTextColor="#94A3B8"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />

                        {error ? (
                            <Text style={styles.errorText}>{error}</Text>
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
                                <Text style={styles.loginButtonText}>Login</Text>
                            )}
                        </Pressable>

                        <View style={styles.registerContainer}>
                            <Text style={styles.registerText}>
                                Don't have an account?
                            </Text>

                            <Pressable onPress={() => router.push("/register")}>
                                <Text style={styles.registerLink}> Register</Text>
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
        backgroundColor: "#F4F8FC",
    },

    container: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
    },

    header: {
        alignItems: "center",
        marginBottom: 28,
    },

    logo: {
        width: 65,
        height: 65,
        borderRadius: 20,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },

    logoText: {
        fontSize: 34,
        fontWeight: "bold",
        color: "#FFFFFF",
    },

    title: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#1E293B",
    },

    subtitle: {
        fontSize: 14,
        color: "#64748B",
        textAlign: "center",
        marginTop: 8,
        lineHeight: 21,
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 22,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    formTitle: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#1E293B",
        marginBottom: 22,
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginBottom: 8,
    },

    input: {
        height: 50,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 12,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#1E293B",
        backgroundColor: "#FFFFFF",
        marginBottom: 18,
    },

    errorText: {
        color: "#DC2626",
        fontSize: 13,
        marginBottom: 14,
    },

    loginButton: {
        height: 52,
        borderRadius: 12,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 4,
    },

    disabledButton: {
        opacity: 0.7,
    },

    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
    },

    registerContainer: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 22,
    },

    registerText: {
        fontSize: 14,
        color: "#64748B",
    },

    registerLink: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#2563EB",
    },

    footer: {
        textAlign: "center",
        fontSize: 12,
        color: "#94A3B8",
        marginTop: 25,
    },
});
