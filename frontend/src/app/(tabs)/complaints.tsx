import { View, Text, KeyboardAvoidingView, ScrollView, ActivityIndicator } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button";
import { Pen } from "lucide-react-native";
import { complaintService, type Complaint } from "@/services/complaint.service";

export default function complaints() {
  const [message, setMessage] = useState("");
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    try {
      const response = await complaintService.getComplaints();
      setComplaints(response.data);
    } catch {
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function submit() {
    if (message.trim().length < 10) {
      setError("Message must be at least 10 characters.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      await complaintService.createComplaint(message.trim());
      setMessage("");
      setSuccess("Complaint submitted.");
      await load();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit complaint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1 w-full self-center max-w-3xl px-5 py-8">
            <View className="flex-col">
              <View className="w-full p-4 gap-2">
                <Text className="text-4xl">Have a problem?</Text>
                <View className="w-full flex-row items-start gap-3">
                  <Text className="text-2xl">send us a message</Text>
                  <Pen size={15} />
                </View>
              </View>
              <View className="w-full pt-6 gap-3">
                <Textarea
                  placeholder="Type your complaint here."
                  value={message}
                  onChangeText={(value) => { setMessage(value); setError(""); setSuccess(""); }}
                />
                <View>
                  <Button className="lg:max-w-md" disabled={submitting} onPress={submit}>
                    <Text className="text-primary-foreground">{submitting ? "Submitting..." : "Submit"}</Text>
                  </Button>
                </View>
                {error ? <Text className="text-destructive">{error}</Text> : null}
                {success ? <Text className="text-foreground">{success}</Text> : null}
              </View>
              <View className="mt-8 gap-3">
                <Text className="text-xl font-semibold">Your complaints</Text>
                {loading ? (
                  <ActivityIndicator />
                ) : complaints.length === 0 ? (
                  <Text className="text-muted-foreground">No complaints submitted.</Text>
                ) : complaints.map((item, index) => (
                  <View key={`${item.message}-${index}`} className="border border-border rounded-xl p-4">
                    <Text>{item.message}</Text>
                    <Text className="text-sm text-muted-foreground mt-2">{item.complaintStatus}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
