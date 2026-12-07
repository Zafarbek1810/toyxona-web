import type { CSSProperties } from "react";
import { DISTRICTS, REGIONS } from "../lib/wedding/districts";
import StyledSelect from "./StyledSelect";

export default function PlaceSelect({
  region,
  district,
  onChange,
  className,
  style,
  allowAll = true,
}: {
  region?: string;
  district?: string;
  onChange: (next: { region?: string; district?: string }) => void;
  className?: string;
  style?: CSSProperties;
  allowAll?: boolean;
}) {
  const districts = region ? DISTRICTS[region] || [] : [];
  const selectClass = `w-full ${className || ""}`;

  return (
    <>
      <label className="block">
        <span className="text-xs font-semibold text-gray-500">Viloyat</span>
        <StyledSelect
          value={region || ""}
          onChange={(value) => onChange({ region: value || undefined, district: undefined })}
          className={selectClass}
          style={style}
          aria-label="Viloyat"
          options={[...(allowAll ? [{ value: "", label: "Barcha viloyatlar" }] : []), ...REGIONS.map((item) => ({ value: item, label: item }))]}
        />
      </label>
      <label className="block">
        <span className="text-xs font-semibold text-gray-500">Tuman</span>
        <StyledSelect
          value={district || ""}
          disabled={!region}
          onChange={(value) => onChange({ region, district: value || undefined })}
          className={selectClass}
          style={style}
          aria-label="Tuman"
          options={[{ value: "", label: region ? "Barcha tumanlar" : "Avval viloyatni tanlang" }, ...districts.map((name) => ({ value: name, label: name }))]}
        />
      </label>
    </>
  );
}
