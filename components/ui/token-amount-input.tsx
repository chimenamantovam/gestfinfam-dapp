import { Input } from "@/components/ui/input";
import { NATIVE_TOKEN } from "@/constants";

interface Token {
    address: `0x${string}`;
    symbol: string;
    decimals: number;
}

interface TokenAmountInputProps {
    token: `0x${string}`;
    tokens?: Token[];
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

export function TokenAmountInput({
    token,
    tokens,
    value,
    onChange,
    placeholder = "Digite o valor", // valor padrão
    className,
    disabled = false,
}: TokenAmountInputProps) {
    const selectedToken = tokens?.find((t) => t.address === token);
    const decimals = selectedToken?.decimals ?? NATIVE_TOKEN.decimals;

    const maxValue = 9999999999;
    const step = 1 / 10 ** Math.min(decimals, 6);

    return (
        <Input
            type="number"
            min="0"
            max={maxValue}
            step={step}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={className}
            disabled={disabled}
        />
    );
}
