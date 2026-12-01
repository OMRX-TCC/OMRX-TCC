import { postJson } from "../api/httpClient.js";
import { getAuthHeaders } from "./userService.js";

export function verifyLink(url) {
  return postJson("/verify", { url }, getAuthHeaders());
}
