import { api } from "@simpledex/backend/convex/_generated/api";
import { formatPokedexNumber, formatSlug, formatStatName } from "@simpledex/pokedex";
import type { FunctionReturnType } from "convex/server";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { EncounterScene } from "@/components/encounter";
import { Evolutions } from "@/components/evolutions";
import { PokemonImage } from "@/components/pokemon-image";
import { PokeBall } from "@/components/poke-ball";
import { TypeBadge } from "@/components/type-badge";
import { useCachedQuery, type CachedQuery } from "@/lib/use-cached-query";

const ARTWORK_SIZE = 240;
const POKEDEX_NUMBER = /^\d+$/;
/** The base stat that fills its bar; the same scale as the web. */
const STAT_BAR_FULL = 100;

/** A Pokémon's detail screen, routed by Pokédex number. */
export default function PokemonScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pokedexNumber = POKEDEX_NUMBER.test(id) ? Number(id) : undefined;
  const args = pokedexNumber === undefined ? "skip" : { id: pokedexNumber };

  // Each query's data is null when there's nothing synced.
  const pokemonQuery = useCachedQuery(api.pokemon.getById, args);
  const species = useCachedQuery(api.pokemon.getSpecies, args);
  const evolutions = useCachedQuery(
    api.pokemon.getEvolutions,
    pokedexNumber === undefined ? "skip" : { pokemon: pokedexNumber },
  );

  if (pokedexNumber === undefined) {
    return <Message title="Not found">Pokémon not found</Message>;
  }
  if (pokemonQuery.status !== "loaded") {
    return (
      <View className="flex-1 items-center bg-background py-12">
        <Stack.Screen options={{ title: formatPokedexNumber(pokedexNumber) }} />
        {pokemonQuery.status === "offline" ? (
          <Text className="text-center text-base text-muted-foreground">
            SimpleDex needs a connection to load this Pokémon
          </Text>
        ) : (
          <PokeBall />
        )}
      </View>
    );
  }
  const pokemon = pokemonQuery.data;
  if (pokemon === null) {
    return <Message title="Not found">Pokémon not found</Message>;
  }

  return (
    <EncounterScene key={pokemon.id}>
      <ScrollView
        className="flex-1 bg-background"
        contentContainerClassName="gap-6 p-4"
        contentInsetAdjustmentBehavior="automatic"
      >
        <Stack.Screen options={{ title: formatPokedexNumber(pokemon.id) }} />
        <View className="items-center gap-2">
          <Text className="text-sm text-muted-foreground">{formatPokedexNumber(pokemon.id)}</Text>
          <Text
            accessibilityRole="header"
            className="text-4xl font-bold capitalize text-foreground"
          >
            {pokemon.name}
          </Text>
          <View className="flex-row gap-2">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </View>
        </View>

        <View testID="pokemon-artwork" className="items-center">
          <PokemonImage
            src={pokemon.artwork ?? pokemon.sprite}
            name={pokemon.name}
            size={ARTWORK_SIZE}
            isEncounterArtwork
          />
        </View>

        <View className="flex-row flex-wrap gap-3">
          <Fact label="Height">{`${pokemon.height} m`}</Fact>
          <Fact label="Weight">{`${pokemon.weight} kg`}</Fact>
          <Fact label="Habitat" capitalize>
            {speciesFact(species, "habitat")}
          </Fact>
          <Fact label="Color" capitalize>
            {speciesFact(species, "color")}
          </Fact>
        </View>

        {pokemon.abilities.length > 0 && (
          <Section title="Abilities">
            <View className="flex-row flex-wrap gap-2">
              {pokemon.abilities.map((ability) => (
                <View
                  key={ability.name}
                  className={`rounded-full px-3 py-1 ${ability.isHidden ? "bg-muted" : "bg-secondary"}`}
                >
                  <Text
                    className={`text-sm capitalize text-foreground ${ability.isHidden ? "italic" : ""}`}
                  >
                    {`${formatSlug(ability.name)}${ability.isHidden ? " (hidden)" : ""}`}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {pokemon.stats.length > 0 && (
          <Section title="Base Stats">
            <View className="gap-2">
              {pokemon.stats.map((stat) => (
                <Stat key={stat.name} name={formatStatName(stat.name)} value={stat.value} />
              ))}
            </View>
          </Section>
        )}

        {evolutions.status !== "loaded" ? (
          <Section title="Evolutions">
            {evolutions.status === "offline" ? (
              <Text className="text-sm text-muted-foreground">
                Evolutions need a connection to load
              </Text>
            ) : (
              <PokeBall label="Loading evolutions" size={32} />
            )}
          </Section>
        ) : (
          evolutions.data && (
            <Section title="Evolutions">
              <Evolutions stages={evolutions.data} pokedexNumber={pokemon.id} />
            </Section>
          )
        )}
      </ScrollView>
    </EncounterScene>
  );
}

/**
 * A species fact: "…" while species is loading, "Offline" when it needs a
 * connection, or "Unknown" when it isn't synced.
 */
function speciesFact(
  species: CachedQuery<FunctionReturnType<typeof api.pokemon.getSpecies>>,
  fact: "habitat" | "color",
): string {
  if (species.status === "loading") return "…";
  if (species.status === "offline") return "Offline";
  return species.data?.[fact] || "Unknown";
}

function Message({ title, children }: { title: string; children: string }): React.JSX.Element {
  return (
    <View className="flex-1 bg-background py-12">
      <Stack.Screen options={{ title }} />
      <Text className="text-center text-base text-muted-foreground">{children}</Text>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-lg font-semibold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** Two to a row, like the web's grid on a phone. Only word values are capitalised, so units stay as written (`0.7 m`). */
function Fact({
  label,
  capitalize = false,
  children,
}: {
  label: string;
  capitalize?: boolean;
  children: string;
}): React.JSX.Element {
  return (
    <View className="min-w-[45%] flex-1 items-center rounded-lg bg-muted p-4">
      <Text className="mb-1 text-xs text-muted-foreground">{label}</Text>
      <Text className={`text-lg font-semibold text-foreground ${capitalize ? "capitalize" : ""}`}>
        {children}
      </Text>
    </View>
  );
}

/** A base stat as a bar, with its value read out rather than a percentage. */
function Stat({ name, value }: { name: string; value: number }): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-2">
      <Text className="w-28 text-xs text-muted-foreground">{name}</Text>
      <View
        role="progressbar"
        accessibilityLabel={name}
        accessibilityValue={{ text: String(value) }}
        className="flex-1 rounded-full bg-muted p-0.5"
      >
        <View
          className="h-2 rounded-full bg-primary"
          style={{ width: `${(Math.min(value, STAT_BAR_FULL) / STAT_BAR_FULL) * 100}%` }}
        />
      </View>
      <Text className="w-8 text-xs font-medium text-foreground">{value}</Text>
    </View>
  );
}
