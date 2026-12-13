import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Body, Button, H1 } from '@/components/ui/kit';

export default function NotFound() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 }}>
      <H1>Bu sayfa yok</H1>
      <Body>Aradığın yer taşınmış ya da hiç olmamış olabilir.</Body>
      <Button label="Bugün’e dön" onPress={() => router.replace('/')} />
    </View>
  );
}
