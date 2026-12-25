import { View, Text, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as linking from "expo-linking"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "expo-image";
import { Button } from "@/components/ui/button";
import { router } from "expo-router";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { CircleAlert } from "lucide-react-native";
import { notifyRateLimitError } from "@/lib/rate-limit";

export default function SignUp() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError("");
  };

  const handleSubmit = async () => {
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Please ensure you enter all fields correctly");
      return;
    }
    if (form.password.length < 8) {
      setError("Your password must be 8 characters or more!");
      return;
    }
    try {
      setLoading(true);
      const { error } = await authClient.signUp.email({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      if (error) {
        if (!notifyRateLimitError(error)) {
          setError(error.message ?? "Something went wrong. Please try again.");
        }
        return;
      }
      router.replace("/(tabs)");
    } catch (e) {
      console.error("something went wrong", e);
      if (!notifyRateLimitError(e)) {
        setError("Unable to create your account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setError("");
      setLoading(true);
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: linking.createURL("/"),
      });
      if (error) {
        if (!notifyRateLimitError(error)) {
          setError(error.message ?? "Google sign-up failed. Please try again.");
        }
        return;
      }
      router.replace("/(tabs)");
    } catch (e) {
      console.error("Google sign-up failed", e);
      if (!notifyRateLimitError(e)) {
        setError("Unable to create an account with Google. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "android" ? "padding" : "height"}
      >
        <View className="flex-1 flex-col items-center justify-center px-5 mb-5">
          <View>
            <Image
              source={require("../../assets/images/sign-up.png")}
              style={{ width: 200, height: 200 }}
            />
          </View>
          <Card className="w-full max-w-sm bg-card">
            <CardHeader>
              <CardTitle><Text>Sign Up</Text></CardTitle>
              <CardDescription>
                <Text>create an account</Text>
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-4">
              <View className="w-full">
                <Label htmlFor="name">Enter your name</Label>
                <Input
                  className="placeholder:text-gray"
                  textContentType="name"
                  id="name"
                  placeholder="john doe"
                  keyboardType="default"
                  value={form.name}
                  onChangeText={(text) => handleChange("name", text)}
                />
              </View>
              <Label htmlFor="email">Enter your email</Label>
              <Input
                className="placeholder:text-gray"
                id="email"
                placeholder="johndoe@example.com"
                keyboardType="email-address"
                value={form.email}
                onChangeText={(email) => handleChange("email", email)}
              />
              <Label htmlFor="pass">Create a password</Label>
              <Input
                className="placeholder:text-gray"
                textContentType="password"
                id="pass"
                placeholder="example: qwe*#eY"
                keyboardType="default"
                secureTextEntry={true}
                value={form.password}
                onChangeText={(pass) => handleChange("password", pass)}
              />
            </CardContent>
            <CardFooter className="flex-col justify-center gap-3">
              <Button
                className="w-full"
                variant="outline"
                disabled={loading}
                onPress={handleGoogleSignUp}
              >
                <Text className="text-foreground">
                  {loading ? "Please wait..." : "Continue with Google"}
                </Text>
              </Button>
              <View className="w-full flex-row items-center gap-3">
                <View className="h-px flex-1 bg-border" />
                <Text className="text-xs text-muted-foreground">OR</Text>
                <View className="h-px flex-1 bg-border" />
              </View>
              <Button
                className="w-full"
                onPress={handleSubmit}
                disabled={loading}
              >
                <Text className="text-primary-foreground">
                  {loading ? "Loading..." : "Submit"}
                </Text>
              </Button>
              <Button
                className="w-full"
                variant="ghost"
                disabled={loading}
                onPress={() => router.replace("/sign-in")}
              >
                <Text className="text-foreground">Sign in instead</Text>
              </Button>
              {error ? (
                <View className="flex-row justify-center items-center gap-2">
                  <CircleAlert size={15} color="red" />
                  <Text className="text-destructive text-center">{error}</Text>
                </View>
              ) : null}
            </CardFooter>
          </Card>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
