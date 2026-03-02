import { WebView } from "react-native-webview";

 const SystemAdmin=()=> {
  return (
    <WebView
      source={{ uri: `${BASE_URL}admin/` }}
      startInLoadingState
    />
  );
}
export default SystemAdmin