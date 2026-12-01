
import React from 'react';
import {
  Text,
  TouchableOpacity,
} from 'react-native';

interface TestButtonProps {
  title: string;
  color: string;
  onPress: () => void;
  disabled?: boolean;
}

export default function TestButton({
  title,
  color,
  onPress,
  disabled = false,
}: TestButtonProps) {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={{
        backgroundColor: color,
        padding: 16,
        borderRadius: 10,
        marginBottom: 12,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Text
        style={{
          color: '#ffffff',
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}
