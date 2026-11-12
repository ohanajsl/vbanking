import AsyncStorage from "@react-native-async-storage/async-storage";

const onboardingKey = "onboardingSeen";

export async function getOnboardingSeen(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(onboardingKey);
    if (value === "true") {
      return true;
    }
  } catch (e) {
    console.error("something went wrong", e);
  }
  return false;
}

export async function setOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(onboardingKey, "true");
  } catch (e) {
    console.error("something went wrong", e);
  }
}
