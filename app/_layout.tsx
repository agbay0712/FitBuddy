import { useColorScheme } from '@/components/useColorScheme';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

// --- NEW IMPORTS FOR NOTIFICATIONS ---
import * as BackgroundFetch from 'expo-background-fetch';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

const BACKGROUND_STEP_CHECK = 'background-step-check';

// 1. CONFIGURE NOTIFICATIONS (How they appear)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// 2. DEFINE THE TASK (Must be outside the component)
TaskManager.defineTask(BACKGROUND_STEP_CHECK, async () => {
  try {
    // In a real build, GoogleFit logic would be here too
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Move it, Gladiator! 🏛️",
        body: "The Roman Colosseum won't visit itself. Let's get those steps in!",
      },
      trigger: null, 
    });
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (error) {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // --- BACKGROUND REGISTRATION EFFECT ---
  useEffect(() => {
    async function setupBackgroundTasks() {
      try {
        // 1. Request Notification Permissions (Required for Android 13+)
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        
        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }

        if (finalStatus !== 'granted') {
          console.log("User denied notification permissions ❌");
          return;
        }

        // 2. Check if Background Fetch is available on this device
        const status = await BackgroundFetch.getStatusAsync();
        if (status !== BackgroundFetch.BackgroundFetchStatus.Available) {
          console.log("Background fetch is restricted or unavailable on this device.");
          return;
        }

        // 3. Check if the task is already registered to avoid duplicates
        const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_STEP_CHECK);
        
        if (!isRegistered) {
          await BackgroundFetch.registerTaskAsync(BACKGROUND_STEP_CHECK, {
            minimumInterval: 60 * 60 * 4, // 4 Hours (Android will adjust this based on battery)
            stopOnTerminate: false,      // Keep running if app is swiped away
            startOnBoot: true,           // Start automatically after phone restart
          });
          console.log("Background task 'background-step-check' registered ✅");
        } else {
          console.log("Background task already exists.");
        }
      } catch (error) {
        console.error("Failed to register background task:", error);
      }
    }

    setupBackgroundTasks();
  }, []);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          <Stack.Screen name="discover/index" options={{ title: 'Discover' }} />
          <Stack.Screen name="discover/[id]" options={{ headerShown: true }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}