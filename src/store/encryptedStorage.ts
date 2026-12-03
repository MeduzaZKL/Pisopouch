import AsyncStorage from '@react-native-async-storage/async-storage';
import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { StateStorage } from 'zustand/middleware';

const ENVELOPE_PREFIX = 'pisopouch:aes-gcm:v1:';
const KEY_NAME = 'pisopouch-data-key-v1';
const KEY_MARKER_NAME = 'pisopouch-encryption-initialized';
const KEY_MARKER_VALUE = 'v1';

let keyPromise: Promise<AESEncryptionKey> | undefined;
let encryptionError: Error | null = null;
const errorListeners = new Set<() => void>();

export class EncryptedStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EncryptedStorageError';
  }
}

function setEncryptionError(error: unknown): void {
  encryptionError = error instanceof Error ? error : new Error(String(error));
  errorListeners.forEach((listener) => listener());
}

export function clearEncryptionError(): void {
  if (!encryptionError) return;
  encryptionError = null;
  errorListeners.forEach((listener) => listener());
}

export function getEncryptionError(): Error | null {
  return encryptionError;
}

export function subscribeEncryptionError(listener: () => void): () => void {
  errorListeners.add(listener);
  return () => errorListeners.delete(listener);
}

async function getKey(createIfMissing: boolean): Promise<AESEncryptionKey> {
  if (!keyPromise) {
    keyPromise = (async () => {
      const savedKey = await SecureStore.getItemAsync(KEY_NAME);
      if (savedKey) return AESEncryptionKey.import(savedKey, 'hex');

      const marker = await AsyncStorage.getItem(KEY_MARKER_NAME);
      if (marker || !createIfMissing) {
        throw new EncryptedStorageError(
          'The device encryption key is missing. Your saved records are still stored, but this app can’t unlock them on this device.',
        );
      }

      const newKey = await AESEncryptionKey.generate(256);
      await SecureStore.setItemAsync(KEY_NAME, await newKey.encoded('hex'));
      await AsyncStorage.setItem(KEY_MARKER_NAME, KEY_MARKER_VALUE);
      return newKey;
    })().catch((error: unknown) => {
      keyPromise = undefined;
      throw error;
    });
  }
  return keyPromise;
}

async function encrypt(name: string, value: string): Promise<string> {
  const key = await getKey(true);
  const sealed = await aesEncryptAsync(new TextEncoder().encode(value), key, {
    additionalData: new TextEncoder().encode(name),
  });
  return `${ENVELOPE_PREFIX}${await sealed.combined('base64')}`;
}

async function decrypt(name: string, value: string): Promise<string> {
  const key = await getKey(false);
  const sealed = AESSealedData.fromCombined(value.slice(ENVELOPE_PREFIX.length));
  const plaintext = await aesDecryptAsync(sealed, key, {
    additionalData: new TextEncoder().encode(name),
  });
  if (typeof plaintext === 'string') return plaintext;
  return new TextDecoder().decode(plaintext);
}

/** Encrypts sensitive Zustand persistence on iOS/Android. Web keeps its existing storage behavior. */
export const encryptedStorage: StateStorage = {
  getItem: async (name) => {
    try {
      const value = await AsyncStorage.getItem(name);
      if (value === null || Platform.OS === 'web') return value;
      if (value.startsWith(ENVELOPE_PREFIX)) return await decrypt(name, value);

      // Migrate existing plaintext records only after the encrypted replacement is ready.
      const encrypted = await encrypt(name, value);
      await AsyncStorage.setItem(name, encrypted);
      return value;
    } catch (error) {
      setEncryptionError(error);
      throw error;
    }
  },
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, Platform.OS === 'web' ? value : await encrypt(name, value));
      clearEncryptionError();
    } catch (error) {
      setEncryptionError(error);
      throw error;
    }
  },
  removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
      clearEncryptionError();
    } catch (error) {
      setEncryptionError(error);
      throw error;
    }
  },
};
