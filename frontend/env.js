import Constants from "expo-constants";

export const ENV = {
  BASE_URL: Constants.expoConfig?.extra?.BASE_URL,
  CLIENT_ID: Constants.expoConfig?.extra?.CLIENT_ID,
  CLIENT_SECRET: Constants.expoConfig?.extra?.CLIENT_SECRET,
};
