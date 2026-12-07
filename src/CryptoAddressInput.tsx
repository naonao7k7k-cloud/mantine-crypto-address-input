import React, { useMemo } from 'react';
import { Badge, Group, Stack, Text, TextInput, TextInputProps } from '@mantine/core';
import { validateAddress, validateMemo } from 'multichain-memo-address-validator';

export interface CryptoAddressInputProps extends Omit<TextInputProps, 'value' | 'onChange'> {
  /** Target blockchain network identifier (e.g. 'eth', 'btc', 'sol', 'trx', 'xrp', 'xlm', 'ton') */
  network: string;
  /** Controlled wallet address value */
  value: string;
  /** Address change handler */
  onChange: (value: string) => void;
  /** Optional controlled memo / destination tag value */
  memo?: string;
  /** Optional memo / destination tag change handler */
  onMemoChange?: (memo: string) => void;
  /** Show network badge and validation status below the input */
  showStatusBadge?: boolean;
}

export function CryptoAddressInput({
  network,
  value,
  onChange,
  memo = '',
  onMemoChange,
  showStatusBadge = true,
  label = 'Recipient address',
  placeholder = 'Paste wallet address',
  error,
  ...others
}: CryptoAddressInputProps) {
  const addressResult = useMemo(() => {
    if (!value.trim()) {
      return { valid: true, memoRequired: false, reason: '' };
    }
    return validateAddress(network, value.trim());
  }, [network, value]);

  const memoResult = useMemo(() => {
    if (!addressResult.memoRequired && !memo.trim()) {
      return { valid: true, reason: '' };
    }
    return validateMemo(network, memo.trim());
  }, [network, memo, addressResult.memoRequired]);

  const resolvedError = error || (!addressResult.valid ? addressResult.reason || `Invalid ${network.toUpperCase()} address format` : undefined);

  return (
    <Stack gap="xs">
      <TextInput
        label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        error={resolvedError}
        rightSection={
          showStatusBadge && value.trim() ? (
            <Badge size="xs" color={addressResult.valid ? 'teal' : 'red'} variant="light">
              {addressResult.valid ? network.toUpperCase() : 'Invalid'}
            </Badge>
          ) : undefined
        }
        {...others}
      />
      {(addressResult.memoRequired || onMemoChange) && (
        <TextInput
          label={`Memo / Tag (${network.toUpperCase()})`}
          placeholder={addressResult.memoRequired ? 'Required for exchange deposits' : 'Optional memo/tag'}
          value={memo}
          onChange={(event) => onMemoChange?.(event.currentTarget.value)}
          error={!memoResult.valid ? memoResult.reason || 'Invalid memo/tag format' : undefined}
        />
      )}
      {showStatusBadge && addressResult.memoRequired && (
        <Group gap="xs">
          <Badge size="xs" color="yellow" variant="dot">Memo / Tag Network</Badge>
          <Text size="xs" c="dimmed">Verify destination tag/memo before sending.</Text>
        </Group>
      )}
    </Stack>
  );
}
