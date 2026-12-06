import axios from "axios";
import Constants from "expo-constants";

export function getApiBaseUrl(): string {
  const configuredUrl = Constants.expoConfig?.extra?.apiBaseUrl as string | undefined;
  if (configuredUrl) {
    return configuredUrl;
  }

  const hostUri = Constants.expoConfig?.hostUri ?? (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ?? (Constants as any).debuggerHost;
  if (hostUri) {
    const hostIp = hostUri.split(":")[0];
    if (hostIp) {
      return `http://${hostIp}:4000`;
    }
  }

  return "http://localhost:4000";
}

export const api = axios.create({ baseURL: getApiBaseUrl() });

let currentAuthToken: string | null = null;

// Call after login to attach the JWT to all subsequent requests.
export function setAuthToken(token: string) {
  currentAuthToken = token;
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}

export function getAuthToken(): string | null {
  return currentAuthToken;
}

// TEMPORARY scaffolding: in-memory test address id so RequestWaterScreen can
// place orders without a map-pin picker. Replace with saved-address / map-pin
// selection before launch (client-app README — RequestWaterScreen).
let testAddressId: string | null = null;

export function getTestAddressId(): string | null {
  return testAddressId;
}

export function setTestAddressId(id: string) {
  testAddressId = id;
}
