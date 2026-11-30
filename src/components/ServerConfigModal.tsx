import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { BWInput } from './BWInput';
import { BWButton } from './BWButton';
import { LAN_SERVER_URL } from '../services/api';
import { COLORS } from '../constants/theme';

interface ServerConfigModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ServerConfigModal: React.FC<ServerConfigModalProps> = ({
  visible,
  onClose,
}) => {
  const { serverUrl, updateServerUrl, isOnline } = useAuth();
  const [inputUrl, setInputUrl] = useState(serverUrl);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleTestAndSave = async (targetUrl?: string) => {
    const urlToTest = targetUrl || inputUrl;
    setTesting(true);
    setMessage(null);
    try {
      const ok = await updateServerUrl(urlToTest);
      if (ok) {
        setMessage('Connected successfully to Backend (MySQL Online)');
      } else {
        setMessage('Server unreachable at this address.');
      }
    } catch (e: any) {
      setMessage(`Failed: ${e.message}`);
    } finally {
      setTesting(false);
    }
  };

  const setPreset = (url: string) => {
    setInputUrl(url);
    handleTestAndSave(url);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="server-outline" size={20} color={COLORS.maroon} />
              <Text style={styles.title}>API SERVER CONFIG</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            Configure the Express backend base URL. Choose a preset or specify your custom LAN IP.
          </Text>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>STATUS:</Text>
            <View style={styles.badge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isOnline ? '#000000' : '#888888' },
                ]}
              />
              <Text style={styles.statusValue}>
                {isOnline === null
                  ? 'CHECKING...'
                  : isOnline
                  ? 'ONLINE (MYSQL READY)'
                  : 'OFFLINE / UNREACHABLE'}
              </Text>
            </View>
          </View>

          <BWInput
            label="SERVER BASE URL"
            value={inputUrl}
            onChangeText={setInputUrl}
            placeholder="http://127.0.0.1:5000"
            autoCapitalize="none"
          />

          <Text style={styles.presetsLabel}>QUICK PRESETS</Text>
          <View style={styles.presetButtons}>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => setPreset('http://127.0.0.1:5000')}
            >
              <Text style={styles.presetText}>Localhost (127.0.0.1:5000)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => setPreset('http://10.0.2.2:5000')}
            >
              <Text style={styles.presetText}>Android Emu (10.0.2.2:5000)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => setPreset(LAN_SERVER_URL)}
            >
              <Text style={styles.presetText}>Wi-Fi LAN ({LAN_SERVER_URL.replace('http://', '')})</Text>
            </TouchableOpacity>
          </View>

          {message && (
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <BWButton
              title="TEST & APPLY"
              onPress={() => handleTestAndSave()}
              isLoading={testing}
              style={{ flex: 1 }}
            />
            <BWButton
              title="CLOSE"
              variant="secondary"
              onPress={onClose}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.maroon,
  },
  description: {
    fontSize: 13,
    color: '#444444',
    marginBottom: 16,
    lineHeight: 18,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 4,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusValue: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  presetsLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#666666',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  presetButtons: {
    gap: 6,
    marginBottom: 16,
  },
  presetChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 4,
    backgroundColor: '#FAFAFA',
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
  },
  messageBox: {
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#F0F0F0',
    padding: 10,
    borderRadius: 4,
    marginBottom: 16,
  },
  messageText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
});
