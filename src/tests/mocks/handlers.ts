import { http, HttpResponse } from "msw";

const apiBaseUrl = "https://rickandmortyapi.com/api";

const rick = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  type: "",
  gender: "Male",
  origin: { name: "Earth (C-137)", url: "https://example.com/location/1" },
  location: { name: "Citadel of Ricks", url: "https://example.com/location/3" },
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: ["https://rickandmortyapi.com/api/episode/1"],
  url: "https://rickandmortyapi.com/api/character/1",
  created: "2017-11-04T18:48:46.250Z",
};

const birdperson = {
  ...rick,
  id: 47,
  name: "Birdperson",
  status: "Dead",
  species: "Alien",
  image: "https://rickandmortyapi.com/api/character/avatar/47.jpeg",
  url: "https://rickandmortyapi.com/api/character/47",
};

export const handlers = [
  http.get(`${apiBaseUrl}/character`, ({ request }) => {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");
    const species = searchParams.get("species");

    if (name === "no-results") {
      return HttpResponse.json(
        { error: "There is nothing here" },
        { status: 404 },
      );
    }

    if (name === "paged") {
      const page = searchParams.get("page") ?? "1";

      if (page === "1") {
        return HttpResponse.json({
          info: {
            count: 2,
            pages: 2,
            next: `${apiBaseUrl}/character?page=2&name=paged`,
            prev: null,
          },
          results: [rick],
        });
      }

      return HttpResponse.json({
        info: {
          count: 2,
          pages: 2,
          next: null,
          prev: `${apiBaseUrl}/character?page=1&name=paged`,
        },
        results: [birdperson],
      });
    }

    if (name === "mixed-species") {
      if (species) {
        throw new Error(
          `REST species must be omitted for multi-select; received ${species}`,
        );
      }

      return HttpResponse.json({
        info: { count: 2, pages: 1, next: null, prev: null },
        results: [rick, birdperson],
      });
    }

    if (species && species.includes(",")) {
      throw new Error(
        `REST does not accept joined species values; received ${species}`,
      );
    }

    const results = species
      ? [rick, birdperson].filter((character) => character.species === species)
      : [rick];

    return HttpResponse.json({
      info: { count: results.length, pages: 1, next: null, prev: null },
      results,
    });
  }),
  http.get(`${apiBaseUrl}/character/:id`, ({ params }) =>
    params.id === "1"
      ? HttpResponse.json(rick)
      : HttpResponse.json({ error: "Character not found" }, { status: 404 }),
  ),
  http.post("https://rickandmortyapi.com/graphql", async ({ request }) => {
    const body = (await request.json()) as { variables?: { id?: string } };
    const id = body.variables?.id;

    if (id === "1") {
      return HttpResponse.json({
        data: {
          character: {
            id: "1",
            name: rick.name,
            status: rick.status,
            species: rick.species,
            gender: rick.gender,
            image: rick.image,
            origin: { name: rick.origin.name },
            location: { name: rick.location.name },
            episode: [{ id: "1", name: "Pilot", air_date: "December 2, 2013" }],
          },
        },
      });
    }

    return HttpResponse.json({ data: { character: null } });
  }),
];
