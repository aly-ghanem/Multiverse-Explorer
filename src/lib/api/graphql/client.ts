import { GraphQLClient } from "graphql-request";
import { notFound } from "next/navigation";
import { cache } from "react";

import type {
  GetCharacterDetailQuery,
  GetCharacterDetailQueryVariables,
} from "./generated";
import { GET_CHARACTER_DETAIL } from "./queries";

const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ?? "https://rickandmortyapi.com/graphql";

export const rickAndMortyGraphqlClient = new GraphQLClient(GRAPHQL_ENDPOINT, {
  fetch: (url, init) =>
    fetch(url, {
      ...init,
      next: { revalidate: 60 },
    }),
});

export type CharacterDetailResult = NonNullable<
  GetCharacterDetailQuery["character"]
>;

const fetchCharacterDetail = cache(
  async (id: string): Promise<CharacterDetailResult | null> => {
    if (!/^\d+$/.test(id)) {
      return null;
    }

    const data = await rickAndMortyGraphqlClient.request<
      GetCharacterDetailQuery,
      GetCharacterDetailQueryVariables
    >(GET_CHARACTER_DETAIL, { id });

    return data.character ?? null;
  },
);

/**
 * Request-deduped so `generateMetadata` and the detail page share one GraphQL
 * round-trip. `notFound()` is thrown outside `cache()` so Next can set HTTP 404.
 */
export async function getCharacterDetail(
  id: string,
): Promise<CharacterDetailResult> {
  const character = await fetchCharacterDetail(id);

  if (!character) {
    notFound();
  }

  return character;
}
