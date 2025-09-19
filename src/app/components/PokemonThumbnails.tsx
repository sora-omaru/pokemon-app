import React from "react";
import Image from "next/image";
import "./PokemonThumbnails.css";

type PokemonProps = {
  id: number;
  name: string;
  image: string;
  // 新仕様（配列）
  types?: string[];
  jpTypes?: string[];
  // 旧仕様（互換用）
  type?: string;
  jpType?: string;
  iconImage?: string;
  jpName?: string;
};

export default function PokemonThumbnails({
  id,
  name,
  image,
  types,
  jpTypes,
  type,
  jpType,
  jpName,
}: PokemonProps) {
  // 旧→新フォールバック
  const typeList: string[] = types ?? (type ? [type] : []);
  const labelList: string[] = jpTypes && jpTypes.length > 0 ? jpTypes : (jpType ? [jpType] : typeList);

  // 見た目用：最初のタイプをクラスに
  const firstType = (typeList[0] ?? "unknown").toLowerCase();

  // 図鑑番号を3桁ゼロ埋め
  const no = String(id).padStart(3, "0");

  return (
    <div className={`thumb-container ${firstType}`}>
      <div className="number">
        <small>#{no}</small>
      </div>

      <Image
        src={image}
        alt={name}
        width={100}
        height={100}
      />

      <div className="detail-wrapper">
        <h4>{jpName ?? name}</h4>

        {/* タイプは1個 or 2個出る */}
        <ul className="type-badges">
          {labelList.map((label, i) => (
            <li
              key={i}
              className={`type-badge type-${(typeList[i] ?? firstType).toLowerCase()}`}
            >
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
