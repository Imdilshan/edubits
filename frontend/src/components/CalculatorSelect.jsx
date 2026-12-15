import Select from "react-select";
import { Check, ChevronDown } from "lucide-react";
import "./calculatorSelect.css";

function DropdownIndicator() {
  return <ChevronDown size={17} aria-hidden="true" />;
}

export default function CalculatorSelect({ value, formatOptionLabel, ...props }) {
  return (
    <Select
      {...props}
      value={value}
      unstyled
      isSearchable={false}
      menuPlacement="auto"
      className="calculator-select"
      classNamePrefix="calc-select"
      components={{ DropdownIndicator, IndicatorSeparator: null }}
      formatOptionLabel={(option, meta) => (
        <>
          {formatOptionLabel ? formatOptionLabel(option, meta) : option.label}
          {meta.context === "menu" && meta.selectValue.includes(option) && <Check size={16} aria-hidden="true" />}
        </>
      )}
    />
  );
}
