import React, { useMemo } from 'react';
import { Badge, Group, Stack, Text, TextInput } from '@mantine/core';
import { validateAddress, validateMemo } from 'multichain-memo-address-validator';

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
}) {
  const addressResult = useMemo(() => {
    if (!value || !value.trim()) {
      return { valid: true, memoRequired: false, reason: '' };
    }
    return validateAddress(network, value.trim());
  }, [network, value]);

  const memoResult = useMemo(() => {
    if (!addressResult.memoRequired && (!memo || !memo.trim())) {
      return { valid: true, reason: '' };
    }
    return validateMemo(network, (memo || '').trim());
  }, [network, memo, addressResult.memoRequired]);

  const resolvedError =
    error ||
    (!addressResult.valid
      ? addressResult.reason || `Invalid ${String(network).toUpperCase()} address format`
      : undefined);

  return React.createElement(
    Stack,
    { gap: 'xs' },
    React.createElement(TextInput, {
      label,
      placeholder,
      value,
      onChange: (event) => onChange(event.currentTarget.value),
      error: resolvedError,
      rightSection:
        showStatusBadge && value && value.trim()
          ? React.createElement(
              Badge,
              { size: 'xs', color: addressResult.valid ? 'teal' : 'red', variant: 'light' },
              addressResult.valid ? String(network).toUpperCase() : 'Invalid'
            )
          : undefined,
      ...others,
    }),
    (addressResult.memoRequired || onMemoChange) &&
      React.createElement(TextInput, {
        label: `Memo / Tag (${String(network).toUpperCase()})`,
        placeholder: addressResult.memoRequired ? 'Required for exchange deposits' : 'Optional memo/tag',
        value: memo,
        onChange: (event) => onMemoChange && onMemoChange(event.currentTarget.value),
        error: !memoResult.valid ? memoResult.reason || 'Invalid memo/tag format' : undefined,
      }),
    showStatusBadge &&
      addressResult.memoRequired &&
      React.createElement(
        Group,
        { gap: 'xs' },
        React.createElement(Badge, { size: 'xs', color: 'yellow', variant: 'dot' }, 'Memo / Tag Network'),
        React.createElement(Text, { size: 'xs', c: 'dimmed' }, 'Verify destination tag/memo before sending.')
      )
  );
}
