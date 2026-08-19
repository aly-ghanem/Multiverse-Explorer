export type CharacterStatus = "Alive" | "Dead" | "unknown";

export type Gender = "Female" | "Male" | "Genderless" | "unknown";

export interface ApiResourceReference {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: Gender;
  origin: ApiResourceReference;
  location: ApiResourceReference;
  image: string;
  episode: string[];
  url: string;
  created: string;
}
