
import { useState } from 'react';
import {
  ActivityIndicator,
  Button,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as SQLite from 'expo-sqlite';

import { loadParkingSeed } from '../database/seed/loadParkingSeed';

type ParkingRow = {
  osm_id: string;
  name: string;
};

const DATABASE_NAME = 'smartcity_sqlite_test.db';

export default function SQLiteTestScreen() {
  const [message, setMessage] = useState(
    'Choose an action to test SQLite'
  );

  const [loading, setLoading] = useState(false);

  // Creates the table and inserts test parkings.
  async function runTest() {
    setLoading(true);

    try {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

      try {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS parkings (
            osm_id TEXT PRIMARY KEY NOT NULL,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            name TEXT NOT NULL,
            type TEXT NOT NULL
          );
        `);

        const { parkings } = loadParkingSeed();

        await db.withExclusiveTransactionAsync(async (txn) => {
          for (const parking of parkings) {
            await txn.runAsync(
              `INSERT OR IGNORE INTO parkings
                (osm_id, latitude, longitude, name, type)
               VALUES (?, ?, ?, ?, ?)`,
              [
                parking.osm_id,
                parking.latitude,
                parking.longitude,
                parking.name,
                parking.type,
              ]
            );
          }
        });

        const rows = await db.getAllAsync<ParkingRow>(
          'SELECT osm_id, name FROM parkings ORDER BY osm_id'
        );

        setMessage(
          `SQLite test successful!\n\n` +
          `Parking count: ${rows.length}\n\n` +
          rows.map((row) => row.name).join('\n')
        );
      } finally {
        await db.closeAsync();
      }
    } catch (error) {
      setMessage(
        `SQLite error: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    } finally {
      setLoading(false);
    }
  }

  // Reads existing records without inserting anything.
  async function readSavedParkings() {
    setLoading(true);

    try {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

      try {
        const rows = await db.getAllAsync<ParkingRow>(
          'SELECT osm_id, name FROM parkings ORDER BY osm_id'
        );

        setMessage(
          `Saved parkings: ${rows.length}\n\n` +
          (rows.length > 0
            ? rows.map((row) => row.name).join('\n')
            : 'No saved parkings found')
        );
      } finally {
        await db.closeAsync();
      }
    } catch (error) {
      setMessage(
        `Read error: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        SmartCity SQLite Test
      </Text>

      <Button
        title="Test Local Database"
        onPress={runTest}
        disabled={loading}
      />

      <Button
        title="Read Saved Parkings"
        onPress={readSavedParkings}
        disabled={loading}
      />

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.result}>{message}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    alignItems: 'center',
  },
  result: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
});
