"use client";

import { useEffect, useState } from "react";



export default function PokeName() {
  const [pokemonName, setPokemonName] = useState<string[]>([]);
  //20匹分のポケモン


  useEffect(() => {
    async function pokeName() {
      try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=20");
        const data = await res.json();

        //名前を取得してからstateに保存する
        const names = data.results.map((p: { name: string }) => p.name);
        setPokemonName(names);
        console.log(pokemonName);
      } catch (error) {
        console.error("取得失敗", error);
      }
    }
    pokeName()
  }, []);

  return(
    <div>
        <h1>pokemon名前取得タスク</h1>
        <ul>
            {pokemonName.map((name,index)=>(
                <li key={index}>{name}</li>
            ))}
        </ul>
    </div>
  )
}
