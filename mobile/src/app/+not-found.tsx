import { useRouter } from 'expo-router';
import { SearchX } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { EmptyView } from '@/components/ui/StateViews';
import { Colors } from '@/constants/theme';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <Screen edges={['top', 'bottom']}>
      <StackHeader title="Not found" />
      <EmptyView
        icon={<SearchX color={Colors.textMuted} size={24} />}
        title="Page not found"
        message="That link does not match a screen in the app."
        action={
          <Button title="Back to Home" onPress={() => router.replace('/')} />
        }
      />
    </Screen>
  );
}
