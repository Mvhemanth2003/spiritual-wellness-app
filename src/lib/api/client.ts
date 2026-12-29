import type { Api } from "./types";

export const isMock = process.env.NEXT_PUBLIC_API_MODE !== "http";

let instance: Promise<Api> | undefined;

/** Screens call only this. The environment decides between sample data and the backend. */
export function getApi(): Promise<Api> {
  instance ??= isMock ? import("./mock").then((m) => m.mockApi) : import("./http").then((m) => m.httpApi);
  return instance;
}
