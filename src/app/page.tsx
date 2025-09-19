"use client";
import { useEffect, useState } from "react";
import PokemonThumbnails from "./components/PokemonThumbnails";
import pokemonJson from "@/pokemon.json";
import pokemonTypeJson from "@/pokemonType.json";

// --- 型定義 ---
type PokemonCard = {
  id: number;
  name: string;        // 英名
  image: string;
  iconImage?: string;
  types: string[];     // 英語タイプ配列（例: ["grass","poison"]）
  jpName?: string;     // 日本語名
  jpTypes?: string[];  // 日本語タイプ配列（例: ["くさ","どく"]）
};

type ListApiResult = {
  results: { name: string; url: string }[];
  next: string | null;
};

type TypeEntry = { slot: number; type: { name: string } };

// --- 親コンポーネント ---
export default function Home() {
  const [allPokemons, setAllPokemons] = useState<PokemonCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [url, setUrl] = useState<string | null>(
    "https://pokeapi.co/api/v2/pokemon?limit=20"
  );

  // 英→日 辞書（型を固定）
  const typeDict: Record<string, string> = pokemonTypeJson as Record<string, string>;

  // 英名→日名、タイプ配列（英）→タイプ配列（日）に変換
  function translateToJapanese(nameEn: string, typesEn: string[]) {
    const found = (pokemonJson as Array<{ en: string; ja: string }>).find(
      (p) => p.en.toLowerCase() === nameEn.toLowerCase()
    );
    const jpName = found?.ja ?? nameEn;
    const jpTypes = typesEn.map((t) => typeDict[t] ?? t);
    return { jpName, jpTypes };
  }

  // 一覧→詳細の取得
  function getAllPokemons() {
    if (!url) return;
    setIsLoading(true);

    fetch(url)
      .then((res) => res.json() as Promise<ListApiResult>)
      .then((data) => {
        setUrl(data.next);
        createPokemonCards(data.results);
      })
      .finally(() => setIsLoading(false));
  }

  // 詳細APIからカード作成
  function createPokemonCards(results: { name: string; url: string }[]) {
    results.forEach((p) => {
      fetch(`https://pokeapi.co/api/v2/pokemon/${p.name}`)
        .then((res) => res.json() as Promise<{
          id: number;
          name: string;
          sprites: {
            other?: {
              ["official-artwork"]?: { front_default?: string | null };
            };
          };
          types: TypeEntry[];
        }>)
        .then((data) => {
          const image =
            data.sprites?.other?.["official-artwork"]?.front_default ?? "";

          // ★ タイプを配列で取り出す（slot順で安定）
          const typesEn: string[] = (data.types ?? [])
            .slice()
            .sort((a, b) => a.slot - b.slot)
            .map((t) => t.type.name);

          const { jpName, jpTypes } = translateToJapanese(data.name, typesEn);

          const card: PokemonCard = {
            id: data.id,
            name: data.name,
            image,
            types: typesEn,
            jpName,
            jpTypes,
          };

          setAllPokemons((cur) => [...cur, card].sort((a, b) => a.id - b.id));
        })
        .catch(console.error);
    });
  }

  useEffect(() => {
    getAllPokemons();
  }, []);

  return (
    <div className="app-container">
      <h1>ポケモン図鑑</h1>
      <div className="pokemon-container">
        <div className="all-container">
          {allPokemons.map((p) => (
            <PokemonThumbnails
              key={p.id}
              id={p.id}
              name={p.name}
              image={p.image}
              types={p.types}
              jpName={p.jpName}
              jpTypes={p.jpTypes}
            />
          ))}
        </div>

        {isLoading ? (
          <div className="load-more">now loading...</div>
        ) : (
          <button className="load-more" onClick={getAllPokemons}>
            もっと見る！
          </button>
        )}
      </div>
    </div>
  );
}
