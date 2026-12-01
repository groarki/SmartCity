
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { getNearbyParkings, NearbyParking } from '../database/getNearbyParkings';

export default function NearbyTestScreen() {
  const [results, setResults] = useState<NearbyParking[]>([]);
  const [message, setMessage] = useState('Ready to test nearby parking search');

  const runTest = async (radiusKm: number) => {
    try {
      const parkings = await getNearbyParkings(
        52.2297,
        21.0122,
        radiusKm
      );

      setResults(parkings);
      setMessage(`Found ${parkings.length} parkings within ${radiusKm} km`);
    } catch (error) {
      setResults([]);
      setMessage(
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 20,
        paddingTop: 60,
        gap: 15,
      }}
    >
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>
        Nearby Parking Test
      </Text>

      <Text>{message}</Text>

      <TouchableOpacity
        onPress={() => runTest(1)}
        style={{ backgroundColor: '#2563eb', padding: 15, borderRadius: 8 }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          SEARCH WITHIN 1 KM
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => runTest(5)}
        style={{ backgroundColor: '#16a34a', padding: 15, borderRadius: 8 }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          SEARCH WITHIN 5 KM
        </Text>
      </TouchableOpacity>

      {results.map(({ parking, distanceKm }) => (
        <View
          key={parking.id}
          style={{
            borderWidth: 1,
            borderColor: '#d1d5db',
            padding: 12,
            borderRadius: 8,
          }}
        >
          <Text style={{ fontWeight: 'bold' }}>{parking.name}</Text>
          <Text>OSM ID: {parking.osmId}</Text>
          <Text>Distance: {distanceKm.toFixed(2)} km</Text>
        </View>
      ))}
    </ScrollView>
  );
}
