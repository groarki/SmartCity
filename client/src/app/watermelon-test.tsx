
import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { database } from '../database/database';
import Parking from '../database/models/Parking';
import { seedParkings } from '../database/seed/seedParkings';

type ParkingDisplay = {
  id: string;
  osmId: string;
  latitude: number;
  longitude: number;
  name: string;
  type: string;
};

const sampleParkings = [
  {
    osm_id: 'way/test-001',
    latitude: 52.2297,
    longitude: 21.0122,
    name: 'Test Parking Centrum',
    type: 'underground',
  },
  {
    osm_id: 'way/test-002',
    latitude: 52.2315,
    longitude: 21.005,
    name: 'Test Parking Warszawa',
    type: 'surface',
  },
  {
    osm_id: 'way/test-003',
    latitude: 52.24,
    longitude: 21.02,
    name: 'Test Parking P&R',
    type: 'park_and_ride',
  },
];

export default function WatermelonTestScreen() {
  const [status, setStatus] = useState(
    'Ready to test WatermelonDB'
  );

  const [savedParkings, setSavedParkings] =
    useState<ParkingDisplay[]>([]);

  const [loading, setLoading] = useState(false);

  const readParkings = async () => {
    try {
      setLoading(true);

      const records = await database
        .get<Parking>('parkings')
        .query()
        .fetch();

      const parkings: ParkingDisplay[] = records.map(
        (parking) => ({
          id: parking.id,
          osmId: parking.osmId,
          latitude: parking.latitude,
          longitude: parking.longitude,
          name: parking.name,
          type: parking.type,
        })
      );

      setSavedParkings(parkings);

      setStatus(
        `Successfully read ${parkings.length} parking records`
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : 'Failed to read parking records'
      );
    } finally {
      setLoading(false);
    }
  };

  const seedTestParkings = async () => {
    try {
      setLoading(true);

      let inserted = 0;

      await database.write(async () => {
        const collection =
          database.get<Parking>('parkings');

        const existing = await collection.query().fetch();

        const existingIds = new Set(
          existing.map((parking) => parking.osmId)
        );

        const records = sampleParkings
          .filter(
            (item) => !existingIds.has(item.osm_id)
          )
          .map((item) =>
            collection.prepareCreate((parking) => {
              parking.osmId = item.osm_id;
              parking.latitude = item.latitude;
              parking.longitude = item.longitude;
              parking.name = item.name;
              parking.type = item.type;
            })
          );

        inserted = records.length;

        if (records.length > 0) {
          await database.batch(...records);
        }
      });

      const records = await database
        .get<Parking>('parkings')
        .query()
        .fetch();

      setSavedParkings(
        records.map((parking) => ({
          id: parking.id,
          osmId: parking.osmId,
          latitude: parking.latitude,
          longitude: parking.longitude,
          name: parking.name,
          type: parking.type,
        }))
      );

      setStatus(
        `Seeding complete. Inserted: ${inserted}`
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : 'Failed to seed test parkings'
      );
    } finally {
      setLoading(false);
    }
  };

  const runProductionSeed = async () => {
    try {
      setLoading(true);

      const result = await seedParkings();

      const records = await database
        .get<Parking>('parkings')
        .query()
        .fetch();

      setSavedParkings(
        records.map((parking) => ({
          id: parking.id,
          osmId: parking.osmId,
          latitude: parking.latitude,
          longitude: parking.longitude,
          name: parking.name,
          type: parking.type,
        }))
      );

      setStatus(
        `Production seed: inserted=${result.inserted}, ` +
          `skipped=${result.skipped}, ` +
          `invalid=${result.invalid}, ` +
          `duplicates=${result.duplicatesInSource}`
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : 'Production seed failed'
      );
    } finally {
      setLoading(false);
    }
  };

  const buttonStyle = {
    padding: 17,
    borderRadius: 10,
    marginBottom: 12,
  };

  const buttonTextStyle = {
    color: '#ffffff',
    textAlign: 'center' as const,
    fontWeight: 'bold' as const,
    fontSize: 15,
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f3f4f9' }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 35,
        paddingBottom: 50,
      }}
    >
      <Text
        style={{
          fontSize: 26,
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: 8,
        }}
      >
        WatermelonDB Test
      </Text>

      <Text
        style={{
          color: '#6b7280',
          fontSize: 16,
          marginBottom: 28,
        }}
      >
        SmartCity - Local Parking Database
      </Text>

      <TouchableOpacity
        disabled={loading}
        onPress={seedTestParkings}
        style={{
          ...buttonStyle,
          backgroundColor: '#2563eb',
          opacity: loading ? 0.6 : 1,
        }}
      >
        <Text style={buttonTextStyle}>
          SEED TEST PARKINGS
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        disabled={loading}
        onPress={readParkings}
        style={{
          ...buttonStyle,
          backgroundColor: '#2563eb',
          opacity: loading ? 0.6 : 1,
        }}
      >
        <Text style={buttonTextStyle}>
          READ SAVED PARKINGS
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        disabled={loading}
        onPress={runProductionSeed}
        style={{
          ...buttonStyle,
          backgroundColor: '#7c3aed',
          opacity: loading ? 0.6 : 1,
        }}
      >
        <Text style={buttonTextStyle}>
          RUN PRODUCTION SEED
        </Text>
      </TouchableOpacity>

      <Text
        style={{
          fontSize: 14,
          color: '#374151',
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        {loading ? 'Processing...' : status}
      </Text>

      <Text
        style={{
          fontSize: 22,
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: 18,
        }}
      >
        Saved parkings: {savedParkings.length}
      </Text>

      {savedParkings.map((parking) => (
        <View
          key={parking.id}
          style={{
            backgroundColor: '#ffffff',
            padding: 18,
            borderRadius: 12,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 17,
              fontWeight: 'bold',
              marginBottom: 10,
              color: '#111827',
            }}
          >
            {parking.name}
          </Text>

          <Text>OSM ID: {parking.osmId}</Text>
          <Text>Type: {parking.type}</Text>
          <Text>
            Location: {parking.latitude}, {parking.longitude}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
