import { View, Text, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from "react-native";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountService } from "@/services/account.service";
import { router } from "expo-router";

export default function profile() {
  const { data: session } = authClient.useSession();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function changePassword() {
    if (!currentPassword || newPassword.length < 1) {
      setError("Enter your current and new password.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      await accountService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password changed.");
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : "Could not change password.");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteAccount() {
    if (!deletePassword) {
      setError("Enter your password to confirm account deletion.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      await accountService.deleteAccount(deletePassword);
      await authClient.signOut();
      router.replace("/sign-in");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete account.");
    } finally {
      setSubmitting(false);
    }
  }

  async function signOut() {
    await authClient.signOut();
    router.replace("/sign-in");
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full self-center max-w-2xl px-5 py-8 gap-5">
            <View className="border border-border rounded-2xl p-5">
              <Text className="text-sm text-muted-foreground">Account</Text>
              <Text className="text-2xl font-semibold mt-1">{session?.user.name ?? "User"}</Text>
              <Text className="text-muted-foreground mt-1">{session?.user.email ?? ""}</Text>
            </View>

            <View className="border border-border rounded-2xl p-5 gap-3">
              <Text className="text-xl font-semibold">Change password</Text>
              <Input
                placeholder="Current password"
                secureTextEntry
                value={currentPassword}
                onChangeText={(value) => { setCurrentPassword(value); setError(""); setMessage(""); }}
              />
              <Input
                placeholder="New password"
                secureTextEntry
                value={newPassword}
                onChangeText={(value) => { setNewPassword(value); setError(""); setMessage(""); }}
              />
              <Button disabled={submitting} onPress={changePassword}>
                {submitting ? <ActivityIndicator /> : <Text className="text-primary-foreground">Update password</Text>}
              </Button>
            </View>

            <View className="border border-border rounded-2xl p-5 gap-3">
              <Text className="text-xl font-semibold">Delete account</Text>
              <Text className="text-sm text-muted-foreground">This permanently removes your account.</Text>
              <Input
                placeholder="Confirm password"
                secureTextEntry
                value={deletePassword}
                onChangeText={(value) => { setDeletePassword(value); setError(""); setMessage(""); }}
              />
              <Button variant="destructive" disabled={submitting} onPress={deleteAccount}>
                <Text className="text-destructive-foreground">Delete account</Text>
              </Button>
            </View>

            {error ? <Text className="text-destructive text-center">{error}</Text> : null}
            {message ? <Text className="text-foreground text-center">{message}</Text> : null}

            <Button variant="outline" onPress={signOut}>
              <Text className="text-foreground">Sign out</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
