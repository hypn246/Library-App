require("dotenv").config();

export default {
  expo: {
    name: process.env.APP_NAME || "library",
    slug: "library-app",
    
    android: {
      package: "com.hypn246.libraryapp",
    },

    extra: {
      BASE_URL:process.env.BASE_URL,
      CLIENT_ID: process.env.CLIENT_ID,
      CLIENT_SECRET: process.env.CLIENT_SECRET,

      "eas": {
        "projectId": "2092aa2a-7357-4391-a5ea-8e16b7b9012c"
      }
    },
  },
};