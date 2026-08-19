import type { PaginatedResponse } from "@/lib/types/api";
import type { Character } from "@/lib/types/character";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_REST_API_BASE_URL ?? "https://rickandmortyapi.com/api";

export interface GetCharactersParams {
  page?: number;
  name?: string;
  status?: string;
  species?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly url: string;
  readonly responseBody: string;

  constructor(response: Response, responseBody: string) {
    super(
      `Rick and Morty API request failed with ${response.status} ${response.statusText}`,
    );
    this.name = "ApiError";
    this.status = response.status;
    this.statusText = response.statusText;
    this.url = response.url;
    this.responseBody = responseBody;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(
    url,
    typeof window === "undefined" ? { next: { revalidate: 60 } } : undefined,
  );

  if (!response.ok) {
    const responseBody = await response.text();
    throw new ApiError(response, responseBody);
  }

  const data: unknown = await response.json();
  return data as T;
}

/**
 * The Rick and Morty API responds with 404 when a filtered character list is
 * empty. Normalize that into an empty paginated payload so filter UIs can show
 * zero results instead of a hard error.
 */
export async function getCharacters(
  params: GetCharactersParams,
): Promise<PaginatedResponse<Character>> {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }
  if (params.name !== undefined) {
    searchParams.set("name", params.name);
  }
  if (params.status !== undefined) {
    searchParams.set("status", params.status);
  }
  if (params.species !== undefined) {
    searchParams.set("species", params.species);
  }

  const query = searchParams.toString();
  const url = `${API_BASE_URL}/character${query ? `?${query}` : ""}`;

  try {
    return await fetchJson<PaginatedResponse<Character>>(url);
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 404) {
      return {
        info: { count: 0, pages: 0, next: null, prev: null },
        results: [],
      };
    }
    throw error;
  }
}
