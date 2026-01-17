import createClient from "openapi-fetch";
import type { paths } from "./types.generated";
import { getAuthHeader } from "../authProvider";

const client = createClient<paths>({
  baseUrl: "/api",
});

type GettablePaths = {
  [K in keyof paths]: paths[K] extends { get: unknown } ? K : never;
}[keyof paths];

type PostablePaths = {
  [K in keyof paths]: paths[K] extends { post: unknown } ? K : never;
}[keyof paths];

export const apiClient = {
  async get<T extends GettablePaths>(path: T, params?: paths[T]["get"]["parameters"]) {
    return client.GET(path, {
      params,
      headers: getAuthHeader(),
    });
  },
  async post<T extends PostablePaths>(
    path: T,
    body?: paths[T]["post"]["requestBody"] extends { content: { "application/json": infer B } }
      ? B
      : never,
  ) {
    return client.POST(path, {
      body: body as never,
      headers: getAuthHeader(),
    });
  },
};
